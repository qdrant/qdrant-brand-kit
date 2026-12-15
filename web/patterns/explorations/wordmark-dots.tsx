"use client"

import { SceneCanvas, type CanvasScene } from "../../visuals/scene"
import { definePattern } from "../types"
import { logoMask, sampleMask, type Mask } from "./engine"

// The Qdrant wordmark on an LED wall (design lead, 2026-12-10, Home A's footer band, after a reference of a dot
// matrix): a grid of 1px LEDs across the band, a few of them on, as sparse as the hero's space, most faint and now and
// then a brighter one, dimmer toward the bottom, and the LEDs inside the wordmark larger (2px) and dimly lit, each at a random
// strength, so the word is only just there; a few of them blink now and then. Every 8 seconds a wave of light sweeps
// through the word from left to right: its LEDs turn white as it reaches them and leave a trace of indigo that fades
// behind it, so the word shows fully only as the wave passes. The pointer lights them too: over the word or near it,
// it lights the word's LEDs in a circle around it, fewer the farther from it, each leaving the same fading indigo
// trace as it moves on (2026-12-10; a teal, indigo and amaranth pulse, then an indigo wave, before). The wordmark is the logo's own (brand-assets/logo/qdrant-logo-white.svg without the
// brandmark), not Mona Sans. Reduced motion: no wave and no blinking.

const LOGO = "/repo/brand-assets/logo/qdrant-logo-white.svg"
const FROM = 0.27
// The LEDs: one every 10px, 1px squares on the wall and 2px ones in the word, like the ring band's (ring-dots.tsx;
// design lead, 2026-12-10: the two patterns consistent; 3px before).
const PITCH = 10
const LED = 1
const LIT = 2
// The wordmark's width: 32px clear of the band's sides, the rail gap (64px, a level more, until 2026-12-10).
const MARGIN = 32
// The wave: one every 8 seconds, crossing the word in 2.4 seconds (design lead, 2026-12-10: 20% faster than 3
// seconds, which was slower than the first 2).
const EVERY = 8
const SWEEP = 2.4
// A lit LED fades in 0.72 seconds: a white flash, then indigo, then off, scaled with the wave's speed so the trail
// behind it stays as long.
const FADE = 0.72
// The pointer's light: a circle of 110px, every LED lit at its center and fewer toward its edge.
const REACH = 110
// The blinking LEDs: one in 30 of the word's, each flashing for 0.2 seconds every 5 to 11 seconds, to 45%, like the
// header band's twinkles (design lead, 2026-12-10: subtler; one in 12, every 2 to 6 seconds, to 63% before, and 90%
// until a 30% cut the same day).
const BLINKERS = 1 / 30
const BLINK = 0.2
const FLASH = 0.45
// The wall: as sparse as the hero's and closing call to action's space (patterns/space.tsx), one lit LED for about
// 3,900 square pixels, its faint dust and plain stars in the same mix, about 4 faint ones to a plain one (design lead,
// 2026-12-12; 25% of the LEDs, faint, before, and 45% then all of them on 2026-12-10). The ring band keeps 25%.
const WALL = 3900
const PLAIN = 0.2

// The logo's mask, loaded once for every band on the page; a frame draws the word once it's in.
let mask: Mask | null = null
if (typeof window !== "undefined")
  void logoMask(LOGO, FROM).then((m) => (mask = m))

const hash = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

// heat: how lit an LED is by the wave or the pointer, 1 when lit, fading to 0; chance: its odds in the pointer's
// circle, so the same LEDs light each time.
type Led = {
  x: number
  y: number
  on: number
  period?: number
  offset?: number
  heat: number
  chance: number
}
type Wall = {
  led: string
  wave: string
  key: string
  wall: Led[]
  word: Led[]
  left: number
  right: number
  last: number
  front: number
}

