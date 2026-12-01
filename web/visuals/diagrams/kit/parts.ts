import { alpha, type Palette } from "../../scene"
import { TAU, hexCorners, poly, type Box, type Pt } from "../lib"
import { clamp } from "../rand"
import {
  along,
  chip,
  container,
  isDark,
  measure,
  port,
  setGlow,
  text,
} from "./draw"
import type { DiagramStyle } from "./styles"
import { RADIUS, SIZE } from "./tokens"

// The kit's composite parts (proposal, 2026-11-30): what Qdrant's article and docs figures (the qdrant.tech "island"
// figures) and developer tools' diagrams (workflow builders, schema visualizers, trace waterfalls, service maps, on
// Mobbin) are built from. Each part is drawn in a style (styles.ts) and a family (data-diagram-tone), from the same
// sizes as the marks (tokens.ts), so a node card in Blueprint looks like Blueprint.

type Ctx = CanvasRenderingContext2D

// ---- Glyphs and badges -------------------------------------------------------------------------------------------

export type Glyph =
  "check" | "cross" | "plus" | "minus" | "alert" | "play" | "lock" | "clock"

// A small drawn glyph, 10px by default: a check (accepted), a cross (rejected, filtered out), plus and minus, an
// alert, play, a lock and a clock. Lucide's shapes, simplified to strokes, for the inside of a diagram.
export function glyph(
  ctx: Ctx,
  p: Palette,
  kind: Glyph,
  x: number,
  y: number,
  o: { size?: number; color?: string; opacity?: number } = {}
) {
  const r = (o.size ?? 10) / 2
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = o.color ?? p.label
  ctx.fillStyle = o.color ?? p.label
  ctx.lineWidth = 1.5
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  ctx.beginPath()
  switch (kind) {
    case "check":
      ctx.moveTo(x - r, y)
      ctx.lineTo(x - r * 0.25, y + r * 0.7)
      ctx.lineTo(x + r, y - r * 0.7)
      break
    case "cross":
      ctx.moveTo(x - r * 0.8, y - r * 0.8)
      ctx.lineTo(x + r * 0.8, y + r * 0.8)
      ctx.moveTo(x + r * 0.8, y - r * 0.8)
      ctx.lineTo(x - r * 0.8, y + r * 0.8)
      break
    case "plus":
      ctx.moveTo(x - r, y)
      ctx.lineTo(x + r, y)
      ctx.moveTo(x, y - r)
      ctx.lineTo(x, y + r)
      break
    case "minus":
      ctx.moveTo(x - r, y)
      ctx.lineTo(x + r, y)
      break
    case "alert":
      ctx.moveTo(x, y - r)
      ctx.lineTo(x + r, y + r * 0.8)
      ctx.lineTo(x - r, y + r * 0.8)
      ctx.closePath()
      ctx.moveTo(x, y - r * 0.25)
      ctx.lineTo(x, y + r * 0.2)
      break
    case "play":
      ctx.moveTo(x - r * 0.6, y - r)
      ctx.lineTo(x + r * 0.9, y)
      ctx.lineTo(x - r * 0.6, y + r)
      ctx.closePath()
      ctx.fill()
      break
    case "lock":
      ctx.rect(x - r * 0.8, y - r * 0.1, r * 1.6, r * 1.1)
      ctx.moveTo(x - r * 0.45, y - r * 0.1)
      ctx.arc(x, y - r * 0.45, r * 0.45, Math.PI, 0)
      ctx.lineTo(x + r * 0.45, y - r * 0.1)
      break
    case "clock":
      ctx.arc(x, y, r, 0, TAU)
      ctx.moveTo(x, y - r * 0.55)
      ctx.lineTo(x, y)
      ctx.lineTo(x + r * 0.45, y + r * 0.3)
      break
  }
  if (kind !== "play") ctx.stroke()
  ctx.restore()
}

// A step number: a 20px circle (a hexagon in hexagon styles) with its number in mono, in the family; the key step
// in amaranth.
export function badge(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  n: number | string,
  x: number,
  y: number,
  o: { key?: boolean; lit?: number; opacity?: number } = {}
) {
  const lit = o.lit ?? 1
  const color = o.key ? p.accent : p.glow
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.beginPath()
  if (s.point === "hex") poly(ctx, hexCorners(x, y, 11))
  else if (s.radius === 0) ctx.rect(x - 10, y - 10, 20, 20)
  else ctx.arc(x, y, 10, 0, TAU)
  ctx.fillStyle = lit > 0.5 ? alpha(color, isDark(p) ? 0.28 : 0.16) : p.surface
  ctx.fill()
  ctx.strokeStyle = lit > 0.5 ? color : p.line
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
  text(ctx, p, s, String(n), x, y + 0.5, {
    size: SIZE.small,
    align: "center",
    color: lit > 0.5 ? p.star : p.label,
    opacity: o.opacity,
  })
}

export type Status = "on" | "off" | "busy" | "done" | "failed"

