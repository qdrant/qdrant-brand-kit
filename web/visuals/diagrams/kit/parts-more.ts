import { alpha, type Palette } from "../../scene"
import { TAU, poly, type Box, type Pt } from "../lib"
import { clamp } from "../rand"
import { chip, isDark, measure, setGlow, text } from "./draw"
import { badge, glyph } from "./parts"
import type { DiagramStyle } from "./styles"
import { DASH, RADIUS, SIZE } from "./tokens"

// More of the kit's parts (proposal, 2026-11-30), from the 180 figures in qdrant.tech's articles and docs (the
// "island" figures in qdrant/landing_page): the ones that recur there and that the first set didn't cover. Sequence
// diagrams, ranked result rows, vectors as number cells, segments and shards holding points, plots, venns,
// hyperplanes, number lines, ring buffers, piles, ghosts, series colors and a few more glyphs.

type Ctx = CanvasRenderingContext2D

// ---- Series ------------------------------------------------------------------------------------------------------

// The categorical color for group i (tenants, clusters, documents, actors), in the charts' order: teal, blue,
// orange, purple, green, cyan. Never amaranth: the key mark keeps it. Replaces the figures' hard-coded palettes.
export const series = (p: Palette, i: number) =>
  p[`series-${(((i % 6) + 6) % 6) + 1}` as "series-1"]

// ---- Glyphs ------------------------------------------------------------------------------------------------------

export type Pictogram =
  "document" | "person" | "database" | "hourglass" | "image" | "model"

// A pictogram, 20px by default, for an input or an actor: a document with a folded corner, a person, a database
// cylinder, an hourglass (pending), an image frame, a model (a small mesh of nodes). Strokes in the given color.
export function pictogram(
  ctx: Ctx,
  p: Palette,
  kind: Pictogram,
  x: number,
  y: number,
  o: { size?: number; color?: string; opacity?: number } = {}
) {
  const r = (o.size ?? 20) / 2
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = o.color ?? p.label
  ctx.fillStyle = o.color ?? p.label
  ctx.lineWidth = 1.25
  ctx.lineJoin = "round"
  ctx.lineCap = "round"
  ctx.beginPath()
  switch (kind) {
    case "document": {
      const f = r * 0.4
      ctx.moveTo(x - r * 0.7, y - r)
      ctx.lineTo(x + r * 0.7 - f, y - r)
      ctx.lineTo(x + r * 0.7, y - r + f)
      ctx.lineTo(x + r * 0.7, y + r)
      ctx.lineTo(x - r * 0.7, y + r)
      ctx.closePath()
      ctx.moveTo(x + r * 0.7 - f, y - r)
      ctx.lineTo(x + r * 0.7 - f, y - r + f)
      ctx.lineTo(x + r * 0.7, y - r + f)
      for (const k of [-0.2, 0.15, 0.5]) {
        ctx.moveTo(x - r * 0.4, y + r * k)
        ctx.lineTo(x + r * 0.4, y + r * k)
      }
      break
    }
    case "person":
      ctx.arc(x, y - r * 0.4, r * 0.35, 0, TAU)
      ctx.moveTo(x - r * 0.75, y + r)
      ctx.quadraticCurveTo(x - r * 0.75, y + r * 0.1, x, y + r * 0.1)
      ctx.quadraticCurveTo(x + r * 0.75, y + r * 0.1, x + r * 0.75, y + r)
      break
    case "database":
      ctx.ellipse(x, y - r * 0.65, r * 0.75, r * 0.3, 0, 0, TAU)
      ctx.moveTo(x - r * 0.75, y - r * 0.65)
      ctx.lineTo(x - r * 0.75, y + r * 0.65)
      ctx.ellipse(x, y + r * 0.65, r * 0.75, r * 0.3, 0, Math.PI, 0, true)
      ctx.lineTo(x + r * 0.75, y - r * 0.65)
      ctx.moveTo(x - r * 0.75, y)
      ctx.ellipse(x, y, r * 0.75, r * 0.3, 0, Math.PI, 0, true)
      break
    case "hourglass":
      ctx.moveTo(x - r * 0.6, y - r)
      ctx.lineTo(x + r * 0.6, y - r)
      ctx.lineTo(x - r * 0.6, y + r)
      ctx.lineTo(x + r * 0.6, y + r)
      ctx.closePath()
      break
    case "image":
      ctx.rect(x - r, y - r * 0.75, r * 2, r * 1.5)
      ctx.moveTo(x - r, y + r * 0.5)
      ctx.lineTo(x - r * 0.3, y - r * 0.1)
      ctx.lineTo(x + r * 0.2, y + r * 0.35)
      ctx.lineTo(x + r * 0.5, y + r * 0.1)
      ctx.lineTo(x + r, y + r * 0.5)
      ctx.moveTo(x + r * 0.55, y - r * 0.35)
      ctx.arc(x + r * 0.45, y - r * 0.35, r * 0.12, 0, TAU)
      break
    case "model": {
      const nodes = [
        [-0.7, -0.6],
        [-0.7, 0.6],
        [0, -0.8],
        [0, 0],
        [0, 0.8],
        [0.7, 0],
      ] as const
      for (const [a, b] of [
        [0, 2],
        [0, 3],
        [1, 3],
        [1, 4],
        [2, 5],
        [3, 5],
        [4, 5],
      ] as const) {
        ctx.moveTo(x + nodes[a][0] * r, y + nodes[a][1] * r)
        ctx.lineTo(x + nodes[b][0] * r, y + nodes[b][1] * r)
      }
      ctx.stroke()
      ctx.beginPath()
      for (const [nx, ny] of nodes) {
        ctx.moveTo(x + nx * r + 2, y + ny * r)
        ctx.arc(x + nx * r, y + ny * r, 2, 0, TAU)
      }
      ctx.fill()
      ctx.restore()
      return
    }
  }
  ctx.stroke()
  ctx.restore()
}

