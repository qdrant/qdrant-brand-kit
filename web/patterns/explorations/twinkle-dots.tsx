"use client"

import { SceneCanvas, type CanvasScene, type Palette } from "../../visuals/scene"
import { definePattern } from "../types"

// Twinkling LEDs (design lead, 2026-12-10, Home A's "Filter, Fuse, and Rerank" header band, in place of the ring): the
// footer wordmark's wall (wordmark-dots.tsx), a grid of 1px LEDs, a quarter of them faintly on, and here and there
// across the grid an LED that appears, grows to the larger 2px LED, blinks or not and fades, each at a random
// place, time and strength, a few of them in indigo. Reduced motion: one still frame, some of them lit.
// In color (design lead, 2026-12-11, Home D's LED walls): every lit LED in one of the three main colors, 6 in 10 indigo,
// 2 in 10 amaranth and 2 in 10 teal, and half of them growing on to a third size, 3px; a bit sparser than the band's
// (design lead, 2026-12-12): 8% of the wall on instead of 25%, so it reads as open space (18% earlier that day), and
// one lit LED for every 300 instead of 220. Its lit
// LEDs 1px larger at every stage (design lead, 2026-12-12): appearing at 2px, growing to 3px, and half of them on to 4px.

const PITCH = 10
const LED = 1
const LIT = 2
const BIG = 3
// The wall: 25% of its LEDs on, as in the wordmark band.
const WALL = 0.25
// One lit LED for every 220 on the grid at a time, each lasting 2.4 to 4.2 seconds (design lead, 2026-12-10: subtler;
// one in 90 before).
const SHARE = 1 / 220
const LIFE = 2.4
const LIFE_SPREAD = 1.8
// Their strength, 20 to 45% (25 to 60% before), and one in five indigo.
const LOW = 0.2
const HIGH = 0.45
// One in four blinks, once (design lead, 2026-12-10: sparser; every one, once or twice, before).
const BLINKS = 0.25
const INDIGO = 0.2
// A blink: off for 0.12 seconds.
const BLINK = 0.12

const hash = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

type Dot = { x: number; y: number; on: number }
type Spark = { x: number; y: number; born: number; life: number; peak: number; color: string; size: number; blinks: number[] }
// A look: the lit LEDs' colors, each with its share (the rest in the wall's own color), and the share of them that grows
// on to 3px; the share of the wall's LEDs on and of lit ones at a time, the band's by default; and how many pixels
// larger than the band's the lit LEDs are at every stage (0 by default).
type Tint = { color: string; share: number }
type Look = { tints: (p: Palette) => Tint[]; big: number; wall?: number; share?: number; grow?: number }
type Twinkle = {
  led: string
  tints: Tint[]
  big: number
  wallShare: number
  litShare: number
  grow: number
  key: string
  wall: Dot[]
  grid: { x: number; y: number }[]
  sparks: Spark[]
}

function pick(state: Twinkle) {
  let r = Math.random()
  for (const t of state.tints) {
    if (r < t.share) return t.color
    r -= t.share
  }
  return state.led
}

function spark(state: Twinkle, now: number, age = 0): Spark {
  const at = state.grid[Math.floor(Math.random() * state.grid.length)]!
  const life = LIFE + Math.random() * LIFE_SPREAD
  // One in four blinks once, in the middle of its life.
  const blinks = Math.random() < BLINKS ? [0.4 + Math.random() * 0.3] : []
  return {
    x: at.x,
    y: at.y,
    born: now - age * life,
    life,
    peak: LOW + Math.random() * (HIGH - LOW),
    color: pick(state),
    size: Math.random() < state.big ? BIG : LIT,
    blinks,
  }
}

function layout(state: Twinkle, width: number, height: number, now: number) {
  const key = `${width}x${height}`
  if (state.key === key) return
  state.key = key
  state.wall = []
  state.grid = []
  const cols = Math.floor(width / PITCH)
  const rows = Math.floor(height / PITCH)
  const x0 = (width - (cols - 1) * PITCH) / 2
  const y0 = (height - (rows - 1) * PITCH) / 2
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1) {
      const x = Math.round(x0 + c * PITCH)
      const y = Math.round(y0 + r * PITCH)
      const i = r * cols + c
      state.grid.push({ x, y })
      if (hash(i, 7) < state.wallShare) state.wall.push({ x, y, on: (0.1 + hash(i, 1) * 0.16) * (1 - (0.66 * y) / height) })
    }
  // Already under way, at random points of their lives, so the first frame (and a still one) has some lit.
  const count = Math.max(1, Math.round(state.grid.length * state.litShare))
  state.sparks = Array.from({ length: count }, () => spark(state, now, Math.random()))
}