// A status: a dot (on), a hollow dot (off), a ring that breathes (busy), a check (done) or a cross (failed),
// with its word. Done and failed are drawn in the family and a neutral: amaranth stays for the key mark.
export function status(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  state: Status,
  label: string,
  x: number,
  y: number,
  o: { t?: number; opacity?: number } = {}
) {
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.beginPath()
  if (state === "on") {
    ctx.arc(x + 4, y, 3, 0, TAU)
    ctx.fillStyle = p.bright
    setGlow(ctx, p, s, p.bright, 0.6)
    ctx.fill()
  } else if (state === "off") {
    ctx.arc(x + 4, y, 3, 0, TAU)
    ctx.strokeStyle = p.dim
    ctx.lineWidth = 1
    ctx.stroke()
  } else if (state === "busy") {
    const k = 0.5 + 0.5 * Math.sin((o.t ?? 0) * 4)
    ctx.arc(x + 4, y, 2 + k * 2, 0, TAU)
    ctx.strokeStyle = p.bright
    ctx.lineWidth = 1.25
    ctx.stroke()
  }
  ctx.restore()
  if (state === "done")
    glyph(ctx, p, "check", x + 4, y, { color: p.bright, opacity: o.opacity })
  if (state === "failed")
    glyph(ctx, p, "cross", x + 4, y, {
      size: 8,
      color: p.label,
      opacity: o.opacity,
    })
  text(ctx, p, s, label, x + 14, y + 0.5, {
    size: SIZE.small,
    color: state === "off" || state === "failed" ? p.dim : p.label,
    opacity: o.opacity,
  })
}

// ---- Cards -------------------------------------------------------------------------------------------------------

export type Anchors = { l: Pt; r: Pt; t: Pt; b: Pt }

const anchorsOf = (b: Box): Anchors => ({
  l: { x: b.x, y: b.y + b.h / 2 },
  r: { x: b.x + b.w, y: b.y + b.h / 2 },
  t: { x: b.x + b.w / 2, y: b.y },
  b: { x: b.x + b.w / 2, y: b.y + b.h },
})

// A node card, the workflow builders' and service maps' unit: its kind in small type above its name, an optional
// line under it (a region, a model), a status, and a footer of metrics. Accent: a bar in the family on its top or
// left edge, for a type. lit: the active one. ports: the sides that take a connector. Returns its anchor points.
export function nodeCard(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  o: {
    kind?: string
    title: string
    sub?: string
    status?: [Status, string]
    metrics?: [string, string][]
    accent?: "top" | "left"
    lit?: number
    key?: boolean
    ports?: ("l" | "r" | "t" | "b")[]
    opacity?: number
    t?: number
  }
): Anchors {
  container(ctx, p, s, b, { lit: o.lit, opacity: o.opacity })
  const op = o.opacity ?? 1
  if (o.accent) {
    ctx.save()
    ctx.globalAlpha = op
    ctx.fillStyle = o.key ? p.accent : p.glow
    const r = Math.min(s.radius, 6)
    ctx.beginPath()
    if (o.accent === "top")
      ctx.roundRect(b.x + 0.5, b.y + 0.5, b.w - 1, 3, [r, r, 0, 0])
    else ctx.roundRect(b.x + 0.5, b.y + 0.5, 3, b.h - 1, [r, 0, 0, r])
    ctx.fill()
    ctx.restore()
  }
  const left = b.x + (o.accent === "left" ? 14 : 12)
  let y = b.y + 16
  if (o.kind) {
    text(ctx, p, s, o.kind, left, y, { size: SIZE.small, opacity: op })
    y += 16
  }
  text(ctx, p, s, o.title, left, y, { color: p.star, opacity: op })
  y += 16
  if (o.sub) {
    text(ctx, p, s, o.sub, left, y, { size: SIZE.small, opacity: op })
    y += 16
  }
  if (o.status)
    status(ctx, p, s, o.status[0], o.status[1], left, y + 2, {
      t: o.t,
      opacity: op,
    })
  if (o.metrics?.length) {
    const fy = b.y + b.h - 22
    ctx.save()
    ctx.globalAlpha = op
    ctx.strokeStyle = alpha(p.line, 0.8)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(b.x + 1, Math.round(fy) + 0.5)
    ctx.lineTo(b.x + b.w - 1, Math.round(fy) + 0.5)
    ctx.stroke()
    ctx.restore()
    let cx = left
    for (const [k, v] of o.metrics) {
      text(ctx, p, s, k, cx, fy + 11, { size: SIZE.small, opacity: op })
      cx += measure(ctx, p, s, k, SIZE.small) + 5
      text(ctx, p, s, v, cx, fy + 11, {
        size: SIZE.small,
        color: p.star,
        opacity: op,
      })
      cx += measure(ctx, p, s, v, SIZE.small) + 12
    }
  }
  const a = anchorsOf(b)
  for (const side of o.ports ?? []) port(ctx, p, s, a[side].x, a[side].y, o.lit)
  return a
}