// ---- Sequence ----------------------------------------------------------------------------------------------------

export type Message = {
  from: number
  to: number
  label: string
  reply?: boolean
}

// A sequence diagram: actors in tinted pills across the top, each in a series color, dashed lifelines, and numbered
// messages between them, one row each; replies dashed. step: how many messages show (all by default); the current
// one is drawn thicker. For request flows: an app, an embedding model, Qdrant.
export function sequence(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  actors: string[],
  messages: Message[],
  o: { step?: number; opacity?: number; t?: number } = {}
) {
  const op = o.opacity ?? 1
  const n = actors.length
  const col = b.w / n
  const xs = actors.map((_, i) => b.x + col * i + col / 2)
  const top = b.y + 16
  const row = Math.min(40, (b.h - 52) / Math.max(1, messages.length))
  const shown = o.step ?? messages.length
  actors.forEach((name, i) => {
    const c = series(p, i)
    const w = Math.min(col - 12, measure(ctx, p, s, name) + 24)
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.roundRect(
      xs[i]! - w / 2 + 0.5,
      top - 12 + 0.5,
      w,
      24,
      s.radius === 0 ? 0 : 12
    )
    ctx.fillStyle = alpha(c, isDark(p) ? 0.2 : 0.14)
    ctx.fill()
    ctx.strokeStyle = c
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.strokeStyle = alpha(p.line, 0.9)
    ctx.setLineDash(DASH.boundary)
    ctx.beginPath()
    ctx.moveTo(Math.round(xs[i]!) + 0.5, top + 12)
    ctx.lineTo(Math.round(xs[i]!) + 0.5, b.y + b.h)
    ctx.stroke()
    ctx.restore()
    text(ctx, p, s, name, xs[i]!, top + 0.5, {
      align: "center",
      color: p.star,
      opacity: op,
    })
  })
  messages.forEach((m, i) => {
    if (i >= shown) return
    const y = top + 36 + row * i
    const a = { x: xs[m.from]! + (m.to > m.from ? 4 : -4), y }
    const z = { x: xs[m.to]! + (m.to > m.from ? -4 : 4), y }
    const current = i === shown - 1
    ctx.save()
    ctx.globalAlpha = op
    ctx.strokeStyle = m.reply
      ? alpha(series(p, m.from), 0.8)
      : series(p, m.from)
    ctx.lineWidth = current ? 2 : 1.25
    if (m.reply) ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(z.x, z.y)
    ctx.stroke()
    ctx.setLineDash([])
    const dir = Math.sign(z.x - a.x)
    ctx.beginPath()
    ctx.moveTo(z.x - dir * 6, z.y - 4)
    ctx.lineTo(z.x, z.y)
    ctx.lineTo(z.x - dir * 6, z.y + 4)
    ctx.stroke()
    ctx.restore()
    const mid = (a.x + z.x) / 2
    badge(ctx, p, s, i + 1, Math.min(a.x, z.x) + 14, y, {
      lit: current ? 1 : 0,
      opacity: op,
    })
    text(ctx, p, s, m.label, mid + 6, y - 9, {
      size: SIZE.small,
      align: "center",
      color: current ? p.star : p.label,
      opacity: op,
      halo: true,
    })
  })
}