function layout(state: Wall, width: number, height: number) {
  const key = `${width}x${height}|${mask ? "in" : "out"}`
  if (state.key === key) return
  state.key = key
  state.wall = []
  state.word = []
  // The LEDs closer together on narrow bands, so the word keeps enough rows to read: 10px from a 1000px band, down to
  // 5px on a phone, in proportion (design lead, 2026-12-11: the band balanced at every size).
  const pitch = Math.max(5, Math.min(PITCH, Math.round(width / 100)))
  const cols = Math.floor(width / pitch)
  const rows = Math.floor(height / pitch)
  // Each LED's center.
  const x0 = (width - (cols - 1) * pitch) / 2
  const y0 = (height - (rows - 1) * pitch) / 2
  // The mask is 3 units wide for the word; a unit is a third of the word's width.
  const unit = (width - MARGIN * 2) / 3
  state.left = width / 2 - 1.5 * unit
  state.right = width / 2 + 1.5 * unit
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1) {
      // On whole pixels, so the squares stay sharp.
      const x = Math.round(x0 + c * pitch)
      const y = Math.round(y0 + r * pitch)
      const i = r * cols + c
      if (
        mask &&
        sampleMask(mask, (x - width / 2) / unit, (y - height / 2) / unit) < 0
      ) {
        // 8 to 45%, skewed low, so most of the word is dim and a few LEDs brighter.
        const on = 0.08 + hash(i, 2) ** 2 * 0.37
        const blinker =
          hash(i, 3) < BLINKERS
            ? { period: 5 + hash(i, 4) * 6, offset: hash(i, 5) }
            : {}
        state.word.push({ x, y, on, heat: 0, chance: hash(i, 6), ...blinker })
      }
      // The wall, one LED in WALL square pixels: faint dust at 12 to 32%, as the space's, and now and then a plain star
      // at 50 to 100%, fading to a third of that at the bottom.
      else if (hash(i, 7) < (pitch * pitch) / WALL)
        state.wall.push({
          x,
          y,
          on:
            (hash(i, 8) < PLAIN
              ? 0.5 + hash(i, 1) * 0.5
              : 0.12 + hash(i, 1) * 0.2) *
            (1 - (0.66 * y) / height),
          heat: 0,
          chance: 0,
        })
    }
}

const scene: CanvasScene<Wall> = {
  setup: (_size, palette) => ({
    led: palette.star,
    wave: palette.glow,
    key: "",
    wall: [],
    word: [],
    left: 0,
    right: 0,
    last: -1,
    front: -Infinity,
  }),
  draw(ctx, state, t, pointer, { width, height }) {
    layout(state, width, height)
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = state.led
    for (const d of state.wall) {
      ctx.globalAlpha = d.on
      ctx.fillRect(d.x, d.y, LED, LED)
    }
    // Time since the last frame: none on a still frame (reduced motion draws the same moment again), so nothing
    // lights or fades there.
    const dt = state.last < 0 ? 0 : Math.min(Math.max(t - state.last, 0), 0.1)
    state.last = t
    const moving = dt > 0
    // The wave's leading edge, from the word's left edge to its right one; the LEDs it passed since the last frame
    // light up.
    const k = (t % EVERY) / SWEEP
    const front = k < 1 ? state.left + (state.right - state.left) * k : Infinity
    const from = front < state.front ? -Infinity : state.front
    state.front = front
    // On whole pixels, so a 2px square stays sharp.
    const h = Math.floor(LIT / 2)
    for (const d of state.word) {
      if (moving) {
        d.heat = Math.max(0, d.heat - dt / FADE)
        if (k < 1 && d.x > from && d.x <= front) d.heat = 1
        if (pointer.inside) {
          const near = 1 - Math.hypot(d.x - pointer.x, d.y - pointer.y) / REACH
          // Fewer toward the circle's edge: an LED lights when its odds are under its nearness, squared.
          if (near > 0 && d.chance < near * near) d.heat = 1
        }
      }
      const blink =
        moving &&
        d.period !== undefined &&
        ((t / d.period + d.offset!) % 1) * d.period < BLINK
      ctx.globalAlpha = blink ? FLASH : d.on
      ctx.fillStyle = state.led
      ctx.fillRect(d.x - h, d.y - h, LIT, LIT)
      if (d.heat <= 0) continue
      // A short white flash while freshly lit, then mostly indigo, the indigo fading to nothing (design lead,
      // 2026-12-10: more indigo; white for the first third of the fade, and a fainter indigo, before).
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

export const wordmarkDots = definePattern({
  id: "wordmark-dots",
  name: "Wordmark LED wall, band",
  kind: "background",
  status: "exploring",
  description:
    "A faint wall of 1px LEDs across a band, the Qdrant wordmark dimly lit in larger ones, a few blinking, and every 8 seconds, or under the pointer, a light that turns it white and leaves an indigo trace.",
  notes: [
    {
      rule: "Never redraw the logo",
      source: "AGENTS.md, Never",
      text: "The wordmark's shape comes from the logo file itself, unchanged, but here it's drawn in LEDs at section size and lit in a white and indigo wave, a texture of the logo rather than the logo. Whether the logo can be used this way is for the design lead to decide.",
    },
    {
      rule: "Alive motion is stepped",
      source: "web/guidelines.ts, Nodes",
      text: "The wave sweeps smoothly, once every 8 seconds; the website's model for alive motion is the nodes' hard step to 25% and back every 2 seconds. It's under the footer's links, not behind text.",
    },
  ],
  // The layer takes the pointer (the pattern layers around it don't), so the word lights under it.
  Layer: () => (
    <div className="pointer-events-auto absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