export type Row = {
  key: string
  value?: string
  mark?: "key" | "index" | "vector" | "filter"
  lit?: number
}

// A table card: a header and rows of key and value, like a schema visualizer's table or a point's payload. A row can
// carry a mark before its key (a primary key, an index, a vector, a filter) and be lit. Returns each row's center y
// and its left and right edge, for connectors between rows.
export function tableCard(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: { x: number; y: number; w: number },
  o: {
    title: string
    rows: Row[]
    lit?: number
    opacity?: number
    rowHeight?: number
  }
) {
  const rh = o.rowHeight ?? 22
  const head = 28
  const h = head + o.rows.length * rh + 4
  const op = o.opacity ?? 1
  container(
    ctx,
    p,
    s,
    { x: b.x, y: b.y, w: b.w, h },
    { lit: o.lit, opacity: op }
  )
  ctx.save()
  ctx.globalAlpha = op
  ctx.fillStyle = alpha(p.glow, isDark(p) ? 0.1 : 0.08)
  ctx.beginPath()
  const r = Math.min(s.radius, 8)
  ctx.roundRect(b.x + 1, b.y + 1, b.w - 2, head - 1, [r, r, 0, 0])
  ctx.fill()
  ctx.strokeStyle = alpha(p.line, 0.9)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(b.x + 1, Math.round(b.y + head) + 0.5)
  ctx.lineTo(b.x + b.w - 1, Math.round(b.y + head) + 0.5)
  ctx.stroke()
  ctx.restore()
  text(ctx, p, s, o.title, b.x + 12, b.y + head / 2 + 0.5, {
    color: p.star,
    opacity: op,
  })
  const rows = o.rows.map((row, i) => {
    const cy = b.y + head + 2 + rh * i + rh / 2
    const lit = row.lit ?? 0
    if (lit > 0) {
      ctx.save()
      ctx.globalAlpha = op * lit
      ctx.fillStyle = alpha(p.glow, isDark(p) ? 0.16 : 0.1)
      ctx.fillRect(b.x + 1, cy - rh / 2, b.w - 2, rh)
      ctx.restore()
    }
    let x = b.x + 12
    if (row.mark) {
      ctx.save()
      ctx.globalAlpha = op
      ctx.fillStyle =
        row.mark === "vector"
          ? p.glow
          : row.mark === "key"
            ? p.star
            : "transparent"
      ctx.strokeStyle =
        row.mark === "index" || row.mark === "filter" ? p.glow : "transparent"
      ctx.lineWidth = 1
      ctx.beginPath()
      if (row.mark === "key")
        poly(ctx, [
          { x: x + 3, y: cy - 4 },
          { x: x + 7, y: cy },
          { x: x + 3, y: cy + 4 },
          { x: x - 1, y: cy },
        ])
      else if (row.mark === "filter")
        poly(ctx, [
          { x: x - 1, y: cy - 4 },
          { x: x + 7, y: cy - 4 },
          { x: x + 3, y: cy + 4 },
        ])
      else ctx.rect(x, cy - 3, 6, 6)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
      x += 14
    }
    text(ctx, p, s, row.key, x, cy + 0.5, {
      color: lit > 0.5 ? p.star : p.label,
      opacity: op,
    })
    if (row.value)
      text(ctx, p, s, row.value, b.x + b.w - 12, cy + 0.5, {
        size: SIZE.small,
        align: "right",
        color: lit > 0.5 ? p.bright : p.dim,
        opacity: op,
      })
    return { y: cy, l: { x: b.x, y: cy }, r: { x: b.x + b.w, y: cy } }
  })
  return { h, rows }
}

// A note pinned to a diagram: a small card with a bar in the family on top and up to three lines of text, for an
// aside the diagram needs (a rule, a caveat).
export function note(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  lines: string[],
  o: { w?: number; opacity?: number } = {}
) {
  const w =
    o.w ?? Math.max(...lines.map((l) => measure(ctx, p, s, l, SIZE.small))) + 24
  const h = 14 + lines.length * 14
  const op = o.opacity ?? 1
  ctx.save()
  ctx.globalAlpha = op
  ctx.beginPath()
  ctx.roundRect(x + 0.5, y + 0.5, w, h, RADIUS.chip)
  ctx.fillStyle = alpha(p.haze, isDark(p) ? 0.9 : 1)
  ctx.fill()
  ctx.strokeStyle = alpha(p.glow, 0.4)
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = p.glow
  ctx.fillRect(x + 1, y + 1, w - 1, 2)
  ctx.restore()
  lines.forEach((line, i) =>
    text(ctx, p, s, line, x + 12, y + 15 + i * 14, {
      size: SIZE.small,
      color: p.star,
      opacity: op,
    })
  )
  return { w, h }
}

// ---- Annotations -------------------------------------------------------------------------------------------------