// ---- Results -----------------------------------------------------------------------------------------------------

export type Result = {
  id: string
  score: number
  shown?: string
  group?: number
  lost?: boolean
}

// Ranked result rows: rank, an id chip (in a series color when the result belongs to a group), a score bar and the
// score. The top one is the key mark; a lost result is struck through. For search results, fusion, grouping.
export function resultRows(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  results: Result[],
  o: {
    keyTop?: boolean
    progress?: number
    opacity?: number
    row?: number
  } = {}
) {
  const op = o.opacity ?? 1
  const rh = o.row ?? Math.min(30, b.h / results.length)
  const max = Math.max(...results.map((r) => r.score)) || 1
  const shown = Math.round(results.length * clamp(o.progress ?? 1))
  results.slice(0, shown).forEach((r, i) => {
    const y = b.y + rh * i + rh / 2
    const key = o.keyTop !== false && i === 0
    ctx.save()
    ctx.globalAlpha = op * (r.lost ? 0.5 : 1)
    ctx.beginPath()
    ctx.roundRect(
      b.x + 0.5,
      y - rh / 2 + 2.5,
      b.w - 1,
      rh - 4,
      s.radius === 0 ? 0 : RADIUS.chip
    )
    ctx.fillStyle = alpha(p.surface, 0.9)
    ctx.fill()
    ctx.strokeStyle = key ? alpha(p.accent, 0.8) : alpha(p.line, 0.8)
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
    text(ctx, p, s, String(i + 1), b.x + 12, y + 0.5, {
      size: SIZE.small,
      opacity: op,
    })
    const idColor =
      r.group !== undefined ? series(p, r.group) : key ? p.accent : p.glow
    const iw = measure(ctx, p, s, r.id, SIZE.small) + 12
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.roundRect(b.x + 28, y - 8, iw, 16, s.radius === 0 ? 0 : 3)
    ctx.fillStyle = alpha(idColor, isDark(p) ? 0.3 : 0.18)
    ctx.fill()
    ctx.strokeStyle = idColor
    ctx.stroke()
    ctx.restore()
    text(ctx, p, s, r.id, b.x + 34, y + 0.5, {
      size: SIZE.small,
      color: p.star,
      opacity: op,
    })
    const x0 = b.x + 40 + iw
    const track = b.w - (x0 - b.x) - 56
    ctx.save()
    ctx.globalAlpha = op
    ctx.fillStyle = key ? p.accent : alpha(p.glow, 0.6)
    ctx.fillRect(x0, y - 3, Math.max(2, (track * r.score) / max), 6)
    ctx.restore()
    text(ctx, p, s, r.shown ?? r.score.toFixed(3), b.x + b.w - 10, y + 0.5, {
      size: SIZE.small,
      align: "right",
      color: key ? p.star : p.label,
      opacity: op,
    })
    if (r.lost) {
      ctx.save()
      ctx.globalAlpha = op
      ctx.strokeStyle = p.label
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(b.x + 6, y + 0.5)
      ctx.lineTo(b.x + b.w - 6, y + 0.5)
      ctx.stroke()
      ctx.restore()
    }
  })
}

// ---- Vectors -----------------------------------------------------------------------------------------------------

// A vector as cells holding its numbers, in square brackets; `chunk` splits it into groups with a gap (product
// quantization, MUVERA), alternate groups a step brighter; values past `shown` become "…".
export function numberCells(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  values: number[],
  x: number,
  y: number,
  o: {
    cell?: number
    chunk?: number
    shown?: number
    lit?: number[]
    opacity?: number
    digits?: number
  } = {}
) {
  const cw = o.cell ?? 40
  const h = 24
  const op = o.opacity ?? 1
  const n = Math.min(values.length, o.shown ?? values.length)
  let cx = x + 8
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = p.label
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x + 4, y - h / 2 - 2)
  ctx.lineTo(x, y - h / 2 - 2)
  ctx.lineTo(x, y + h / 2 + 2)
  ctx.lineTo(x + 4, y + h / 2 + 2)
  ctx.stroke()
  ctx.restore()
  for (let i = 0; i < n; i++) {
    if (o.chunk && i > 0 && i % o.chunk === 0) cx += 8
    const group = o.chunk ? Math.floor(i / o.chunk) % 2 : 0
    const lit = o.lit?.includes(i)
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.roundRect(
      cx + 0.5,
      y - h / 2 + 0.5,
      cw - 3,
      h - 1,
      s.radius === 0 ? 0 : 3
    )
    ctx.fillStyle = lit
      ? alpha(p.bright, 0.35)
      : alpha(group ? p.bright : p.glow, isDark(p) ? 0.16 : 0.12)
    ctx.fill()
    ctx.strokeStyle = lit ? p.bright : alpha(p.glow, 0.5)
    ctx.stroke()
    ctx.restore()
    text(
      ctx,
      p,
      s,
      values[i]!.toFixed(o.digits ?? 2),
      cx + (cw - 3) / 2,
      y + 0.5,
      { size: SIZE.small, align: "center", color: p.star, opacity: op }
    )
    cx += cw
  }
  if (values.length > n) {
    text(ctx, p, s, "…", cx + 6, y + 0.5, { opacity: op })
    cx += 18
  }
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = p.label
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(cx + 1, y - h / 2 - 2)
  ctx.lineTo(cx + 5, y - h / 2 - 2)
  ctx.lineTo(cx + 5, y + h / 2 + 2)
  ctx.lineTo(cx + 1, y + h / 2 + 2)
  ctx.stroke()
  ctx.restore()
  return cx + 5
}

