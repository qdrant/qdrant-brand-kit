"use client"

import { SceneCanvas, alpha, type CanvasScene, type Palette } from "../../visuals/scene"
import { definePattern } from "../types"
import { HeadingBand } from "./space"

// Hex parts (PMM, 2026-12-04, Neil's ask in the home relaunch thread: "the hexagon shape with something like the Hex
// Parts dynamic pattern behind it but muted"). From the studio's Space page, Hex parts (studio/components/space/
// hex-parts.tsx, Parts Kit: hexagonal modules from the brandmark), brought to the website's scene runner and colors.
// Changed from the Space page: the layer is transparent (the section keeps its fill) and muted (.web-hex-parts in
// web.css). The pointer lifts the modules under it, as on the Space page (Dec 4 review); patterns take no pointer
// events, so one window listener tracks it and each layer reads it against its own box. Fewer modules rise on the left, where a split hero's
// copy sits, and none rise under the section's text, buttons, prompt or visual (keepOut, as in patterns/space.tsx),
// measured again every second so a switched H1 is covered.

const R = 24
const W = Math.sqrt(3) * R
const LIFT = 10
const CORNERS = [0, 1, 2, 3, 4, 5].map((k) => {
  const a = ((60 * k - 30) * Math.PI) / 180
  return [Math.cos(a) * R, Math.sin(a) * R] as const
})

type Cell = { x: number; y: number; level: number; seed: number; held: number }
type Box = { x0: number; y0: number; x1: number; y1: number }
type State = { w: number; h: number; p: Palette; cells: Cell[]; last: number; layer: HTMLElement | null; boxes: Box[]; measured: number }

// The section's text, buttons, prompt and visual, as boxes in the layer's coordinates, with a module's room around them.
function keepOut(layer: HTMLElement | null): Box[] {
  const section = layer?.closest("section")
  if (!layer || !section) return []
  const origin = layer.getBoundingClientRect()
  return [...section.querySelectorAll("h1, h2, h3, p, li, a, button, svg")].map((el) => {
    const r = el.getBoundingClientRect()
    return { x0: r.left - origin.left - R * 1.5, y0: r.top - origin.top - R * 1.5, x1: r.right - origin.left + R * 1.5, y1: r.bottom - origin.top + R * 1.5 }
  })
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ponytail: one shared window listener for every Hex parts layer; it never detaches (cheap, one per page).
const mouse = { x: -1e4, y: -1e4 }
if (typeof window !== "undefined")
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX
    mouse.y = e.clientY
  }, { passive: true })

const field = (x: number, y: number, t: number) =>
  Math.sin(x * 0.011 + t * 0.22) * Math.sin(y * 0.017 - t * 0.17) + 0.6 * Math.sin((x - y) * 0.006 + t * 0.11)

