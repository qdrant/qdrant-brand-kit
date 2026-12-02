"use client"

import { SceneCanvas, alpha, type CanvasScene } from "../visuals/scene"
import { definePattern } from "./types"

// Space (design lead, 2026-11-30): the simple space behind the home page's hero, a tech version of a star field, on the
// website's own canvas runner (visuals/scene.tsx), not three.js. From the design lead's references (a dark star field
// with a few bright, colored stars, and a horizon of blue light):
// - Stars as little squares, crisp on the pixel grid like LEDs, sparse and placed at random, in three depths: faint dust,
//   plain stars, and a few bright ones with a soft halo in the palette's blues, indigo and purple. Only some of the
//   bright ones blink, slowly. A few out-of-focus discs, barely there, give depth.
// - A very subtle, dark light at the bottom, in the palette's blue, rising softly from the bottom edge.
// No star sits under the section's own text, buttons or prompt (web/guidelines.ts, "Patterns and illustrations may
// hold text"). Its colors are in web.css (.web-space), dark and light.

// One star for this many square pixels, per depth.
const DUST = 5200
const STARS = 20000
const BRIGHT = 80000
const BLURS = 220000

type Star = { x: number; y: number; s: number; a: number; color: string; halo: number; blink: number; speed: number; phase: number }
type Blur = { x: number; y: number; r: number; a: number; color: string }
type State = { stars: Star[]; blurs: Blur[]; light: { deep: string; near: string; strength: number } }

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
    // A few bright ones, 2px with a soft halo of 5 to 9px, about half of them blinking. No 3px star, and smaller halos
    // than the first 7 to 14px: they read too large (design lead, 2026-12-01).
    add(Math.max(3, Math.round(area / BRIGHT)), () => ({
      s: 2,
      a: 0.85 + rand() * 0.15,
      color: rand() < 0.35 ? p.star : tint(),
      halo: 5 + rand() * 4,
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
    const light = { deep: read("--web-space-light", p.glow), near: read("--web-space-light-edge", p.bright), strength }
    return { stars, blurs, light }
  },
  draw(ctx, s, t, _pointer, { width, height }) {
    ctx.clearRect(0, 0, width, height)
    // The light at the bottom: the palette's blue rising from the bottom edge over the lower 60% (480px at most), on a
    // smoothstep curve so it starts softly and reaches its full strength at the bottom edge without a band; the
    // brighter edge color only blends in over the lower half (design lead, 2026-12-01: subtler and more gradual,
    // still blue at the very bottom; it was the lower 45%, 300px at most, at full strength in the edge color).
    const top = height - Math.min(height * 0.6, 480)
    const { deep, near, strength } = s.light
    const ease = (x: number) => x * x * (3 - 2 * x)
    const light = ctx.createLinearGradient(0, top, 0, height)
    const edge = ctx.createLinearGradient(0, top, 0, height)
    for (let i = 0; i <= 20; i += 1) {
      const x = i / 20
      light.addColorStop(x, alpha(deep, strength * ease(x)))
      edge.addColorStop(x, alpha(near, strength * 0.5 * ease(Math.max(0, (x - 0.5) / 0.5))))
    }
    ctx.fillStyle = light
    ctx.fillRect(0, top, width, height - top)
    ctx.fillStyle = edge
    ctx.fillRect(0, top, width, height - top)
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
    "A sparse star field of little squares, a few bright ones haloed in the palette's blues and blinking slowly, over a faint, dark blue light at the bottom. Behind the home page's hero.",
  Layer: () => (
    <div className="web-space absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