// ---- Storage -----------------------------------------------------------------------------------------------------

export type SegmentState =
  "appendable" | "plain" | "pending" | "optimizing" | "indexed"
export type PointBar = "point" | "new" | "deleted" | number

// A segment (or a shard's well) holding points as small upright bars in rows: a point in the family, a new one
// bright, a deleted one quiet, or a number for its group's series color. The segment's state: appendable (a dotted
// edge, it takes writes), plain, pending (an hourglass), optimizing (a pulsing edge) or indexed (a small graph mark).
export function segment(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  points: PointBar[],
  o: {
    state?: SegmentState
    title?: string
    perRow?: number
    t?: number
    opacity?: number
  } = {}
) {
  const op = o.opacity ?? 1
  const state = o.state ?? "plain"
  const r = Math.min(s.radius, 6)
  ctx.save()
  ctx.globalAlpha = op
  ctx.beginPath()
  ctx.roundRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, r)
  ctx.fillStyle = alpha(p.line, isDark(p) ? 0.18 : 0.25)
  ctx.fill()
  if (state === "appendable") {
    ctx.setLineDash([0.01, 4])
    ctx.lineCap = "round"
    ctx.lineWidth = 2
    ctx.strokeStyle = p.star
  } else if (state === "optimizing") {
    ctx.lineWidth = 2
    ctx.strokeStyle = alpha(p.bright, 0.55 + 0.45 * Math.sin((o.t ?? 0) * 5))
    setGlow(ctx, p, s, p.bright, 0.6)
  } else {
    ctx.lineWidth = 1
    ctx.strokeStyle = state === "indexed" ? alpha(p.glow, 0.8) : p.line
  }
  ctx.stroke()
  ctx.restore()
  if (o.title)
    text(ctx, p, s, o.title, b.x + 10, b.y + 13, {
      size: SIZE.small,
      opacity: op,
    })
  if (state === "pending")
    pictogram(ctx, p, "hourglass", b.x + b.w - 12, b.y + 12, {
      size: 10,
      opacity: op,
    })
  if (state === "indexed") {
    const gx = b.x + b.w - 14
    const gy = b.y + 12
    ctx.save()
    ctx.globalAlpha = op
    ctx.strokeStyle = p.glow
    ctx.fillStyle = p.glow
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(gx - 5, gy + 3)
    ctx.lineTo(gx, gy - 4)
    ctx.lineTo(gx + 5, gy + 3)
    ctx.closePath()
    ctx.stroke()
    for (const [dx, dy] of [
      [-5, 3],
      [0, -4],
      [5, 3],
    ] as const) {
      ctx.beginPath()
      ctx.arc(gx + dx, gy + dy, 1.5, 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }
  const per = o.perRow ?? 10
  const top = b.y + (o.title ? 24 : 10)
  const pitch = (b.w - 20) / per
  const rows = Math.ceil(points.length / per)
  const bh = Math.min(28, (b.h - (top - b.y) - 10) / Math.max(1, rows) - 6)
  points.forEach((pt, i) => {
    const px = b.x + 10 + (i % per) * pitch + pitch * 0.2
    const py = top + Math.floor(i / per) * (bh + 6)
    const color =
      typeof pt === "number"
        ? series(p, pt)
        : pt === "new"
          ? p.bright
          : pt === "deleted"
            ? alpha(p.dim, 0.6)
            : alpha(p.glow, 0.85)
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.roundRect(px, py, pitch * 0.55, bh, 1.5)
    ctx.fillStyle = color
    ctx.fill()
    ctx.restore()
  })
}

// A ring buffer (io_uring's submission and completion queues): n slots around a ring, the filled ones in the family,
// head and tail marked with H and T.
export function ringBuffer(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  cx: number,
  cy: number,
  radius: number,
  filled: boolean[],
  o: { head?: number; tail?: number; title?: string; opacity?: number } = {}
) {
  const n = filled.length
  const op = o.opacity ?? 1
  const inner = radius * 0.62
  filled.forEach((on, i) => {
    const a0 = -Math.PI / 2 + (i * TAU) / n + 0.04
    const a1 = -Math.PI / 2 + ((i + 1) * TAU) / n - 0.04
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.arc(cx, cy, radius, a0, a1)
    ctx.arc(cx, cy, inner, a1, a0, true)
    ctx.closePath()
    ctx.fillStyle = on ? alpha(p.glow, 0.75) : alpha(p.surface, 0.9)
    ctx.fill()
    ctx.strokeStyle = on ? p.glow : p.line
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  })
  for (const [i, label] of [
    [o.head, "H"],
    [o.tail, "T"],
  ] as const) {
    if (i === undefined) continue
    const a = -Math.PI / 2 + ((i + 0.5) * TAU) / n
    text(
      ctx,
      p,
      s,
      label,
      cx + Math.cos(a) * (radius + 12),
      cy + Math.sin(a) * (radius + 12),
      { size: SIZE.small, align: "center", color: p.star, opacity: op }
    )
  }
  if (o.title)
    text(ctx, p, s, o.title, cx, cy + 0.5, {
      size: SIZE.small,
      align: "center",
      opacity: op,
    })
}

// A pile: many of the same thing (mapped tasks, a batch of documents, replicas) as two offset ghosts behind the front
// card, with a ×N badge. Draw the front card at `b` after it.
export function pile(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  count: number,
  o: { opacity?: number } = {}
) {
  const op = o.opacity ?? 1
  for (const d of [8, 4]) {
    ctx.save()
    ctx.globalAlpha = op * (d === 8 ? 0.45 : 0.7)
    ctx.beginPath()
    ctx.roundRect(
      b.x + d + 0.5,
      b.y - d + 0.5,
      b.w - 1,
      b.h - 1,
      Math.min(s.radius, 8)
    )
    ctx.fillStyle = p.surface
    ctx.fill()
    ctx.strokeStyle = p.line
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  }
  return () =>
    chip(ctx, p, s, [[`×${count}`, p.star]], b.x + b.w + 8, b.y - 8, {
      align: "right",
      opacity: op,
    })
}

// A ghost: where something was or will go, a dashed outline of a box or a circle in a quiet color.
export function ghost(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  shape: Box | { x: number; y: number; r: number },
  o: { opacity?: number } = {}
) {
  ctx.save()
  ctx.globalAlpha = (o.opacity ?? 1) * 0.8
  ctx.setLineDash(DASH.boundary)
  ctx.strokeStyle = p.dim
  ctx.lineWidth = 1
  ctx.beginPath()
  if ("r" in shape) ctx.arc(shape.x, shape.y, shape.r, 0, TAU)
  else
    ctx.roundRect(
      shape.x + 0.5,
      shape.y + 0.5,
      shape.w - 1,
      shape.h - 1,
      Math.min(s.radius, 8)
    )
  ctx.stroke()
  ctx.restore()
}

// ---- Space and charts --------------------------------------------------------------------------------------------

// A plot's frame: an L-shaped pair of axes with their titles (the y title turned), for a scatter, a curve or a
// conceptual chart; "ILLUSTRATIVE" in the corner when it's not to scale. Returns the plotting box.
export function plot(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  o: { x?: string; y?: string; illustrative?: boolean; opacity?: number } = {}
): Box {
  const op = o.opacity ?? 1
  const left = b.x + (o.y ? 22 : 4)
  const bottom = b.y + b.h - (o.x ? 22 : 4)
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = p.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(Math.round(left) + 0.5, b.y)
  ctx.lineTo(Math.round(left) + 0.5, Math.round(bottom) + 0.5)
  ctx.lineTo(b.x + b.w, Math.round(bottom) + 0.5)
  ctx.stroke()
  ctx.restore()
  if (o.x)
    text(ctx, p, s, `${o.x} →`, b.x + b.w, bottom + 13, {
      size: SIZE.small,
      align: "right",
      opacity: op,
    })
  if (o.y) {
    ctx.save()
    ctx.translate(b.x + 8, b.y)
    ctx.rotate(-Math.PI / 2)
    text(ctx, p, s, `${o.y} →`, 0, 0, {
      size: SIZE.small,
      align: "right",
      opacity: op,
    })
    ctx.restore()
  }
  if (o.illustrative)
    text(ctx, p, s, "ILLUSTRATIVE", b.x + b.w, b.y + 6, {
      size: SIZE.small,
      align: "right",
      color: p.dim,
      opacity: op,
    })
  return { x: left + 1, y: b.y, w: b.x + b.w - left - 1, h: bottom - b.y }
}

// A band across a plot: a shaded range (a danger zone over a threshold, the core of a distribution, a range that
// clips), between two values along one axis, with its label.
export function band(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  from: number,
  to: number,
  o: { axis?: "x" | "y"; label?: string; key?: boolean; opacity?: number } = {}
) {
  const op = o.opacity ?? 1
  const color = o.key ? p.accent : p.glow
  ctx.save()
  ctx.globalAlpha = op
  ctx.fillStyle = alpha(color, isDark(p) ? 0.14 : 0.1)
  if (o.axis === "x")
    ctx.fillRect(b.x + b.w * from, b.y, b.w * (to - from), b.h)
  else ctx.fillRect(b.x, b.y + b.h * (1 - to), b.w, b.h * (to - from))
  ctx.restore()
  if (o.label)
    text(
      ctx,
      p,
      s,
      o.label,
      o.axis === "x" ? b.x + b.w * from + 6 : b.x + 6,
      o.axis === "x" ? b.y + 10 : b.y + b.h * (1 - to) + 10,
      {
        size: SIZE.small,
        color: o.key ? p.accent : p.label,
        opacity: op,
      }
    )
}

// A threshold: a dashed horizontal line across a plot at a value (0 to 1 up the plot), with its label at the right.
// The key threshold (the one the figure is about) in amaranth, others in the family.
export function threshold(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  value: number,
  label: string,
  o: { key?: boolean; opacity?: number } = {}
) {
  const y = Math.round(b.y + b.h * (1 - value)) + 0.5
  const color = o.key ? p.accent : p.bright
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.setLineDash(DASH.boundary)
  ctx.beginPath()
  ctx.moveTo(b.x, y)
  ctx.lineTo(b.x + b.w, y)
  ctx.stroke()
  ctx.restore()
  text(ctx, p, s, label, b.x + b.w, y - 8, {
    size: SIZE.small,
    align: "right",
    color,
    opacity: o.opacity,
    halo: true,
  })
}

// A curve over a plot: values (0 to 1) across it, drawn in up to progress, with an optional area under it; in a
// series color (i) or the family.
export function curve(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  values: number[],
  o: {
    i?: number
    area?: boolean
    dashed?: boolean
    progress?: number
    opacity?: number
    label?: string
  } = {}
) {
  const color = o.i === undefined ? p.bright : series(p, o.i)
  const n = Math.max(2, Math.ceil(values.length * clamp(o.progress ?? 1)))
  const pts = values
    .slice(0, n)
    .map((v, i) => ({
      x: b.x + (b.w * i) / (values.length - 1),
      y: b.y + b.h * (1 - clamp(v)),
    }))
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  if (o.area) {
    ctx.beginPath()
    ctx.moveTo(pts[0]!.x, b.y + b.h)
    pts.forEach((q) => ctx.lineTo(q.x, q.y))
    ctx.lineTo(pts[pts.length - 1]!.x, b.y + b.h)
    ctx.closePath()
    ctx.fillStyle = alpha(color, isDark(p) ? 0.16 : 0.12)
    ctx.fill()
  }
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.lineJoin = "round"
  if (o.dashed) ctx.setLineDash([5, 4])
  setGlow(ctx, p, s, color, 0.4)
  ctx.beginPath()
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)))
  ctx.stroke()
  ctx.restore()
  const last = pts[pts.length - 1]!
  if (o.label && n === values.length)
    text(ctx, p, s, o.label, last.x - 4, last.y - 10, {
      size: SIZE.small,
      align: "right",
      color,
      opacity: o.opacity,
      halo: true,
    })
}