// A label on a connector, at a fraction of its path (the middle by default): a chip, like "TRUE", "FILTER" or a count.
export function edgeLabel(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  pts: Pt[],
  value: string,
  o: { at?: number; opacity?: number; key?: boolean } = {}
) {
  const at = along(pts, o.at ?? 0.5)
  return chip(ctx, p, s, [[value, p.label]], at.x, at.y, {
    align: "center",
    opacity: o.opacity,
    mark: o.key ? p.accent : undefined,
  })
}

// A callout: a leader line from a mark to its label, with a dot on the mark. The label sits at `to`, aligned away
// from the mark.
export function callout(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  from: Pt,
  to: Pt,
  value: string,
  o: { opacity?: number; color?: string } = {}
) {
  const op = o.opacity ?? 1
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = alpha(p.label, 0.7)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()
  ctx.fillStyle = p.label
  ctx.beginPath()
  ctx.arc(from.x, from.y, 1.8, 0, TAU)
  ctx.fill()
  ctx.restore()
  const right = to.x >= from.x
  text(ctx, p, s, value, to.x + (right ? 6 : -6), to.y, {
    size: SIZE.small,
    align: right ? "left" : "right",
    color: o.color ?? p.label,
    opacity: op,
  })
}

// A brace (a square bracket with a center tick) along a span from a to b, on one side, with its label: "TOP K",
// "ONE SEGMENT", "512 DIMENSIONS".
export function brace(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  a: Pt,
  b: Pt,
  value: string,
  o: { side?: 1 | -1; depth?: number; opacity?: number } = {}
) {
  const side = o.side ?? 1
  const d = (o.depth ?? 6) * side
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const nx = (-(b.y - a.y) / len) * d
  const ny = ((b.x - a.x) / len) * d
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = p.label
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(a.x + nx, a.y + ny)
  ctx.lineTo(b.x + nx, b.y + ny)
  ctx.lineTo(b.x, b.y)
  ctx.moveTo(mx + nx, my + ny)
  ctx.lineTo(mx + nx * 1.8, my + ny * 1.8)
  ctx.stroke()
  ctx.restore()
  const vertical = Math.abs(b.y - a.y) > Math.abs(b.x - a.x)
  text(
    ctx,
    p,
    s,
    value,
    mx + nx * 2.6,
    my + ny * 2.6 + (vertical ? 0 : side * 2),
    {
      size: SIZE.small,
      align: vertical ? (side * (b.y - a.y) > 0 ? "right" : "left") : "center",
      opacity: o.opacity,
    }
  )
}

// A legend: marks and their meaning in a row, two spaces apart. Each item is a swatch kind and its label.
export function legend(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  items: [
    kind: "family" | "bright" | "quiet" | "key" | "dashed" | "line",
    label: string,
  ][],
  x: number,
  y: number,
  o: { opacity?: number } = {}
) {
  let cx = x
  const op = o.opacity ?? 1
  for (const [kind, label] of items) {
    ctx.save()
    ctx.globalAlpha = op
    if (kind === "dashed" || kind === "line") {
      ctx.strokeStyle = kind === "dashed" ? p.dim : alpha(p.glow, 0.8)
      ctx.lineWidth = 1
      if (kind === "dashed") ctx.setLineDash([2, 3])
      ctx.beginPath()
      ctx.moveTo(cx, y + 0.5)
      ctx.lineTo(cx + 14, y + 0.5)
      ctx.stroke()
    } else {
      ctx.fillStyle =
        kind === "key"
          ? p.accent
          : kind === "bright"
            ? p.bright
            : kind === "quiet"
              ? p.dim
              : p.glow
      ctx.fillRect(cx, y - 4, 8, 8)
    }
    ctx.restore()
    const sw = kind === "dashed" || kind === "line" ? 20 : 14
    text(ctx, p, s, label, cx + sw, y + 0.5, { size: SIZE.small, opacity: op })
    cx += sw + measure(ctx, p, s, label, SIZE.small) + 16
  }
  return cx - x
}

// ---- Layout ------------------------------------------------------------------------------------------------------

// Lanes: columns (or rows) with a header each and hairline dividers, for stages (build, test, deploy; ingest,
// index, search) or two sides (sources, routes). Returns each lane's box.
export function lanes(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  titles: string[],
  o: { direction?: "columns" | "rows"; opacity?: number } = {}
): Box[] {
  const n = titles.length
  const rows = o.direction === "rows"
  const op = o.opacity ?? 1
  const out: Box[] = []
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = alpha(p.line, 0.7)
  ctx.lineWidth = 1
  ctx.setLineDash([2, 4])
  for (let i = 1; i < n; i++) {
    ctx.beginPath()
    if (rows) {
      const y = Math.round(b.y + (b.h * i) / n) + 0.5
      ctx.moveTo(b.x, y)
      ctx.lineTo(b.x + b.w, y)
    } else {
      const x = Math.round(b.x + (b.w * i) / n) + 0.5
      ctx.moveTo(x, b.y)
      ctx.lineTo(x, b.y + b.h)
    }
    ctx.stroke()
  }
  ctx.restore()
  titles.forEach((title, i) => {
    const lane = rows
      ? { x: b.x, y: b.y + (b.h * i) / n, w: b.w, h: b.h / n }
      : { x: b.x + (b.w * i) / n, y: b.y, w: b.w / n, h: b.h }
    out.push(lane)
    if (rows)
      text(ctx, p, s, title, lane.x, lane.y + 14, {
        size: SIZE.small,
        opacity: op,
      })
    else
      text(ctx, p, s, title, lane.x + lane.w / 2, lane.y + 10, {
        size: SIZE.small,
        align: "center",
        opacity: op,
      })
  })
  return out
}

