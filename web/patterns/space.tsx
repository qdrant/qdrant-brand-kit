"use client"

import { SceneCanvas, alpha, type CanvasScene } from "../visuals/scene"
import { definePattern } from "./types"

// Space (design lead, 2026-11-30): the simple space behind the home page's hero, a tech version of a star field, on the
// website's own canvas runner (visuals/scene.tsx), not three.js. From the design lead's references (a dark star field
// with a few bright, colored stars, and a horizon of blue light):
// - Stars as little squares, crisp on the pixel grid like LEDs, sparse and placed at random, in three depths: faint dust,
//   plain stars, and a few bright ones with a soft halo in the palette's blues, indigo and purple. Only some of the
//   bright ones blink, slowly. A few out-of-focus discs, barely there, give depth.
// - A very subtle light at the bottom, in the palette's blue, with a fine grain so it never bands.
// No star sits under the section's own text, buttons or prompt (web/guidelines.ts, "Patterns and illustrations may
// hold text"). Its colors are in web.css (.web-space), dark and light.

// One star for this many square pixels, per depth.
const DUST = 5200
const STARS = 20000
const BRIGHT = 80000
const BLURS = 220000

type Star = { x: number; y: number; s: number; a: number; color: string; halo: number; blink: number; speed: number; phase: number }
type Blur = { x: number; y: number; r: number; a: number; color: string }
type State = { stars: Star[]; blurs: Blur[]; light: HTMLCanvasElement | null; lightTop: number }

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// The section's text, buttons and prompt, as boxes in the layer's coordinates, with room around them.
function keepOut(layer: HTMLElement | null) {
  const section = layer?.closest("section")
  if (!layer || !section) return []
  const origin = layer.getBoundingClientRect()
  return [...section.querySelectorAll("h1, h2, h3, p, li, a, button")].map((el) => {
    const r = el.getBoundingClientRect()
    return { x0: r.left - origin.left - 12, y0: r.top - origin.top - 12, x1: r.right - origin.left + 12, y1: r.bottom - origin.top + 12 }
  })
}

const smooth = (x: number) => x * x * (3 - 2 * x)