// A venn of two sets: two ellipses tinted in two series colors with their names, the overlap left to show both.
export function venn(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  cx: number,
  cy: number,
  r: number,
  names: [string, string],
  o: { opacity?: number; overlap?: string } = {}
) {
  const op = o.opacity ?? 1
  const off = r * 0.55
  names.forEach((name, i) => {
    const c = series(p, i)
    const x = cx + (i ? off : -off)
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.ellipse(x, cy, r, r * 0.8, 0, 0, TAU)
    ctx.fillStyle = alpha(c, isDark(p) ? 0.14 : 0.1)
    ctx.fill()
    ctx.strokeStyle = c
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.restore()
    text(ctx, p, s, name, x + (i ? r * 0.45 : -r * 0.45), cy - r * 0.8 - 10, {
      size: SIZE.small,
      align: "center",
      color: c,
      opacity: op,
    })
  })
  if (o.overlap)
    text(ctx, p, s, o.overlap, cx, cy + 0.5, {
      size: SIZE.small,
      align: "center",
      color: p.star,
      opacity: op,
      halo: true,
    })
}

// A hyperplane: a dashed line through a 2D space at an angle, with the half on its normal's side tinted (a region of
// a discovery context, a SimHash bucket). Clipped to the box.
export function hyperplane(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  through: Pt,
  angle: number,
  o: { tint?: number; label?: string; opacity?: number } = {}
) {
  const op = o.opacity ?? 1
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  const far = b.w + b.h
  const a = { x: through.x - dx * far, y: through.y - dy * far }
  const z = { x: through.x + dx * far, y: through.y + dy * far }
  ctx.save()
  ctx.globalAlpha = op
  ctx.beginPath()
  ctx.rect(b.x, b.y, b.w, b.h)
  ctx.clip()
  if (o.tint !== undefined) {
    const color = series(p, o.tint)
    ctx.beginPath()
    poly(ctx, [
      a,
      z,
      { x: z.x - dy * far, y: z.y + dx * far },
      { x: a.x - dy * far, y: a.y + dx * far },
    ])
    ctx.fillStyle = alpha(color, isDark(p) ? 0.12 : 0.09)
    ctx.fill()
  }
  ctx.strokeStyle = p.label
  ctx.setLineDash([5, 4])
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(z.x, z.y)
  ctx.stroke()
  ctx.restore()
  if (o.label)
    text(ctx, p, s, o.label, through.x + 8, through.y - 8, {
      size: SIZE.small,
      opacity: op,
      halo: true,
    })
}