// A region: a tinted panel with its name in a header, holding other parts (a network, a region, a tenant, an
// availability zone). Quieter than a container: the family's faintest tint and no stroke in most styles.
export function region(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  title: string,
  o: { opacity?: number; aside?: string } = {}
) {
  const op = o.opacity ?? 1
  ctx.save()
  ctx.globalAlpha = op
  ctx.beginPath()
  ctx.roundRect(
    b.x + 0.5,
    b.y + 0.5,
    b.w - 1,
    b.h - 1,
    s.radius === 0 ? 0 : RADIUS.zone
  )
  ctx.fillStyle = alpha(p.haze, isDark(p) ? 0.35 : 0.5)
  ctx.fill()
  if (
    s.material === "ink" ||
    s.material === "blueprint" ||
    s.material === "brackets"
  ) {
    ctx.strokeStyle = alpha(p.line, 0.8)
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.restore()
  text(ctx, p, s, title, b.x + 12, b.y + 14, { size: SIZE.small, opacity: op })
  if (o.aside)
    text(ctx, p, s, o.aside, b.x + b.w - 12, b.y + 14, {
      size: SIZE.small,
      align: "right",
      opacity: op,
    })
}

// ---- Time --------------------------------------------------------------------------------------------------------

// A time axis: a hairline with ticks and their labels below (or above), for waterfalls, timelines and charts.
export function axis(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x0: number,
  x1: number,
  y: number,
  ticks: { at: number; label?: string }[],
  o: { opacity?: number; above?: boolean; grid?: number } = {}
) {
  const op = o.opacity ?? 1
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = p.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x0, Math.round(y) + 0.5)
  ctx.lineTo(x1, Math.round(y) + 0.5)
  for (const t of ticks) {
    const x = Math.round(x0 + (x1 - x0) * t.at) + 0.5
    ctx.moveTo(x, y)
    ctx.lineTo(x, y + (o.above ? -4 : 4))
  }
  ctx.stroke()
  if (o.grid) {
    ctx.strokeStyle = alpha(p.grid, 1)
    ctx.setLineDash([1, 3])
    ctx.beginPath()
    for (const t of ticks) {
      const x = Math.round(x0 + (x1 - x0) * t.at) + 0.5
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + (o.above ? o.grid : -o.grid))
    }
    ctx.stroke()
  }
  ctx.restore()
  for (const t of ticks)
    if (t.label)
      text(
        ctx,
        p,
        s,
        t.label,
        x0 + (x1 - x0) * t.at,
        y + (o.above ? -11 : 12),
        {
          size: SIZE.small,
          align: "center",
          opacity: op,
        }
      )
}

// A span on a waterfall or timeline: a bar from x0 to x1 on a row, its name before it (indented by depth, for a
// tree of spans) and its duration after it, drawn in up to progress. lit: the family's bright; key: amaranth.
export function span(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  row: { y: number; label?: string; labelX?: number; depth?: number },
  x0: number,
  x1: number,
  o: {
    duration?: string
    lit?: number
    key?: boolean
    progress?: number
    opacity?: number
    height?: number
  } = {}
) {
  const op = o.opacity ?? 1
  const h = o.height ?? 10
  const k = clamp(o.progress ?? 1)
  const lit = o.lit ?? 0
  if (row.label !== undefined && row.labelX !== undefined)
    text(
      ctx,
      p,
      s,
      row.label,
      row.labelX + (row.depth ?? 0) * 12,
      row.y + 0.5,
      {
        size: SIZE.small,
        color: lit > 0.5 ? p.star : p.label,
        opacity: op,
      }
    )
  if (k <= 0) return
  const w = Math.max(2, (x1 - x0) * k)
  ctx.save()
  ctx.globalAlpha = op
  ctx.beginPath()
  ctx.roundRect(x0, row.y - h / 2, w, h, s.radius === 0 ? 0 : 2)
  ctx.fillStyle = o.key
    ? p.accent
    : lit > 0
      ? alpha(p.bright, 0.55 + 0.45 * lit)
      : alpha(p.glow, 0.45)
  if (lit > 0 || o.key) setGlow(ctx, p, s, o.key ? p.accent : p.bright, 0.5)
  ctx.fill()
  ctx.restore()
  if (o.duration && k >= 1)
    text(ctx, p, s, o.duration, x0 + w + 6, row.y + 0.5, {
      size: SIZE.small,
      opacity: op,
    })
}