// The light at the bottom, drawn once per size: the palette's blue rising from the bottom edge, a touch brighter in the
// middle, with a fine grain (a little random light per pixel) so the gradient never bands.
function bottomLight(width: number, height: number, deep: string, near: string, strength: number, rand: () => number) {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(2, Math.round(Math.min(height * 0.5, 340)))
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  const tint = (color: string) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }
  const [dr = 0, dg = 0, db = 0] = tint(deep)
  const [nr = 0, ng = 0, nb = 0] = tint(near)
  const image = ctx.createImageData(w, h)
  const data = image.data
  for (let y = 0; y < h; y += 1) {
    const v = y / (h - 1) // 0 at the top of the light, 1 at the bottom edge
    const rise = smooth(v) ** 2.2
    const edge = smooth(Math.max(0, (v - 0.75) / 0.25)) // the lighter blue close to the edge
    const r = dr + (nr - dr) * edge
    const g = dg + (ng - dg) * edge
    const b = db + (nb - db) * edge
    for (let x = 0; x < w; x += 1) {
      const across = 0.7 + 0.3 * Math.cos((x / w - 0.5) * Math.PI)
      const grain = (rand() - 0.5) * 0.05
      const a = Math.min(1, Math.max(0, rise * (across * strength + grain)))
      const i = (y * w + x) * 4
      data[i] = r
      data[i + 1] = g
      data[i + 2] = b
      data[i + 3] = Math.round(a * 255)
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

const scene: CanvasScene<State> = {
  setup({ width, height }, p, canvas) {
    const layer = canvas.parentElement
    const css = layer ? getComputedStyle(layer) : null
    const read = (name: string, fallback: string) => css?.getPropertyValue(name).trim() || fallback
    const rand = mulberry(301)
    const tints = [1, 2, 3, 4].map((i) => read(`--web-space-tint-${i}`, p.glow))
    const tint = () => tints[Math.floor(rand() * tints.length)] ?? p.glow
    const strength = Number(read("--web-space-light-strength", "0.2"))
    const boxes = keepOut(layer)
    const clear = (x: number, y: number) => !boxes.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)
    const area = width * height
    const stars: Star[] = []
    const add = (n: number, make: () => Omit<Star, "x" | "y">) => {
      for (let i = 0; i < n; i += 1) {
        const x = Math.round(rand() * width)
        const y = Math.round(rand() * height)
        const star = make()
        if (clear(x, y)) stars.push({ x, y, ...star })
      }
    }
    const still = { halo: 0, blink: 0, speed: 0, phase: 0 }
    // Faint dust, 1px.
    add(Math.round(area / DUST), () => ({ s: 1, a: 0.12 + rand() * 0.2, color: p.star, ...still }))
    // Plain stars, 1 or 2px, now and then tinted.
    add(Math.round(area / STARS), () => ({
      s: rand() < 0.3 ? 2 : 1,
      a: 0.5 + rand() * 0.5,
      color: rand() < 0.3 ? tint() : p.star,
      ...still,
    }))
    // A few bright ones, 2 or 3px with a soft halo, about half of them blinking.
    add(Math.max(3, Math.round(area / BRIGHT)), () => ({
      s: rand() < 0.4 ? 3 : 2,
      a: 0.85 + rand() * 0.15,
      color: rand() < 0.35 ? p.star : tint(),
      halo: 7 + rand() * 7,
      blink: rand() < 0.5 ? 1 : 0,
      speed: 0.35 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
    }))
    // Out-of-focus discs, barely there.
    const blurs: Blur[] = []
    for (let i = 0; i < Math.max(2, Math.round(area / BLURS)); i += 1) {
      const x = rand() * width
      const y = rand() * height
      if (clear(x, y)) blurs.push({ x, y, r: 3 + rand() * 4, a: 0.06 + rand() * 0.08, color: tint() })
    }
    const light = bottomLight(width, height, read("--web-space-light", p.glow), read("--web-space-light-edge", p.bright), strength, rand)
    return { stars, blurs, light, lightTop: height - (light?.height ?? 0) }
  },
  draw(ctx, s, t, _pointer, { width, height }) {
    ctx.clearRect(0, 0, width, height)
    if (s.light) ctx.drawImage(s.light, 0, s.lightTop, width, s.light.height)
    for (const b of s.blurs) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
      g.addColorStop(0, alpha(b.color, b.a))
      g.addColorStop(1, alpha(b.color, 0))
      ctx.fillStyle = g
      ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2)
    }
    for (const q of s.stars) {
      // A blinking star dims and comes back now and then; most of its cycle it holds.
      const dip = q.blink ? Math.max(0, Math.sin(t * q.speed + q.phase)) ** 8 : 0
      const a = q.a * (1 - 0.75 * dip)
      if (q.halo) {
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.halo)
        g.addColorStop(0, alpha(q.color, 0.5 * a))
        g.addColorStop(0.3, alpha(q.color, 0.16 * a))
        g.addColorStop(1, alpha(q.color, 0))
        ctx.fillStyle = g
        ctx.fillRect(q.x - q.halo, q.y - q.halo, q.halo * 2, q.halo * 2)
      }
      ctx.globalAlpha = a
      ctx.fillStyle = q.color
      // Squares on whole pixels, crisp like LEDs.
      ctx.fillRect(q.x - Math.floor(q.s / 2), q.y - Math.floor(q.s / 2), q.s, q.s)
    }
    ctx.globalAlpha = 1
  },
}

export const space = definePattern({
  id: "space",
  name: "Space",
  kind: "background",
  description:
    "A sparse star field of little squares, a few bright ones haloed in the palette's blues and blinking slowly, over a faint blue light at the bottom. Behind the home page's hero.",
  Layer: () => (
    <div className="web-space absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