// A number line: a scale from lo to hi with ticks, and dots at values with labels above (scores before and after
// normalization, fusion).
export function numberLine(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x0: number,
  x1: number,
  y: number,
  dots: { value: number; label?: string; i?: number; key?: boolean }[],
  o: { lo?: number; hi?: number; title?: string; opacity?: number } = {}
) {
  const lo = o.lo ?? 0
  const hi = o.hi ?? 1
  const op = o.opacity ?? 1
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = p.line
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  for (const v of [lo, (lo + hi) / 2, hi]) {
    const x = x0 + ((x1 - x0) * (v - lo)) / (hi - lo)
    ctx.moveTo(x, y - 4)
    ctx.lineTo(x, y + 4)
  }
  ctx.stroke()
  ctx.restore()
  for (const v of [lo, hi])
    text(
      ctx,
      p,
      s,
      String(v),
      x0 + ((x1 - x0) * (v - lo)) / (hi - lo),
      y + 14,
      { size: SIZE.small, align: "center", opacity: op }
    )
  if (o.title)
    text(ctx, p, s, o.title, x0, y - 30, { size: SIZE.small, opacity: op })
  dots.forEach((d) => {
    const x = x0 + ((x1 - x0) * (d.value - lo)) / (hi - lo)
    const c = d.key ? p.accent : d.i === undefined ? p.bright : series(p, d.i)
    ctx.save()
    ctx.globalAlpha = op
    ctx.fillStyle = c
    ctx.strokeStyle = p.surface
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
    if (d.label)
      text(ctx, p, s, d.label, x, y - 14, {
        size: SIZE.small,
        align: "center",
        color: c,
        opacity: op,
        halo: true,
      })
  })
}