// A marker: a vertical hairline across a waterfall or chart at x, with its label at the top (a deadline, a
// threshold, "NOW").
export function marker(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y0: number,
  y1: number,
  value: string,
  o: { opacity?: number; key?: boolean } = {}
) {
  const color = o.key ? p.accent : p.bright
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = alpha(color, 0.7)
  ctx.lineWidth = 1
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  ctx.moveTo(Math.round(x) + 0.5, y0)
  ctx.lineTo(Math.round(x) + 0.5, y1)
  ctx.stroke()
  ctx.restore()
  text(ctx, p, s, value, x, y0 - 8, {
    size: SIZE.small,
    align: "center",
    color,
    opacity: o.opacity,
  })
}

// ---- Data --------------------------------------------------------------------------------------------------------

// Horizontal bars with their labels and values: a comparison. The highlighted bar (Qdrant, the winner) is the family's
// bright and the rest neutral, as the color rules ask for comparisons; key: amaranth instead, for the one mark that
// matters. Values are 0 to 1 of the track.
export function bars(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  items: { label: string; value: number; shown?: string }[],
  o: {
    highlight?: number
    key?: boolean
    progress?: number
    opacity?: number
    labelWidth?: number
  } = {}
) {
  const op = o.opacity ?? 1
  const lw = o.labelWidth ?? 96
  const row = b.h / items.length
  const h = Math.min(12, row * 0.45)
  items.forEach((item, i) => {
    const y = b.y + row * i + row / 2
    const on = i === o.highlight
    text(ctx, p, s, item.label, b.x, y + 0.5, {
      size: SIZE.small,
      color: on ? p.star : p.label,
      opacity: op,
    })
    const x0 = b.x + lw
    const track = b.w - lw - 52
    ctx.save()
    ctx.globalAlpha = op
    ctx.fillStyle = alpha(p.grid, 1)
    ctx.fillRect(x0, y - h / 2, track, h)
    ctx.fillStyle = on ? (o.key ? p.accent : p.bright) : alpha(p.dim, 0.8)
    if (on) setGlow(ctx, p, s, o.key ? p.accent : p.bright, 0.5)
    ctx.beginPath()
    ctx.roundRect(
      x0,
      y - h / 2,
      Math.max(2, track * clamp(item.value) * clamp(o.progress ?? 1)),
      h,
      s.radius === 0 ? 0 : [0, 2, 2, 0]
    )
    ctx.fill()
    ctx.restore()
    if (item.shown)
      text(ctx, p, s, item.shown, b.x + b.w, y + 0.5, {
        size: SIZE.small,
        align: "right",
        color: on ? p.star : p.label,
        opacity: op,
      })
  })
}

// One stacked bar: parts of a whole, in the family's ramp from its deepest to its brightest, each with its label
// under it when there's room. For memory split by structure, time split by stage.
export function stack(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  parts: { label: string; value: number }[],
  o: { opacity?: number; labels?: boolean } = {}
) {
  const total = parts.reduce((a, x) => a + x.value, 0) || 1
  const shades = [
    p.glow,
    p.bright,
    alpha(p.glow, 0.55),
    alpha(p.bright, 0.4),
    alpha(p.glow, 0.3),
  ]
  let x = b.x
  const op = o.opacity ?? 1
  parts.forEach((part, i) => {
    const w = (b.w * part.value) / total
    ctx.save()
    ctx.globalAlpha = op
    ctx.fillStyle = shades[i % shades.length]!
    ctx.fillRect(Math.round(x), b.y, Math.max(1, Math.round(w) - 1), b.h)
    ctx.restore()
    if (
      o.labels !== false &&
      w > measure(ctx, p, s, part.label, SIZE.small) + 4
    )
      text(ctx, p, s, part.label, x, b.y + b.h + 12, {
        size: SIZE.small,
        opacity: op,
      })
    x += w
  })
}

// A sparkline: a line over a few values (0 to 1) in a box, its last point marked; for a metric in a node card.
export function sparkline(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  values: number[],
  o: { opacity?: number; progress?: number } = {}
) {
  const n = Math.max(2, Math.round(values.length * clamp(o.progress ?? 1)))
  const pts = values.slice(0, n).map((v, i) => ({
    x: b.x + (b.w * i) / (values.length - 1),
    y: b.y + b.h - b.h * clamp(v),
  }))
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = p.bright
  ctx.lineWidth = 1.25
  ctx.lineJoin = "round"
  setGlow(ctx, p, s, p.bright, 0.4)
  ctx.beginPath()
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)))
  ctx.stroke()
  const last = pts[pts.length - 1]!
  ctx.fillStyle = p.bright
  ctx.beginPath()
  ctx.arc(last.x, last.y, 2, 0, TAU)
  ctx.fill()
  ctx.restore()
}

