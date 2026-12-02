import { chip, container, defaultStyle, solid } from "@qdrant/diagrams/kit"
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

// A chip's ground in the default style: solid, the family's faint tint on top, at the current opacity. For rows and
// slabs that draw their own text.
export function chipGround(ctx: Ctx, p: Palette, b: Box) {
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
  ctx.fillStyle = alpha(p.violet, 0.55)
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
