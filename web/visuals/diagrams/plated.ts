import { chip, container, defaultStyle, solid } from "@qdrant/diagrams/kit"
import { isDark } from "@qdrant/diagrams/kit/draw"
import { alpha, type Palette } from "../scene"

// The website's diagrams in the diagram system's default style, Plated (design lead, 2026-12-01): these diagrams predate
// the kit (diagrams/kit), so their boxes and chips are drawn by its parts through these helpers until each one moves
// onto it. Every label is solid; a chip or box that names Qdrant takes amaranth.

type Ctx = CanvasRenderingContext2D
type Box = { x: number; y: number; w: number; h: number }

// A plate: a container in the default style (a card lit from above with a soft shadow). stroke: a colored edge over
// it (a lit one, the key one).
export function plate(
  ctx: Ctx,
  p: Palette,
  b: Box,
  o: {
    opacity?: number
    stroke?: string
    title?: string
    qdrant?: boolean
  } = {}
) {
  if ((o.opacity ?? 1) <= 0) return
  container(ctx, p, defaultStyle, b, {
    opacity: o.opacity,
    title: o.title,
    qdrant: o.qdrant,
  })
  if (o.stroke && o.stroke !== p.line) {
    ctx.save()
    ctx.globalAlpha = o.opacity ?? 1
    ctx.beginPath()
    ctx.roundRect(
      Math.round(b.x) + 0.5,
      Math.round(b.y) + 0.5,
      Math.round(b.w) - 1,
      Math.round(b.h) - 1,
      defaultStyle.radius
    )
    ctx.strokeStyle = o.stroke
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  }
}

// A chip's ground in the default style: solid, then neutral on top, as the kit's chip, at the current opacity; in the
// color of what it belongs to (`tint`, a series color) or the family's when lit (design lead, 2026-12-11: chips are
// neutral unless lit or tinted; the family's faint tint until then). For rows and slabs that draw their own text.
export function chipGround(ctx: Ctx, p: Palette, b: Box, o: { tint?: string; lit?: boolean } = {}) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(
    Math.round(b.x),
    Math.round(b.y),
    Math.round(b.w),
    Math.round(b.h),
    4
  )
  ctx.fillStyle = solid(p)
  ctx.fill()
  const dark = isDark(p)
  ctx.fillStyle = o.tint
    ? alpha(o.tint, dark ? 0.22 : 0.16)
    : o.lit
      ? alpha(p.violet, dark ? 0.55 : 0.7)
      : alpha(p.line, dark ? 0.55 : 0.45)
  ctx.fill()
  ctx.restore()
}

// The readout chip, drawn by the kit in the default style (same arguments as diagrams/lib's readout).
export function readout(
  ctx: Ctx,
  p: Palette,
  parts: (string | [string, string])[],
  x: number,
  y: number,
  options: { opacity?: number; mark?: string; align?: "left" | "right" } = {}
) {
  return chip(ctx, p, defaultStyle, parts, x, y, options)
}
