"use client"

import { SceneCanvas, type CanvasScene, type Palette } from "../visuals/scene"
import { definePattern } from "./types"

// Space (design lead, 2026-11-30): the simple space behind the home page's hero, a tech version of a star field, on the
// website's own canvas runner (visuals/scene.tsx), not three.js. From the LED field exploration (sig-led-field), without
// its panel of dots: only stars, as little hexagons (a point at the top, like the brandmark), sparse and placed at
// random. Most hold still; a few blink slowly, each at its own pace, so it stays subtle. No star sits under the
// section's own text, buttons or prompt (web/guidelines.ts, "Patterns and illustrations may hold text"). Softer on
// light (web.css, .web-space).

// One star for this many square pixels.
const PER = 16000
// The share of stars that blink.
const BLINKING = 0.14
const LEVELS = 8

type Star = { x: number; y: number; r: number; b: number; blink: number; speed: number; phase: number }
type State = { p: Palette; stars: Star[] }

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

// A hexagon with a point at the top and the bottom, into a path.
function hex(path: Path2D, x: number, y: number, r: number) {
  for (let k = 0; k < 6; k += 1) {
    const a = -Math.PI / 2 + (k * Math.PI) / 3
    const px = x + Math.cos(a) * r
    const py = y + Math.sin(a) * r
    if (k === 0) path.moveTo(px, py)
    else path.lineTo(px, py)
  }
  path.closePath()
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
    const rand = mulberry(301)
    const count = Math.max(4, Math.round((width * height) / PER))
    const boxes = keepOut(canvas.parentElement)
    const stars = Array.from({ length: count }, () => {
      const big = rand() < 0.12
      return {
        x: rand() * width,
        y: rand() * height,
        r: big ? 2.2 + rand() * 0.8 : 1.1 + rand() * 0.7,
        b: 0.25 + rand() ** 2 * 0.65,
        blink: rand() < BLINKING ? 1 : 0,
        speed: 0.5 + rand() * 0.9,
        phase: rand() * Math.PI * 2,
      }
    }).filter((q) => !boxes.some((b) => q.x > b.x0 && q.x < b.x1 && q.y > b.y0 && q.y < b.y1))
    return { p, stars }
  },
  draw(ctx, s, t, _pointer, { width, height }) {
    ctx.clearRect(0, 0, width, height)
    const paths = Array.from({ length: LEVELS }, () => new Path2D())
    for (const q of s.stars) {
      // A blinking star fades down and back up, now and then: most of its cycle it holds.
      const wave = q.blink ? Math.max(0, Math.sin(t * q.speed + q.phase)) ** 6 : 0
      const a = q.b * (q.blink ? 0.25 + 0.75 * wave : 1)
      if (a <= 0.03) continue
      hex(paths[Math.min(LEVELS - 1, Math.floor(a * LEVELS))]!, q.x, q.y, q.r)
    }
    ctx.fillStyle = s.p.star
    paths.forEach((path, i) => {
      ctx.globalAlpha = (i + 0.5) / LEVELS
      ctx.fill(path)
    })
    ctx.globalAlpha = 1
  },
}

export const space = definePattern({
  id: "space",
  name: "Space",
  kind: "background",
  description: "Sparse stars as little hexagons, placed at random, a few slowly blinking. Behind the home page's hero.",
  Layer: () => (
    <div className="web-space absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