// A progress meter: a track with its fill and the value after it, for a budget, a fill rate, recall.
export function meter(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  w: number,
  value: number,
  o: { label?: string; shown?: string; opacity?: number } = {}
) {
  const op = o.opacity ?? 1
  if (o.label)
    text(ctx, p, s, o.label, x, y - 10, { size: SIZE.small, opacity: op })
  ctx.save()
  ctx.globalAlpha = op
  ctx.fillStyle = alpha(p.grid, 1)
  ctx.fillRect(x, y - 2, w, 4)
  ctx.fillStyle = p.bright
  ctx.fillRect(x, y - 2, w * clamp(value), 4)
  ctx.restore()
  if (o.shown)
    text(ctx, p, s, o.shown, x + w + 8, y + 0.5, {
      size: SIZE.small,
      color: p.star,
      opacity: op,
    })
}

// A heatmap: a grid of cells, each value (0 to 1) a step of the family from the surface to its bright; the key cell
// outlined in amaranth. For similarity matrices, MaxSim, a quantization codebook.
export function heatmap(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  values: number[][],
  o: {
    cell?: number
    gap?: number
    key?: [number, number]
    opacity?: number
    progress?: number
  } = {}
) {
  const c = o.cell ?? 14
  const g = o.gap ?? 2
  const shown = Math.round(
    values.length * values[0]!.length * clamp(o.progress ?? 1)
  )
  let k = 0
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  values.forEach((row, i) =>
    row.forEach((v, j) => {
      if (k++ >= shown) return
      ctx.fillStyle = alpha(p.bright, 0.08 + 0.85 * clamp(v))
      ctx.fillRect(x + j * (c + g), y + i * (c + g), c, c)
    })
  )
  if (o.key) {
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 1.5
    ctx.strokeRect(
      x + o.key[1] * (c + g) - 1.5,
      y + o.key[0] * (c + g) - 1.5,
      c + 3,
      c + 3
    )
  }
  ctx.restore()
}

export type CellState = "empty" | "used" | "lit" | "key" | "removed"

// A run of cells: pages, segments, a write-ahead log, a buffer, a bit field. Empty cells are an outline, used ones a
// tint of the family, lit ones its bright, the key one amaranth, removed ones crossed out. Wraps after `cols`.
export function cells(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  states: CellState[],
  o: {
    cols?: number
    cell?: number
    gap?: number
    opacity?: number
    labels?: string[]
  } = {}
) {
  const c = o.cell ?? 12
  const g = o.gap ?? 3
  const cols = o.cols ?? states.length
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  states.forEach((st, i) => {
    const cx = x + (i % cols) * (c + g)
    const cy = y + Math.floor(i / cols) * (c + g)
    ctx.beginPath()
    if (s.point === "hex")
      poly(ctx, hexCorners(cx + c / 2, cy + c / 2, c / 2 + 1))
    else ctx.roundRect(cx + 0.5, cy + 0.5, c - 1, c - 1, s.radius === 0 ? 0 : 2)
    if (st === "empty") {
      ctx.strokeStyle = p.line
      ctx.lineWidth = 1
      ctx.stroke()
    } else if (st === "removed") {
      ctx.strokeStyle = p.dim
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx + 2, cy + 2)
      ctx.lineTo(cx + c - 2, cy + c - 2)
      ctx.stroke()
    } else {
      ctx.fillStyle =
        st === "key" ? p.accent : st === "lit" ? p.bright : alpha(p.glow, 0.35)
      ctx.fill()
    }
  })
  ctx.restore()
  o.labels?.forEach((label, i) => {
    if (!label) return
    const cx = x + (i % cols) * (c + g)
    const cy = y + Math.floor(i / cols) * (c + g)
    text(ctx, p, s, label, cx + c / 2, cy + c + 9, {
      size: SIZE.small,
      align: "center",
      opacity: o.opacity,
    })
  })
}

// Tokens: words or subwords in a row of small chips, for tokenizers, late interaction (one vector per token), BM25.
// lit: the indexes lit in the family. Returns the right edge.
export function tokens(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  words: string[],
  x: number,
  y: number,
  o: { lit?: number[]; key?: number; opacity?: number; gap?: number } = {}
) {
  let cx = x
  const op = o.opacity ?? 1
  words.forEach((word, i) => {
    const w = measure(ctx, p, s, word, SIZE.small) + 12
    const on = o.lit?.includes(i)
    const key = o.key === i
    ctx.save()
    ctx.globalAlpha = op
    ctx.beginPath()
    ctx.roundRect(cx + 0.5, y - 9.5, w, 19, s.radius === 0 ? 0 : 3)
    ctx.fillStyle =
      on || key
        ? alpha(key ? p.accent : p.glow, isDark(p) ? 0.25 : 0.14)
        : alpha(p.surface, 0.9)
    ctx.fill()
    ctx.strokeStyle = key ? p.accent : on ? p.glow : p.line
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
    text(ctx, p, s, word, cx + 6, y + 0.5, {
      size: SIZE.small,
      color: on || key ? p.star : p.label,
      opacity: op,
    })
    cx += w + (o.gap ?? 4)
  })
  return cx
}

