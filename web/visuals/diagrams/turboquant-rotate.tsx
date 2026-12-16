"use client"

import { clamp, ease, rng } from "@qdrant/diagrams/rand"
import { TAU, gauss, labelRow, prefersStill } from "@qdrant/diagrams/lib"
import { SceneCanvas, alpha, clear, label, type CanvasScene, type Palette } from "../scene"
import { DiagramFrame } from "./frame"

// TurboQuant (PMM, 2026-12-04, Dec 4 review: "the vectors rotating one, mocked for turbo"), built from the
// quantization diagram (quantization.tsx): one vector of 32 values, compressed step by step. TurboQuant rotates the
// vector, then rounds it to an integer grid at the bit depth you pick (docs: manage-data/quantization, TurboQuant;
// bits4 is the default). The rotation is real: five rounds of pairwise rotations by random angles, so each outlier
// spreads across every value and the length stays the same. Then 4 bits per value (a grid of -7 to 7), 16 bytes in
// all, 8x smaller than float32. The error readout compares the same 4-bit grid with and without the rotation, for
// the vector on screen. Illustrative values, not a benchmark. Color carries information (design lead, 2026-12-11): the
// steps are stages, the float32 input neutral, the rotation in the second series color and Turbo4 in the first (teal
// since the Dec 4 review), for each step's values, name and size bar, and the arrow that leaves it.

const D = 32
const CYCLE = 11
const LEVELS = 7
const ROUNDS = 5

type Vector = { v: number[]; stages: number[][]; angles: number[][]; q: number[]; scale: number; err: number; raw: number; follow: number }
type State = { w: number; h: number; p: Palette; cycle: number; vector: Vector; still: boolean }

// One round of the butterfly: value j pairs with j xor 2^r and the pair turns by its angle.
function turn(x: number[], r: number, angles: number[], k: number) {
  const out = x.slice()
  const bit = 1 << r
  for (let j = 0; j < D; j++) {
    if (j & bit) continue
    const a = angles[j]! * k
    const [c, s] = [Math.cos(a), Math.sin(a)]
    const [u, w] = [x[j]!, x[j | bit]!]
    out[j] = c * u - s * w
    out[j | bit] = s * u + c * w
  }
  return out
}

const grid = (x: number[], scale: number) => x.map((y) => Math.round((y / scale) * LEVELS))
const error = (x: number[], q: number[], scale: number) => x.reduce((sum, y, i) => sum + Math.abs(y - (q[i]! * scale) / LEVELS), 0) / D

function make(cycle: number): Vector {
  const rand = rng(1700 + cycle)
  // Mostly small values with a few outliers: what a rotation evens out.
  const v = Array.from({ length: D }, () => gauss(rand) * 0.12)
  for (let n = 0; n < 3; n++) v[Math.floor(rand() * D)] = (rand() < 0.5 ? -1 : 1) * (0.7 + rand() * 0.25)
  const angles = Array.from({ length: ROUNDS }, () => Array.from({ length: D }, () => (rand() - 0.5) * Math.PI))
  const stages = [v]
  for (let r = 0; r < ROUNDS; r++) stages.push(turn(stages[r]!, r, angles[r]!, 1))
  const rotated = stages[ROUNDS]!
  const scale = Math.max(...rotated.map(Math.abs))
  const q = grid(rotated, scale)
  const rawScale = Math.max(...v.map(Math.abs))
  let follow = 0
  for (let i = 0; i < D; i++) if (Math.abs(v[i]!) > Math.abs(v[follow]!)) follow = i
  return { v, stages, angles, q, scale, err: error(rotated, q, scale), raw: error(v, grid(v, rawScale), rawScale), follow }
}

// The vector partway through the rotation: k from 0 to 1 runs the five rounds in turn.
function rotatedAt(vec: Vector, k: number) {
  const done = Math.min(ROUNDS, Math.floor(k * ROUNDS))
  if (done >= ROUNDS) return vec.stages[ROUNDS]!
  return turn(vec.stages[done]!, done, vec.angles[done]!, ease(k * ROUNDS - done))
}