// A histogram of stacked squares (a distribution you can count): one column per bin, the bins in a band drawn in the
// family and the rest quiet; for float32 values before scalar quantization.
export function dotHistogram(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  bottom: number,
  counts: number[],
  o: { cell?: number; band?: [number, number]; opacity?: number } = {}
) {
  const c = o.cell ?? 8
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  counts.forEach((n, i) => {
    const inBand = !o.band || (i >= o.band[0] && i <= o.band[1])
    ctx.fillStyle = inBand ? alpha(p.glow, 0.85) : alpha(p.dim, 0.6)
    for (let k = 0; k < n; k++)
      ctx.fillRect(x + i * (c + 2), bottom - (k + 1) * (c + 2), c, c)
  })
  ctx.restore()
}

// A dimension line between two points with end ticks and its label: a margin, a distance, a confidence.
export function measureLine(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  a: Pt,
  b: Pt,
  label: string,
  o: { opacity?: number } = {}
) {
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = p.label
  ctx.lineWidth = 1
  const ang = Math.atan2(b.y - a.y, b.x - a.x)
  const nx = -Math.sin(ang) * 4
  const ny = Math.cos(ang) * 4
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(b.x, b.y)
  for (const q of [a, b]) {
    ctx.moveTo(q.x - nx, q.y - ny)
    ctx.lineTo(q.x + nx, q.y + ny)
  }
  ctx.stroke()
  ctx.restore()
  text(ctx, p, s, label, (a.x + b.x) / 2 - nx * 3, (a.y + b.y) / 2 - ny * 3, {
    size: SIZE.small,
    align: "center",
    opacity: o.opacity,
    halo: true,
  })
}