// A vector written out: "[0.12, -0.48, 0.07, …]", its first few values in mono, the rest elided; for a point, a
// request, an embedding model's output.
export function vectorText(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  values: number[],
  x: number,
  y: number,
  o: { shown?: number; opacity?: number; size?: number } = {}
) {
  const n = o.shown ?? 4
  const body = values
    .slice(0, n)
    .map((v) => v.toFixed(2))
    .join(", ")
  text(ctx, p, s, `[${body}${values.length > n ? ", …" : ""}]`, x, y, {
    size: o.size ?? SIZE.small,
    color: p.bright,
    opacity: o.opacity,
  })
}

// A graph: points joined by their edges, quiet; a path through it (by index) drawn in the family's bright with its
// hops; the end the key mark. For HNSW layers, routes, relations.
export function graph(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  nodes: Pt[],
  edges: [number, number][],
  o: {
    path?: number[]
    progress?: number
    opacity?: number
    keyEnd?: boolean
  } = {}
) {
  const op = o.opacity ?? 1
  ctx.save()
  ctx.globalAlpha = op * 0.8
  ctx.strokeStyle = alpha(p.line, 0.8)
  ctx.lineWidth = 1
  ctx.beginPath()
  for (const [a, b] of edges) {
    ctx.moveTo(nodes[a]!.x, nodes[a]!.y)
    ctx.lineTo(nodes[b]!.x, nodes[b]!.y)
  }
  ctx.stroke()
  ctx.restore()
  const path = o.path ?? []
  const hops = Math.max(0, (path.length - 1) * clamp(o.progress ?? 1))
  ctx.save()
  ctx.globalAlpha = op
  ctx.strokeStyle = p.bright
  ctx.lineWidth = SIZE.emphasis
  ctx.lineCap = "round"
  setGlow(ctx, p, s, p.bright, 0.8)
  ctx.beginPath()
  for (let i = 0; i < Math.floor(hops); i++) {
    const a = nodes[path[i]!]!
    const b = nodes[path[i + 1]!]!
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
  }
  const frac = hops - Math.floor(hops)
  if (frac > 0 && Math.floor(hops) < path.length - 1) {
    const a = nodes[path[Math.floor(hops)]!]!
    const b = nodes[path[Math.floor(hops) + 1]!]!
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(a.x + (b.x - a.x) * frac, a.y + (b.y - a.y) * frac)
  }
  ctx.stroke()
  ctx.restore()
  return { reached: Math.floor(hops) >= path.length - 1 && path.length > 0 }
}

// The kit's parts, with what each is for, for the studio's catalog.
export const kitParts = [
  {
    id: "node-card",
    name: "Node card",
    for: "A service, a node, a step: kind, name, status and metrics",
  },
  {
    id: "table-card",
    name: "Table card",
    for: "A point's payload, a schema, a config: rows of key and value",
  },
  { id: "note", name: "Note", for: "An aside pinned to a diagram" },
  {
    id: "edge-label",
    name: "Edge label",
    for: "What a connector carries: a condition, a count",
  },
  {
    id: "callout",
    name: "Callout",
    for: "A label on a mark, with a leader line",
  },
  {
    id: "brace",
    name: "Brace",
    for: "A span: top k, one segment, the dimensions",
  },
  { id: "legend", name: "Legend", for: "What marks and lines mean" },
  { id: "lanes", name: "Lanes", for: "Stages or sides: ingest, index, search" },
  {
    id: "region",
    name: "Region",
    for: "A network, a region, a tenant: a tinted panel with a header",
  },
  { id: "axis", name: "Axis", for: "Time or a scale, with ticks" },
  { id: "span", name: "Span", for: "A step on a waterfall or timeline" },
  {
    id: "marker",
    name: "Marker",
    for: "A moment or a threshold across a chart",
  },
  {
    id: "bars",
    name: "Bars",
    for: "A comparison: Qdrant in the family, the rest neutral",
  },
  {
    id: "stack",
    name: "Stack",
    for: "Parts of a whole: memory by structure, time by stage",
  },
  { id: "sparkline", name: "Sparkline", for: "A metric over time, in a card" },
  { id: "meter", name: "Meter", for: "A share: a budget, recall, a fill rate" },
  { id: "heatmap", name: "Heatmap", for: "Similarity, MaxSim, a codebook" },
  { id: "cells", name: "Cells", for: "Pages, segments, a WAL, bits" },
  {
    id: "tokens",
    name: "Tokens",
    for: "Words and subwords: tokenizers, late interaction, BM25",
  },
  { id: "vector-text", name: "Vector, written", for: "An embedding's values" },
  { id: "graph", name: "Graph", for: "Nodes, edges and a path: HNSW, routes" },
  { id: "badge", name: "Step badge", for: "A numbered step" },
  { id: "status", name: "Status", for: "On, off, busy, done, failed" },
  {
    id: "glyph",
    name: "Glyphs",
    for: "Check, cross, plus, minus, alert, play, lock, clock",
  },
] as const