const scene: CanvasScene<State> = {
  setup({ width: w, height: h }, p) {
    return { w, h, p, cycle: 0, vector: make(0), still: prefersStill() }
  },
  draw(ctx, s, t) {
    const { p, w, h } = s
    const cycle = s.still ? 0 : Math.floor(t / CYCLE)
    if (cycle !== s.cycle) {
      s.cycle = cycle
      s.vector = make(cycle)
    }
    const e = s.still ? 8 : t % CYCLE
    const fade = 1 - clamp((e - (CYCLE - 1.1)) / 0.9)
    const vec = s.vector

    const wide = w >= 520
    const x0 = wide ? 128 : 24
    const pitch = Math.max(8, Math.min(14, Math.floor((w - x0 - (wide ? 150 : 24)) / D)))
    const width = pitch * D
    // Narrow, each row's labels sit under it, so the bars are shorter: the labels and the next row's value readout
    // (12px each, 6px apart) fit in the gap between rows (responsiveness check, 2026-12-15).
    const A = wide ? Math.min(40, h * 0.09) : Math.max(8, Math.min(40, h * 0.09, (h * 0.29 - 44) / 2))
    const rows: [number, number, number] = [h * 0.22, h * 0.52, h * 0.8]
    const col = (j: number) => x0 + j * pitch + pitch / 2
    const xs = x0 + width + 28
    const turnK = clamp((e - 1.6) / 2.4)
    const now = rotatedAt(vec, turnK)

    clear(ctx, p, w, h)
    ctx.lineWidth = 1

    // Guides: a baseline per row and the +1 and -1 lines; the 4-bit grid's levels on the last row.
    rows.forEach((y, r) => {
      ctx.strokeStyle = p.line
      ctx.beginPath()
      ctx.moveTo(x0, y + 0.5)
      ctx.lineTo(x0 + width, y + 0.5)
      ctx.stroke()
      ctx.strokeStyle = p.grid
      ctx.setLineDash([2, 4])
      ctx.beginPath()
      const steps = r === 2 ? Array.from({ length: LEVELS * 2 }, (_, i) => ((i < LEVELS ? i - LEVELS : i - LEVELS + 1) * A) / LEVELS) : [-A, A]
      for (const dy of steps) {
        ctx.moveTo(x0, y + dy + 0.5)
        ctx.lineTo(x0 + width, y + dy + 0.5)
      }
      ctx.stroke()
      ctx.setLineDash([])
    })

    // The value followed through every step: a dashed column.
    const fx = col(vec.follow)
    const followOn = clamp((e - 1.0) / 0.4) * fade
    ctx.strokeStyle = alpha(p.line, followOn)
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    for (const y of rows) {
      ctx.moveTo(fx, y - A)
      ctx.lineTo(fx, y + A)
    }
    ctx.stroke()
    ctx.setLineDash([])

    const bars = (y: number, values: number[], k: (j: number) => number, color: string) => {
      ctx.strokeStyle = color
      ctx.fillStyle = color
      for (let j = 0; j < D; j++) {
        const on = k(j)
        if (on <= 0) continue
        const x = col(j)
        const top = y - values[j]! * A * on
        ctx.globalAlpha = Math.max(0.001, fade)
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x, top)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x, top, 1.6, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    // Float32, then the same vector turning: its outliers spread out while its length stays the same.
    bars(rows[0], vec.v, (j) => ease((e - 0.2 - j * 0.02) / 0.5) * fade, p.star)
    bars(rows[1], now, (j) => clamp((e - 1.2 - j * 0.01) / 0.3) * fade, p["series-2"])

    // Turbo4: each rotated value rounded to the grid, one dot per level.
    // Turbo4 in teal (Dec 4 review), the first series color.
    ctx.fillStyle = p["series-1"]
    for (let j = 0; j < D; j++) {
      const k = clamp((e - 4.4 - j * 0.03) / 0.3) * fade
      if (k <= 0) continue
      const n = Math.abs(vec.q[j]!)
      const sign = Math.sign(vec.q[j]!)
      ctx.globalAlpha = k
      ctx.beginPath()
      for (let m = 1; m <= n; m++) {
        const y = rows[2] - (sign * m * A) / LEVELS
        ctx.moveTo(col(j) + 1.5, y)
        ctx.arc(col(j), y, 1.5, 0, TAU)
      }
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // The followed value at each step.
    const values = [vec.v[vec.follow]!.toFixed(3), now[vec.follow]!.toFixed(3), String(vec.q[vec.follow])]
    const starts = [1.0, 1.4, 4.6]
    rows.forEach((y, r) => {
      const on = clamp((e - starts[r]!) / 0.3) * fade
      label(ctx, p, values[r]!, fx, y - A - 12, { align: "center", color: p.star, opacity: on })
    })

    // Each step: its name and layout on the left, its size and a size bar on the right.
    const steps = [
      { name: "FLOAT32", each: "32 × 4 B", bytes: 128, note: "", extra: "" },
      { name: "ROTATE", each: `ROUND ${Math.min(ROUNDS, Math.floor(turnK * ROUNDS) + 1)} OF ${ROUNDS}`, bytes: 128, note: "SAME LENGTH", extra: "" },
      { name: "TURBO4", each: "32 × 4 BIT", bytes: 16, note: `ERR ${vec.err.toFixed(3)}`, extra: vec.err < vec.raw ? `${vec.raw.toFixed(3)} UNROTATED` : "" },
    ]
    const appear = [0.6, 1.4, 4.2]
    // Each step's color: the input neutral, the rotation and Turbo4 in their series colors.
    const stage = [p.star, p["series-2"], p["series-1"]] as const
    steps.forEach((step, r) => {
      const on = clamp((e - appear[r]!) / 0.4) * fade
      const y = rows[r]!
      if (!wide) {
        // Narrow (under 520px: phones, and the home's feature row at 1024): the step's name and layout on the left
        // and its size on the right, under its row, instead of no labels at all (responsiveness check, 2026-12-15).
        const ly = y + A + 12
        labelRow(ctx, p, [[step.name, stage[r]!], [step.each, p.label]], 24, ly, { opacity: on })
        labelRow(ctx, p, [[`${step.bytes} B`, p.star], [step.bytes === 128 ? "" : `${128 / step.bytes}× SMALLER`, p.label]], w - 24, ly, { align: "right", opacity: on })
        return
      }
      label(ctx, p, step.name, 24, y - 9, { color: stage[r], opacity: on })
      label(ctx, p, step.each, 24, y + 9, { opacity: on })
      labelRow(ctx, p, [[`${step.bytes} B`, p.star], [step.bytes === 128 ? "" : `${128 / step.bytes}× SMALLER`, p.label]], xs, y - 18, { opacity: on })
      const bar = 96
      ctx.globalAlpha = on
      ctx.strokeStyle = p.line
      ctx.strokeRect(xs + 0.5, y - 5.5, bar, 6)
      ctx.fillStyle = stage[r]!
      ctx.fillRect(xs + 1, y - 5, Math.max(1, (bar - 1) * (step.bytes / 128)), 5)
      ctx.globalAlpha = 1
      if (step.note) label(ctx, p, step.note, xs, y + 16, { opacity: on })
      if (step.extra) label(ctx, p, step.extra, xs, y + 32, { opacity: on })
    })

    // Arrows between the steps.
    if (wide) {
      for (const r of [0, 1]) {
        // In the color of the step it leaves: the input's neutral, the rotation's series color.
        ctx.strokeStyle = r === 0 ? p.line : p["series-2"]
        const on = clamp((e - appear[r + 1]! + 0.3) / 0.3) * fade
        if (on <= 0) continue
        const ya = rows[r]! + 26
        const yb = rows[r + 1]! - 26
        ctx.globalAlpha = on
        ctx.beginPath()
        ctx.moveTo(52, ya)
        ctx.lineTo(52, yb)
        ctx.moveTo(48, yb - 4)
        ctx.lineTo(52, yb)
        ctx.lineTo(56, yb - 4)
        ctx.stroke()
        ctx.globalAlpha = 1
      }
    }
  },
}

// Square by default; Home A's feature rows set it to their shared height (design lead, 2026-12-10). The scene lays
// out from the canvas's height (its rows at 22, 52 and 80%), so it holds at any aspect.
export function TurboQuantRotate({ aspect = "1 / 1" }: { aspect?: string } = {}) {
  return (
    <DiagramFrame aspect={aspect}>
      <SceneCanvas scene={scene} />
    </DiagramFrame>
  )
}