const sceneFor = (look: Look): CanvasScene<Twinkle> => ({
  setup: (_size, palette) => ({
    led: palette.star,
    tints: look.tints(palette),
    big: look.big,
    wallShare: look.wall ?? WALL,
    litShare: look.share ?? SHARE,
    grow: look.grow ?? 0,
    key: "",
    wall: [],
    grid: [],
    sparks: [],
  }),
  draw(ctx, state, t, _pointer, { width, height }) {
    layout(state, width, height, t)
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = state.led
    for (const d of state.wall) {
      ctx.globalAlpha = d.on
      ctx.fillRect(d.x, d.y, LED, LED)
    }
    state.sparks = state.sparks.map((s) => (t - s.born > s.life ? spark(state, t) : s))
    for (const s of state.sparks) {
      const k = (t - s.born) / s.life
      if (k < 0 || k > 1) continue
      // Appears over its first 15% at 1px, then grows to 2px (and on to 3px over the next 12%, for one that reaches
      // it); fades over its last 25%.
      const level = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1
      if (s.blinks.some((b) => Math.abs((k - b) * s.life) < BLINK / 2)) continue
      const size = (k < 0.15 ? LED : k < 0.27 ? LIT : s.size) + state.grow
      // On whole pixels, so a 2px or 3px square stays sharp.
      const h = Math.floor(size / 2)
      ctx.globalAlpha = s.peak * level
      ctx.fillStyle = s.color
      ctx.fillRect(s.x - h, s.y - h, size, size)
    }
    ctx.globalAlpha = 1
  },
  animate: true,
})

// One in five lit LEDs in indigo, the rest in the wall's color, and none past 2px.
const scene = sceneFor({ tints: (p) => [{ color: p.glow, share: INDIGO }], big: 0 })

// In the three main colors, by the brand's ratio for them here (design lead, 2026-12-11): indigo 60%, amaranth 20%,
// teal 20%, and half of them on to 3px; 8% of the wall on, one lit LED for every 300, and the lit ones 1px larger,
// 2px, 3px and 4px (design lead, 2026-12-12).
const colorScene = sceneFor({
  tints: (p) => [
    { color: p.glow, share: 0.6 },
    { color: p.accent, share: 0.2 },
    // Teal, the second series since indigo leads them (design lead, 2026-12-11).
    { color: p["series-2"], share: 0.2 },
  ],
  big: 0.5,
  wall: 0.08,
  share: 1 / 300,
  grow: 1,
})

export const twinkleDots = definePattern({
  id: "twinkle-dots",
  name: "Twinkling LED wall, band",
  kind: "background",
  status: "exploring",
  description:
    "The footer wordmark's LED wall where, at random places and times across the grid, an LED appears, grows to 2px, now and then blinks, and fades, a few in indigo.",
  notes: [
    {
      rule: "Alive motion is stepped",
      source: "web/guidelines.ts, Nodes",
      text: "Its LEDs fade in and out smoothly, with a hard blink now and then; the website's model for alive motion is the nodes' hard step. They light behind the header's text too, faintly.",
    },
  ],
  Layer: () => (
    <div className="pointer-events-none absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})

export const twinkleDotsColor = definePattern({
  id: "twinkle-dots-color",
  name: "Twinkling LED wall, in color",
  kind: "background",
  status: "exploring",
  description:
    "The twinkling LED wall with every lit LED in a main color, 60% indigo, 20% amaranth and 20% teal, appearing at 2px, growing to 3px and half of them on to 4px, a bit sparser than the band's. Home D's LED walls.",
  Layer: () => (
    <div className="pointer-events-none absolute inset-0">
      <SceneCanvas scene={colorScene} />
    </div>
  ),
})
