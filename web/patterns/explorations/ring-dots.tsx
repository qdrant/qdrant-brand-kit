"use client"

import { SceneCanvas, type CanvasScene } from "../../visuals/scene"
import { definePattern } from "../types"

// A planetary ring on an LED wall (design lead, 2026-12-10, Home A's "Filter, Fuse, and Rerank" header band), the
// footer wordmark's wall (wordmark-dots.tsx) with a ring in place of the word: a grid of 1px LEDs across the band,
// under half of them faintly on, and the LEDs inside a tilted ring larger (2px) and dimly lit, each at a random
// strength. The ring is an ellipse band rolled from lower left to upper right, like the hero's planet ring, on the
// band's right side, cropped by the band so only its top and left side show.
// No light runs round it on its own (design lead, 2026-12-10; every 8 seconds before, the same day): only the pointer
// lights it, in a circle around it, fewer toward its edge, its LEDs turning white and leaving an indigo trace that
// fades. Reduced motion: still.

const PITCH = 10
const LED = 1
// The ring's LEDs 2px (design lead, 2026-12-10; 3px like the wordmark's before).
const LIT = 2
// The ring: its outer half-width 44% of the band's width (at most 600px), flattened to 44% by its tilt toward the
// viewer, 12% of its half-width thick, and rolled 0.1 radians so its left end rises a little. Its center sits near the
// band's lower right corner, 94% across and 90% down, so the band crops it: only its top arc and its left end show,
// curving down toward the bottom, the left end clear of the header's text (design lead, 2026-12-10; a smaller ring,
// whole, with the button on its arm, before).
const SPAN = 0.44
const SPAN_MAX = 600
const FLAT = 0.44
const THICK = 0.12
const ROLL = 0.1
const CX = 0.94
const CY = 0.9
// An LED's trace fades in 0.72 seconds.
const FADE = 0.72
// The pointer's light: a circle of 110px.
const REACH = 110
// The wall: 25% of its LEDs on, so the band balances with the quieter hero above (design lead, 2026-12-10; 45%
// earlier the same day, all of them before). The ring band and the footer's wordmark band share it.
const WALL = 0.25

const hash = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

type Led = { x: number; y: number; on: number; heat: number; chance: number }
type Ring = { led: string; wave: string; key: string; wall: Led[]; ring: Led[]; last: number }

function layout(state: Ring, width: number, height: number) {
  const a = Math.min(width * SPAN, SPAN_MAX)
  const cx = width * CX
  const cy = height * CY
  const key = `${width}x${height}`
  if (state.key === key) return
  state.key = key
  state.wall = []
  state.ring = []
  const b = a * FLAT
  const [cr, sr] = [Math.cos(ROLL), Math.sin(ROLL)]
  const cols = Math.floor(width / PITCH)
  const rows = Math.floor(height / PITCH)
  const x0 = (width - (cols - 1) * PITCH) / 2
  const y0 = (height - (rows - 1) * PITCH) / 2
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1) {
      const x = Math.round(x0 + c * PITCH)
      const y = Math.round(y0 + r * PITCH)
      const i = r * cols + c
      // Into the ring's own frame: unrolled, then scaled so the ellipse is a unit circle.
      const dx = x - cx
      const dy = y - cy
      const u = (dx * cr + dy * sr) / a
      const v = (-dx * sr + dy * cr) / b
      const d = Math.hypot(u, v)
      if (d <= 1 && d >= 1 - THICK) {
        // 8 to 45%, skewed low, like the wordmark's LEDs.
        const on = 0.08 + hash(i, 2) ** 2 * 0.37
        state.ring.push({ x, y, on, heat: 0, chance: hash(i, 6) })
      } else if (hash(i, 7) < WALL)
        state.wall.push({ x, y, on: (0.1 + hash(i, 1) * 0.16) * (1 - (0.66 * y) / height), heat: 0, chance: 0 })
    }
}

const scene: CanvasScene<Ring> = {
  setup: (_size, palette) => ({
    led: palette.star,
    wave: palette.glow,
    key: "",
    wall: [],
    ring: [],
    last: -1,
  }),
  draw(ctx, state, t, pointer, { width, height }) {
    layout(state, width, height)
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = state.led
    for (const d of state.wall) {
      ctx.globalAlpha = d.on
      ctx.fillRect(d.x, d.y, LED, LED)
    }
    const dt = state.last < 0 ? 0 : Math.min(Math.max(t - state.last, 0), 0.1)
    state.last = t
    const moving = dt > 0
    // On whole pixels, so a 2px square stays sharp.
    const h = Math.floor(LIT / 2)
    for (const d of state.ring) {
      if (moving) {
        d.heat = Math.max(0, d.heat - dt / FADE)
        if (pointer.inside) {
          const near = 1 - Math.hypot(d.x - pointer.x, d.y - pointer.y) / REACH
          if (near > 0 && d.chance < near * near) d.heat = 1
        }
      }
      ctx.globalAlpha = d.on
      ctx.fillStyle = state.led
      ctx.fillRect(d.x - h, d.y - h, LIT, LIT)
      if (d.heat <= 0) continue
      const u = 1 - d.heat
      const white = 1 - Math.min(Math.max((u - 0.02) / 0.12, 0), 1)
      const indigo = (1 - u) ** 0.7 * (1 - white)
      if (indigo > 0) {
        ctx.globalAlpha = indigo
        ctx.fillStyle = state.wave
        ctx.fillRect(d.x - h, d.y - h, LIT, LIT)
      }
      if (white > 0) {
        ctx.globalAlpha = white
        ctx.fillStyle = state.led
        ctx.fillRect(d.x - h, d.y - h, LIT, LIT)
      }
    }
    ctx.globalAlpha = 1
  },
  animate: true,
}

export const ringDots = definePattern({
  id: "ring-dots",
  name: "Planet ring LED wall, band",
  kind: "background",
  status: "exploring",
  description:
    "The footer wordmark's LED wall with a tilted planetary ring in larger LEDs on the right, cropped by the band to its top and left side; under the pointer its LEDs light white and leave an indigo trace.",
  notes: [
    {
      rule: "Alive motion is stepped",
      source: "web/guidelines.ts, Nodes",
      text: "The ring moves only under the pointer, with no light of its own running round it. The ring sits in the band's right half, dimly lit, clear of the header's text.",
    },
  ],
  Layer: () => (
    <div className="pointer-events-auto absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