// A rejection: a cross on a mark or a connector, for a filtered-out point, a denied path, a lost result.
export const reject = (
  ctx: Ctx,
  p: Palette,
  at: Pt,
  o: { opacity?: number } = {}
) =>
  glyph(ctx, p, "cross", at.x, at.y, {
    size: 9,
    color: p.label,
    opacity: o.opacity,
  })

// A packet travelling along a connector's path: a small square in the family's bright at a fraction k of the way.
export function packet(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  pts: Pt[],
  k: number,
  o: { i?: number; opacity?: number } = {}
) {
  if (k <= 0 || k >= 1 || pts.length < 2) return
  let total = 0
  const ls = [0]
  for (let i = 1; i < pts.length; i++)
    ls.push(
      (total += Math.hypot(
        pts[i]!.x - pts[i - 1]!.x,
        pts[i]!.y - pts[i - 1]!.y
      ))
    )
  const target = total * k
  let i = 1
  while (i < ls.length - 1 && ls[i]! < target) i++
  const u = (target - ls[i - 1]!) / (ls[i]! - ls[i - 1]! || 1)
  const x = pts[i - 1]!.x + (pts[i]!.x - pts[i - 1]!.x) * u
  const y = pts[i - 1]!.y + (pts[i]!.y - pts[i - 1]!.y) * u
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.fillStyle = o.i === undefined ? p.bright : series(p, o.i)
  setGlow(ctx, p, s, ctx.fillStyle as string, 0.8)
  ctx.fillRect(x - 3, y - 3, 6, 6)
  ctx.restore()
}

export const kitPartsMore = [
  {
    id: "sequence",
    name: "Sequence",
    for: "A request between actors: an app, a model, Qdrant (docs: 3 figures)",
  },
  {
    id: "result-rows",
    name: "Result rows",
    for: "Ranked results with ids and scores: search, fusion, grouping",
  },
  {
    id: "number-cells",
    name: "Vector, in cells",
    for: "A vector's numbers, chunked for PQ and MUVERA",
  },
  {
    id: "segment",
    name: "Segment",
    for: "Points in a segment or a shard, and its state: appendable, pending, optimizing, indexed",
  },
  {
    id: "ring-buffer",
    name: "Ring buffer",
    for: "io_uring's queues, any circular buffer",
  },
  { id: "pile", name: "Pile", for: "Many of one thing: a batch, mapped tasks" },
  { id: "ghost", name: "Ghost", for: "Where something was or will go" },
  { id: "plot", name: "Plot", for: "Axes with titles, a band and a threshold" },
  { id: "curve", name: "Curve", for: "A line chart, with an area" },
  {
    id: "venn",
    name: "Venn",
    for: "Two sets and their overlap: full-text and vector",
  },
  {
    id: "hyperplane",
    name: "Hyperplane",
    for: "A dashed split of a space and its side: discovery, SimHash",
  },
  {
    id: "number-line",
    name: "Number line",
    for: "Scores on a scale: normalization, fusion",
  },
  {
    id: "dot-histogram",
    name: "Dot histogram",
    for: "A distribution you can count: values before quantization",
  },
  { id: "measure-line", name: "Measure", for: "A margin, a distance" },
  {
    id: "pictogram",
    name: "Pictograms",
    for: "Document, person, database, hourglass, image, model",
  },
  {
    id: "series",
    name: "Series",
    for: "Colors for groups: tenants, clusters, documents, actors",
  },
  { id: "packet", name: "Packet", for: "Data moving along a connector" },
] as const