// Two mouseover behaviors to compare (Dec 4 review): "lift" raises the modules under the pointer while it's there;
// "trail" lights the modules it passes over and keeps them raised for a moment, so the pointer leaves a
// trail that settles behind it.
const TRAIL = 1.2
const makeScene = (hover: "lift" | "trail"): CanvasScene<State> => ({
  setup({ width: w, height: h }, p, canvas) {
    const rand = rng(5)
    const cells: Cell[] = []
    for (let row = -1; row * 1.5 * R < h + R * 2; row++)
      for (let col = -1; col * W < w + W; col++)
        cells.push({ x: col * W + (row % 2 ? W / 2 : 0), y: row * 1.5 * R, level: 0, seed: rand(), held: -1 })
    const layer = canvas.parentElement
    return { w, h, p, cells, last: -1, layer, boxes: keepOut(layer), measured: 0 }
  },
  draw(ctx, s, t) {
    const { p } = s
    const dt = s.last < 0 ? 1 : Math.min(0.1, t - s.last)
    s.last = t
    if (t - s.measured > 1) {
      s.boxes = keepOut(s.layer)
      s.measured = t
    }
    ctx.clearRect(0, 0, s.w, s.h)
    ctx.lineWidth = 1
    ctx.lineJoin = "round"
    const path = (points: readonly (readonly [number, number])[]) => {
      ctx.beginPath()
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.closePath()
    }
    const box = s.layer?.getBoundingClientRect()
    const px = box ? mouse.x - box.left : -1e4
    const py = box ? mouse.y - box.top : -1e4
    for (const cell of s.cells) {
      const room = Math.min(1, cell.x / (s.w * 0.55))
      const covered = s.boxes.some((b) => cell.x > b.x0 && cell.x < b.x1 && cell.y > b.y0 && cell.y < b.y1)
      const over = Math.hypot(cell.x - px, cell.y - py) < R * (hover === "trail" ? 1.6 : 2.6)
      if (over) cell.held = t
      const near = hover === "trail" ? t - cell.held < TRAIL && cell.held >= 0 : over
      const target = !covered && (near || field(cell.x, cell.y, t) + cell.seed * 0.3 - (1 - room) * 0.9 > 1.05) ? 1 : 0
      cell.level += (target - cell.level) * Math.min(1, dt * (target ? 5 : 2.5))
      const base = CORNERS.map(([dx, dy]) => [cell.x + dx, cell.y + dy] as const)
      if (cell.level < 0.02) {
        path(base)
        ctx.strokeStyle = p.grid
        ctx.stroke()
        continue
      }
      const lift = cell.level * LIFT
      const top = base.map(([x, y]) => [x, y - lift] as const)
      for (const [a, b, shade] of [
        [1, 2, p.haze],
        [2, 3, p.violet],
      ] as const) {
        path([top[a]!, top[b]!, base[b]!, base[a]!])
        ctx.fillStyle = shade
        ctx.fill()
      }
      path(top)
      ctx.fillStyle = alpha(p.surface, 0.92)
      ctx.fill()
      ctx.fillStyle = alpha(p.glow, 0.08 + 0.1 * cell.level)
      ctx.fill()
      // No red on the hover (Dec 4 review): the modules under the pointer edge in indigo.
      ctx.strokeStyle = near ? p.bright : alpha(p.glow, 0.25 + 0.45 * cell.level)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(...top[4]!)
      ctx.lineTo(...top[5]!)
      ctx.lineTo(...top[0]!)
      ctx.strokeStyle = alpha(p.bright, 0.3 + 0.6 * cell.level)
      ctx.stroke()
    }
  },
})

const liftScene = makeScene("lift")
const trailScene = makeScene("trail")

export const hexParts = definePattern({
  id: "hex-parts",
  name: "Hex parts",
  kind: "background",
  description: "A muted field of hexagon modules, the shape of the brandmark's parts, rising and settling as the field drifts, and lifting under the pointer. Behind the home relaunch hero's hexagon (the default; the trail is the option).",
  status: "exploring",
  // From: Space page, Hex parts.
  Layer: () => (
    <div className="web-hex-parts absolute inset-0">
      <SceneCanvas scene={liftScene} />
    </div>
  ),
})

export const hexPartsTrail = definePattern({
  id: "hex-parts-trail",
  name: "Hex parts, trail",
  kind: "background",
  description: "Hex parts where the pointer leaves a trail: the modules it passes over light up and stay raised for a moment, then settle.",
  status: "exploring",
  Layer: () => (
    <div className="web-hex-parts absolute inset-0">
      <SceneCanvas scene={trailScene} />
    </div>
  ),
})

// Hex parts behind a section's heading only (Dec 4 review: the hero's pattern repeated on the Filter, Fuse, and Rerank
// section, in place of the dither haze), cut off at the section's first rule like the dither band.
export const hexPartsBand = definePattern({
  id: "hex-parts-band",
  name: "Hex parts, heading band",
  kind: "background",
  description: "Hex parts above the section's first rule only, lifting under the pointer.",
  status: "exploring",
  Layer: () => (
    <HeadingBand className="web-hex-parts">
      <SceneCanvas scene={liftScene} />
    </HeadingBand>
  ),
})

export const hexPartsTrailBand = definePattern({
  id: "hex-parts-trail-band",
  name: "Hex parts, trail, heading band",
  kind: "background",
  description: "Hex parts with the pointer's trail, above the section's first rule only.",
  status: "exploring",
  Layer: () => (
    <HeadingBand className="web-hex-parts">
      <SceneCanvas scene={trailScene} />
    </HeadingBand>
  ),
})
