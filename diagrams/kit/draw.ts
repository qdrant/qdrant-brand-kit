import { alpha, rgb, type Palette } from "../runtime"
import { TAU, hexCorners, poly, type Box, type Pt } from "../lib"
import { clamp, rng } from "../rand"
import { brandFor, brandmark, brandWidth, type BrandName } from "./brands"
import type { DiagramStyle } from "./styles"
import { DASH, RADIUS, SIZE } from "./tokens"

// The diagram kit's marks, drawn in a style (styles.ts) with the scene's palette (visuals/scene.tsx). Colors by role:
// the family (p.glow, p.bright, p.haze, p.violet, ramp), set by data-diagram-tone; neutrals (p.star, p.label, p.line,
// p.dim, p.grid) for the quiet parts; p.accent, amaranth, only for the one key mark.
// Color carries information (design lead, 2026-12-11): an object can take a color (`tint`, a series color, for a
// group or a category), and a line takes the color of the object its data comes from, so the reader sees where it
// comes from and where it goes. A line is neutral when its object is neutral or when nothing flows along it (a plain
// connection: emphasis "quiet"). Chips are neutral unless they're lit or take a color.

type Ctx = CanvasRenderingContext2D

// Whether the palette is the dark one, read from the text color (a diagram's background is see-through, so lib's
// isDark, which reads the background, can't tell inside a DiagramFrame).
export function isDark(p: Palette) {
  const [r, g, b] = rgb(p.star)
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 128
}

const glowOf = (p: Palette, s: DiagramStyle, k = 1) =>
  s.glow * k * (isDark(p) ? 12 : 4)

export function setGlow(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  color: string,
  k = 1
) {
  const blur = glowOf(p, s, k)
  if (blur <= 0) return
  ctx.shadowBlur = blur
  ctx.shadowColor = color
}

function track(ctx: Ctx, s: DiagramStyle, size = SIZE.label) {
  const c = ctx as Ctx & { letterSpacing?: string }
  if ("letterSpacing" in c)
    c.letterSpacing = `${(s.tracking * size) / SIZE.label}px`
}

// The surface as a solid color, with no transparency: what every label sits on, so nothing behind it (a line, a point,
// the field) ever shows through its text (design lead, 2026-12-01). A tint goes on top of it, never instead of it.
export function solid(p: Palette) {
  const base = p.surface && p.surface !== "transparent" ? p.surface : p.bg
  const [r, g, b] = rgb(base === "transparent" ? "#000" : base)
  return `rgb(${r} ${g} ${b})`
}

// Whether a label names Qdrant itself (the product, the database): "QDRANT", "Qdrant Cloud", "QDRANT NODE". Whatever
// stands for Qdrant in a diagram takes amaranth, the brand's color (design lead, 2026-12-01). Parts color it by its
// label; a part with no label takes `qdrant: true`.
export const isQdrant = (label?: string) =>
  !!label && /^qdrant\b/i.test(label.trim())

// ---- Series ------------------------------------------------------------------------------------------------------

// The categorical color for group i (tenants, clusters, documents, actors), indigo always first: indigo, teal, blue,
// orange, purple (design lead, 2026-12-11; the charts' order, teal first and green fifth, before). Never amaranth: the key mark keeps it. Replaces the figures' hard-coded palettes.
// A group or a category takes one: its objects, its chips and the lines that leave it (design lead, 2026-12-11).
export const series = (p: Palette, i: number) =>
  p[`series-${(((i % 5) + 5) % 5) + 1}` as "series-1"]

// The size of a brandmark before a label.
const BRAND = 12

export const font = (p: Palette, size = SIZE.label) => `500 ${size}px ${p.mono}`

// ---- Text --------------------------------------------------------------------------------------------------------

// A mono label, uppercase in the source, 12px (10px within a dense field), in the style's tracking.
export function text(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  value: string,
  x: number,
  y: number,
  o: {
    size?: number
    color?: string
    align?: CanvasTextAlign
    opacity?: number
    // A 4px ring of the surface color behind the letters, so a label stays readable over lines and points.
    halo?: boolean
  } = {}
) {
  ctx.save()
  ctx.font = font(p, o.size)
  track(ctx, s, o.size)
  ctx.textBaseline = "middle"
  ctx.textAlign = o.align ?? "left"
  ctx.globalAlpha = o.opacity ?? 1
  if (o.halo) {
    ctx.strokeStyle = p.surface
    ctx.lineWidth = 4
    ctx.lineJoin = "round"
    ctx.strokeText(value, x, y)
  }
  ctx.fillStyle = o.color ?? p.label
  ctx.fillText(value, x, y)
  ctx.restore()
}

export function measure(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  value: string,
  size = SIZE.label
) {
  ctx.save()
  ctx.font = font(p, size)
  track(ctx, s, size)
  const w = ctx.measureText(value).width
  ctx.restore()
  return w
}

// A readout chip in the style: parts in their own colors (a plain string is p.star), an optional square mark before
// them. Returns its width.
export function chip(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  parts: (string | [string, string])[],
  x: number,
  y: number,
  o: {
    mark?: string
    align?: "left" | "right" | "center"
    opacity?: number
    // The brandmark before the text: by default the one its first part names (brands.ts), or none with false.
    brand?: BrandName | false
    // The color of what the chip belongs to (a series color for a group, a stage), or lit, the family's light;
    // otherwise the chip is neutral (design lead, 2026-12-11).
    tint?: string
    lit?: boolean
  } = {}
) {
  // The chip's color: its tint, the family's when lit, else none (a neutral chip).
  const tone = o.tint ?? (o.lit ? p.glow : undefined)
  ctx.save()
  ctx.font = font(p)
  track(ctx, s)
  const gap = ctx.measureText("  ").width
  const texts = parts.map((part): [string, string] =>
    typeof part === "string" ? [part, p.star] : part
  )
  const widths = texts.map(([t]) => ctx.measureText(t).width)
  // A chip that names a tool leads with its brandmark (Qdrant's in amaranth); one that names Qdrant otherwise
  // carries its amaranth mark.
  const brand =
    o.brand === false ? undefined : (o.brand ?? brandFor(texts[0]?.[0]))
  if (!brand && !o.mark && isQdrant(texts[0]?.[0])) o = { ...o, mark: p.accent }
  const markW = brand
    ? brandWidth(brand, BRAND) + 6
    : o.mark
      ? SIZE.chipMark + 8
      : 0
  const pad =
    s.chip === "ink" || s.chip === "underline"
      ? 0
      : s.chip === "bracket"
        ? 12
        : SIZE.chipPad
  const inner =
    widths.reduce((a, w) => a + w, 0) + gap * (parts.length - 1) + markW
  const w = Math.ceil(inner) + pad * 2 + (s.chip === "tab" ? 4 : 0)
  const h = SIZE.chip
  const left = Math.round(
    o.align === "right" ? x - w : o.align === "center" ? x - w / 2 : x
  )
  const top = Math.round(y - h / 2)
  ctx.globalAlpha = o.opacity ?? 1

  // Every chip is solid: the surface first, then its tint, so its text is always fully legible.
  const base = solid(p)
  ctx.beginPath()
  switch (s.chip) {
    case "hairline":
      ctx.roundRect(left + 0.5, top + 0.5, w, h, RADIUS.chip)
      ctx.fillStyle = base
      ctx.fill()
      ctx.strokeStyle = p.line
      ctx.stroke()
      break
    case "filled":
      ctx.roundRect(left, top, w, h, RADIUS.chip)
      ctx.fillStyle = base
      ctx.fill()
      ctx.fillStyle = o.tint
        ? alpha(o.tint, isDark(p) ? 0.22 : 0.16)
        : o.lit
          ? alpha(p.violet, isDark(p) ? 0.55 : 0.7)
          : alpha(p.line, isDark(p) ? 0.55 : 0.45)
      ctx.fill()
      break
    case "pill":
      ctx.roundRect(left + 0.5, top + 0.5, w, h, h / 2)
      ctx.fillStyle = base
      ctx.fill()
      ctx.fillStyle = tone
        ? alpha(tone, isDark(p) ? 0.18 : 0.12)
        : alpha(p.line, isDark(p) ? 0.35 : 0.3)
      ctx.fill()
      ctx.strokeStyle = tone ? alpha(tone, 0.5) : p.line
      ctx.stroke()
      break
    case "tab":
      ctx.rect(left + 0.5, top + 0.5, w, h)
      ctx.fillStyle = base
      ctx.fill()
      ctx.strokeStyle = p.line
      ctx.stroke()
      ctx.fillStyle = tone ?? p.dim
      ctx.fillRect(left, top, 2, h + 1)
      break
    case "bracket": {
      ctx.rect(left, top, w, h)
      ctx.fillStyle = base
      ctx.fill()
      ctx.beginPath()
      const b = 4
      ctx.moveTo(left + b + 0.5, top + 0.5)
      ctx.lineTo(left + 0.5, top + 0.5)
      ctx.lineTo(left + 0.5, top + h - 0.5)
      ctx.lineTo(left + b + 0.5, top + h - 0.5)
      ctx.moveTo(left + w - b - 0.5, top + 0.5)
      ctx.lineTo(left + w - 0.5, top + 0.5)
      ctx.lineTo(left + w - 0.5, top + h - 0.5)
      ctx.lineTo(left + w - b - 0.5, top + h - 0.5)
      ctx.strokeStyle = tone ?? p.dim
      ctx.stroke()
      break
    }
    // The boxless chips still knock out what's behind their text, in the surface color.
    case "underline":
      ctx.fillStyle = base
      ctx.fillRect(left - 4, top + 2, w + 8, h - 4)
      ctx.beginPath()
      ctx.moveTo(left, top + h - 4.5)
      ctx.lineTo(left + w, top + h - 4.5)
      ctx.strokeStyle = tone ? alpha(tone, 0.8) : p.dim
      ctx.stroke()
      break
    case "ink":
      ctx.fillStyle = base
      ctx.fillRect(left - 4, top + 3, w + 8, h - 6)
      break
  }

  let cursor = left + pad + (s.chip === "tab" ? 4 : 0)
  if (brand) {
    brandmark(
      ctx,
      p,
      brand,
      cursor + brandWidth(brand, BRAND) / 2,
      Math.round(y),
      {
        size: BRAND,
        color: texts[0]?.[1],
        opacity: o.opacity,
      }
    )
    cursor += markW
  } else if (o.mark) {
    ctx.fillStyle = o.mark
    ctx.fillRect(cursor, Math.round(y) - 2, SIZE.chipMark, SIZE.chipMark)
    cursor += markW
  }
  ctx.textBaseline = "middle"
  texts.forEach(([t, color], i) => {
    ctx.fillStyle = color
    ctx.fillText(t, cursor, Math.round(y) + 1)
    cursor += widths[i]! + gap
  })
  ctx.restore()
  return w
}

// ---- Containers --------------------------------------------------------------------------------------------------

const ditherCache = new WeakMap<Ctx, Map<string, CanvasPattern | null>>()
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// An ordered dither of a color at a density (0 to 1), in 2px cells.
function dither(ctx: Ctx, color: string, density: number) {
  let byCtx = ditherCache.get(ctx)
  if (!byCtx) ditherCache.set(ctx, (byCtx = new Map()))
  const key = `${color}|${density}`
  if (!byCtx.has(key)) {
    const tile = document.createElement("canvas")
    tile.width = tile.height = 8
    const t = tile.getContext("2d")
    if (t) {
      t.fillStyle = color
      BAYER.forEach((v, i) => {
        if (v / 16 < density)
          t.fillRect((i % 4) * 2, Math.floor(i / 4) * 2, 2, 2)
      })
    }
    byCtx.set(key, ctx.createPattern(tile, "repeat"))
  }
  return byCtx.get(key) ?? null
}

function chamfered(b: Box, c: number): Pt[] {
  return [
    { x: b.x + c, y: b.y },
    { x: b.x + b.w - c, y: b.y },
    { x: b.x + b.w, y: b.y + c },
    { x: b.x + b.w, y: b.y + b.h - c },
    { x: b.x + b.w - c, y: b.y + b.h },
    { x: b.x + c, y: b.y + b.h },
    { x: b.x, y: b.y + b.h - c },
    { x: b.x, y: b.y + c },
  ]
}

function brackets(ctx: Ctx, b: Box, color: string, l = 10, width = 1.5) {
  const x0 = Math.round(b.x) + 0.5
  const y0 = Math.round(b.y) + 0.5
  const x1 = Math.round(b.x + b.w) - 0.5
  const y1 = Math.round(b.y + b.h) - 0.5
  const k = Math.min(l, b.w / 3, b.h / 3)
  ctx.beginPath()
  ctx.moveTo(x0, y0 + k)
  ctx.lineTo(x0, y0)
  ctx.lineTo(x0 + k, y0)
  ctx.moveTo(x1 - k, y0)
  ctx.lineTo(x1, y0)
  ctx.lineTo(x1, y0 + k)
  ctx.moveTo(x1, y1 - k)
  ctx.lineTo(x1, y1)
  ctx.lineTo(x1 - k, y1)
  ctx.moveTo(x0 + k, y1)
  ctx.lineTo(x0, y1)
  ctx.lineTo(x0, y1 - k)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

// A container in the style's material: a collection, a node, a step. Its name, if any, at the top left (outside, above,
// for materials with no fill). lit: 0 to 1, the family's light when it's the active one.
export function container(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  o: {
    title?: string
    lit?: number
    opacity?: number
    qdrant?: boolean
    // The brandmark before the title: by default the one the title names, or Qdrant's for Qdrant's parts.
    brand?: BrandName | false
    // The container's color, when it stands for a group or a category (a series color): its outline, and the color
    // of the lines that leave it (design lead, 2026-12-11).
    tint?: string
  } = {}
) {
  const dark = isDark(p)
  const lit = o.lit ?? 0
  const qdrant = o.qdrant ?? isQdrant(o.title)
  const r = Math.min(s.radius, b.h / 2, b.w / 2)
  const x = Math.round(b.x) + 0.5
  const y = Math.round(b.y) + 0.5
  const w = Math.round(b.w) - 1
  const h = Math.round(b.h) - 1
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  const shape = () => {
    ctx.beginPath()
    if (s.material === "chamfer")
      poly(ctx, chamfered({ x, y, w, h }, Math.min(9, h / 4)))
    else ctx.roundRect(x, y, w, h, r)
  }
  const litStroke = (base: string) =>
    lit > 0 ? alpha(p.bright, 0.5 + 0.5 * lit) : base

  switch (s.material) {
    case "hairline":
      shape()
      ctx.fillStyle = solid(p)
      ctx.fill()
      ctx.strokeStyle = litStroke(p.line)
      ctx.lineWidth = 1
      ctx.stroke()
      break
    case "blueprint":
      shape()
      ctx.fillStyle = alpha(p.haze, dark ? 0.45 : 0.6)
      ctx.fill()
      ctx.strokeStyle = litStroke(alpha(p.glow, 0.75))
      ctx.stroke()
      // Center marks on each side, like a drawing's.
      ctx.beginPath()
      for (const [mx, my, dx, dy] of [
        [x + w / 2, y, 0, 1],
        [x + w / 2, y + h, 0, -1],
        [x, y + h / 2, 1, 0],
        [x + w, y + h / 2, -1, 0],
      ] as const) {
        ctx.moveTo(mx, my)
        ctx.lineTo(mx + dx * 4, my + dy * 4)
      }
      ctx.strokeStyle = alpha(p.glow, 0.6)
      ctx.stroke()
      break
    case "brackets":
      shape()
      ctx.fillStyle = alpha(p.haze, dark ? 0.35 : 0.5)
      ctx.fill()
      ctx.strokeStyle = alpha(p.line, 0.35)
      ctx.lineWidth = 1
      ctx.stroke()
      setGlow(ctx, p, s, p.glow, 0.6)
      brackets(ctx, { x, y, w, h }, lit > 0 ? p.bright : alpha(p.glow, 0.9))
      break
    case "plate": {
      ctx.save()
      ctx.shadowColor = `rgb(0 0 0 / ${dark ? 0.5 : 0.1})`
      ctx.shadowBlur = dark ? 18 : 10
      ctx.shadowOffsetY = dark ? 6 : 3
      shape()
      ctx.fillStyle = p.surface
      ctx.fill()
      ctx.restore()
      const g = ctx.createLinearGradient(0, y, 0, y + Math.min(h, 60))
      g.addColorStop(0, alpha(p.star, dark ? 0.07 : 0.025))
      g.addColorStop(1, alpha(p.star, 0))
      shape()
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = litStroke(p.line)
      ctx.lineWidth = 1
      ctx.stroke()
      break
    }
    case "glass": {
      ctx.save()
      setGlow(ctx, p, s, alpha(p.glow, 0.45), 1.6)
      shape()
      ctx.fillStyle = alpha(p.violet, dark ? 0.3 : 0.5)
      ctx.fill()
      ctx.restore()
      const g = ctx.createLinearGradient(0, y, 0, y + h)
      g.addColorStop(0, alpha(p.star, dark ? 0.08 : 0.4))
      g.addColorStop(1, alpha(p.star, 0))
      shape()
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = litStroke(alpha(p.glow, dark ? 0.45 : 0.55))
      ctx.lineWidth = 1
      ctx.stroke()
      break
    }
    case "chamfer":
      shape()
      ctx.fillStyle = alpha(p.haze, dark ? 0.6 : 0.7)
      ctx.fill()
      setGlow(ctx, p, s, p.glow, 0.5)
      ctx.strokeStyle = litStroke(alpha(p.glow, 0.65))
      ctx.lineWidth = 1
      ctx.stroke()
      break
    case "slab": {
      const d = 6
      ctx.beginPath()
      ctx.moveTo(x, y + h - r)
      ctx.lineTo(x, y + h + d - r)
      ctx.quadraticCurveTo(x, y + h + d, x + r, y + h + d)
      ctx.lineTo(x + w - r, y + h + d)
      ctx.quadraticCurveTo(x + w, y + h + d, x + w, y + h + d - r)
      ctx.lineTo(x + w, y + h - r)
      ctx.closePath()
      ctx.fillStyle = alpha(p.violet, dark ? 0.9 : 0.8)
      ctx.fill()
      ctx.strokeStyle = p.line
      ctx.lineWidth = 1
      ctx.stroke()
      shape()
      ctx.fillStyle = p.surface
      ctx.fill()
      ctx.strokeStyle = litStroke(p.line)
      ctx.stroke()
      break
    }
    case "dither": {
      shape()
      ctx.fillStyle = alpha(p.surface, 0.95)
      ctx.fill()
      const pattern = dither(
        ctx,
        alpha(p.glow, dark ? 0.28 : 0.35),
        0.25 + 0.25 * lit
      )
      if (pattern) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(x, y, w, Math.min(h, 16))
        ctx.clip()
        ctx.fillStyle = pattern
        ctx.fillRect(x, y, w, h)
        ctx.restore()
      }
      shape()
      ctx.strokeStyle = litStroke(alpha(p.glow, 0.6))
      ctx.lineWidth = 1
      ctx.stroke()
      break
    }
    case "ink":
      shape()
      ctx.fillStyle = p.bg === "transparent" ? alpha(p.surface, 1) : p.bg
      ctx.fill()
      ctx.strokeStyle = lit > 0 ? p.bright : alpha(p.star, 0.7)
      ctx.lineWidth = 1
      ctx.stroke()
      break
    case "tint":
      shape()
      ctx.fillStyle = alpha(p.haze, dark ? 0.85 : 1)
      ctx.fill()
      if (lit > 0) {
        ctx.strokeStyle = alpha(p.bright, 0.5 + 0.5 * lit)
        ctx.stroke()
      }
      break
    case "orbit":
      shape()
      ctx.setLineDash(DASH.link)
      ctx.strokeStyle = lit > 0 ? p.bright : alpha(p.glow, 0.55)
      ctx.lineWidth = 1
      ctx.stroke()
      break
  }
  // A tinted container's outline, in its color, over the material's.
  if (o.tint && !qdrant) {
    shape()
    ctx.setLineDash([])
    ctx.shadowBlur = 0
    ctx.strokeStyle = alpha(o.tint, lit > 0 ? 1 : 0.75)
    ctx.lineWidth = 1
    ctx.stroke()
  }
  // Qdrant's own outline, in amaranth, over the material's.
  if (qdrant) {
    shape()
    ctx.setLineDash([])
    ctx.shadowBlur = 0
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 1.25
    ctx.stroke()
  }
  ctx.restore()

  if (o.title) {
    const outside = s.material === "ink" || s.material === "orbit"
    const inset = s.material === "tint" && r > 12 ? r * 0.6 : 10
    const tx = x + (outside ? 0 : inset)
    const ty = outside ? y - 10 : y + 14
    const brand =
      o.brand === false
        ? undefined
        : (o.brand ?? brandFor(o.title) ?? (qdrant ? "qdrant" : undefined))
    const lead = brand ? brandWidth(brand, BRAND) + 6 : 0
    if (brand)
      brandmark(
        ctx,
        p,
        brand,
        tx + brandWidth(brand, BRAND) / 2,
        Math.round(ty),
        {
          size: BRAND,
          color: outside ? p.label : p.star,
          opacity: o.opacity,
        }
      )
    text(ctx, p, s, o.title, tx + lead, ty, {
      color: outside ? p.label : p.star,
      opacity: o.opacity,
    })
  }
}

// A zone or region: a dashed boundary (radius 10), its name inside at the top left.
export function zone(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  title?: string,
  opacity = 1
) {
  ctx.save()
  ctx.globalAlpha = opacity
  const x = Math.round(b.x) + 0.5
  const y = Math.round(b.y) + 0.5
  if (s.material === "brackets") {
    brackets(ctx, { x, y, w: b.w, h: b.h }, alpha(p.dim, 0.9), 14, 1)
  } else {
    ctx.beginPath()
    ctx.roundRect(
      x,
      y,
      Math.round(b.w) - 1,
      Math.round(b.h) - 1,
      s.radius === 0 ? 0 : (s.zoneRadius ?? RADIUS.zone)
    )
    ctx.setLineDash(s.field === "blueprint" ? [8, 3, 2, 3] : DASH.boundary)
    ctx.strokeStyle = s.field === "blueprint" ? alpha(p.glow, 0.55) : p.dim
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.restore()
  if (title) text(ctx, p, s, title, x + 12, y + 14, { opacity })
}

// A port on a container's edge, where a connector leaves or arrives: in the color of its container (tint), else the
// family's.
export function port(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  lit = 0,
  tint?: string
) {
  if (s.port === "none") return
  ctx.save()
  const fill = lit > 0 ? (tint ?? p.bright) : p.surface
  const stroke = lit > 0 ? (tint ?? p.bright) : alpha(tint ?? p.glow, 0.85)
  ctx.lineWidth = 1
  ctx.beginPath()
  switch (s.port) {
    case "dot":
      ctx.arc(x, y, 3, 0, TAU)
      break
    case "ring":
      ctx.arc(x, y, 3.5, 0, TAU)
      break
    case "square":
      ctx.rect(Math.round(x) - 2.5, Math.round(y) - 2.5, 5, 5)
      break
    case "hex":
      poly(ctx, hexCorners(x, y, 4))
      break
  }
  ctx.fillStyle = s.port === "ring" ? p.surface : fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.stroke()
  ctx.restore()
}

// ---- Marks -------------------------------------------------------------------------------------------------------

export type PointState = "quiet" | "match" | "key"

// A point in the style's shape: quiet in a neutral, matched in the family's bright, the key one in amaranth.
export function point(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  state: PointState = "quiet",
  o: { opacity?: number; size?: number } = {}
) {
  const r = (state === "quiet" ? SIZE.point : SIZE.match) * (o.size ?? 1)
  const color =
    state === "key" ? p.accent : state === "match" ? p.bright : p.star
  ctx.save()
  ctx.globalAlpha = (o.opacity ?? 1) * (state === "quiet" ? 0.7 : 1)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  if (state !== "quiet") setGlow(ctx, p, s, color, 0.7)
  ctx.beginPath()
  switch (s.point) {
    case "dot":
      ctx.arc(x, y, r, 0, TAU)
      ctx.fill()
      break
    case "hex":
      poly(ctx, hexCorners(x, y, r * 1.35))
      ctx.fill()
      break
    case "square":
      ctx.rect(x - r, y - r, r * 2, r * 2)
      ctx.fill()
      break
    case "diamond":
      poly(ctx, [
        { x, y: y - r * 1.4 },
        { x: x + r * 1.4, y },
        { x, y: y + r * 1.4 },
        { x: x - r * 1.4, y },
      ])
      ctx.fill()
      break
    case "star": {
      ctx.arc(x, y, r * 0.8, 0, TAU)
      ctx.fill()
      const l = r * (state === "quiet" ? 2 : 3)
      ctx.globalAlpha *= 0.6
      ctx.lineWidth = 0.75
      ctx.beginPath()
      ctx.moveTo(x - l, y)
      ctx.lineTo(x + l, y)
      ctx.moveTo(x, y - l)
      ctx.lineTo(x, y + l)
      ctx.stroke()
      break
    }
    case "cross": {
      const l = r * 1.6
      ctx.lineWidth = state === "quiet" ? 1 : 1.25
      ctx.moveTo(x - l, y)
      ctx.lineTo(x + l, y)
      ctx.moveTo(x, y - l)
      ctx.lineTo(x, y + l)
      ctx.stroke()
      break
    }
  }
  ctx.restore()
}

// The query: a crosshair (or a turning reticle) in the family's bright, never amaranth (proposal, part 5).
export function query(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  t = 0,
  opacity = 1
) {
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.strokeStyle = p.bright
  ctx.lineWidth = 1.5
  setGlow(ctx, p, s, p.bright, 0.8)
  ctx.beginPath()
  if (s.query === "reticle") {
    const a = t * 0.6
    for (let k = 0; k < 4; k++) {
      const start = a + (k * TAU) / 4 + 0.25
      ctx.moveTo(x + Math.cos(start) * 9, y + Math.sin(start) * 9)
      ctx.arc(x, y, 9, start, start + TAU / 4 - 0.5)
    }
    ctx.moveTo(x + 2, y)
    ctx.arc(x, y, 2, 0, TAU)
  } else {
    ctx.arc(x, y, 4, 0, TAU)
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      ctx.moveTo(x + dx * 7, y + dy * 7)
      ctx.lineTo(x + dx * 12, y + dy * 12)
    }
  }
  ctx.stroke()
  ctx.restore()
}

// A ring around a result: the family's bright, or amaranth for the key one. Hexagonal in hexagon styles.
export function ring(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  key = false,
  opacity = 1
) {
  const color = key ? p.accent : p.bright
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.strokeStyle = color
  ctx.lineWidth = SIZE.emphasis
  setGlow(ctx, p, s, color, 0.8)
  ctx.beginPath()
  if (s.point === "hex") poly(ctx, hexCorners(x, y, SIZE.ring + 1))
  else if (s.point === "square" || s.point === "diamond" || s.point === "cross")
    ctx.rect(x - SIZE.ring, y - SIZE.ring, SIZE.ring * 2, SIZE.ring * 2)
  else ctx.arc(x, y, SIZE.ring, 0, TAU)
  ctx.stroke()
  ctx.restore()
}

// A shard: an 18px square (a hexagon in hexagon styles), filled in the family while it's lit.
export function shard(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  o: { lit?: number; label?: string; opacity?: number } = {}
) {
  const lit = o.lit ?? 0
  const n = SIZE.shard
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.beginPath()
  if (s.point === "hex") poly(ctx, hexCorners(x + n / 2, y + n / 2, n / 2 + 1))
  else
    ctx.roundRect(
      Math.round(x) + 0.5,
      Math.round(y) + 0.5,
      n - 1,
      n - 1,
      Math.min(3, s.radius)
    )
  ctx.fillStyle = alpha(p.glow, 0.16 + 0.7 * lit)
  ctx.fill()
  if (lit > 0) setGlow(ctx, p, s, p.glow, lit)
  ctx.strokeStyle = alpha(p.glow, 0.75 + 0.25 * lit)
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
  if (o.label)
    text(ctx, p, s, o.label, x + n / 2, y + n / 2 + 0.5, {
      size: SIZE.small,
      align: "center",
      color: lit > 0.5 ? (p.bg === "transparent" ? p.surface : p.bg) : p.star,
      opacity: o.opacity,
    })
}

// A vector: its dimensions as bars around a center line, in the family, drawn in up to progress (0 to 1).
export function vectorBars(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  values: number[],
  o: { height?: number; progress?: number; opacity?: number } = {}
) {
  const h = (o.height ?? 28) / 2
  const shown = Math.round(values.length * (o.progress ?? 1))
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = alpha(p.line, 0.8)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x, Math.round(y) + 0.5)
  ctx.lineTo(x + values.length * 5 - 2, Math.round(y) + 0.5)
  ctx.stroke()
  values.slice(0, shown).forEach((v, i) => {
    const bh = Math.max(1, Math.abs(v) * h)
    ctx.fillStyle = alpha(v >= 0 ? p.bright : p.glow, 0.45 + 0.55 * Math.abs(v))
    ctx.fillRect(x + i * 5, v >= 0 ? y - bh : y + 1, 3, bh)
  })
  ctx.restore()
}

// ---- Connectors --------------------------------------------------------------------------------------------------

// The path between two points in the style's route: straight, an S-curve (horizontal), or right angles with
// rounded corners. bend: where an elbow turns, 0 to 1 of the way across. axis: "y" for a connector that runs down
// (an S-curve or elbow that leaves and arrives vertically).
export function route(
  s: DiagramStyle,
  a: Pt,
  b: Pt,
  bend = 0.5,
  axis: "x" | "y" = "x"
): Pt[] {
  if (axis === "y") {
    const flip = (q: Pt) => ({ x: q.y, y: q.x })
    return route(s, flip(a), flip(b), bend).map(flip)
  }
  if (s.connector.route === "straight" || Math.abs(a.y - b.y) < 0.5)
    return [a, b]
  if (s.connector.route === "curve") {
    const out: Pt[] = []
    const mx = (b.x - a.x) * 0.5
    for (let i = 0; i <= 32; i++) {
      const k = i / 32
      const u = 1 - k
      out.push({
        x:
          u * u * u * a.x +
          3 * u * u * k * (a.x + mx) +
          3 * u * k * k * (b.x - mx) +
          k * k * k * b.x,
        y:
          u * u * u * a.y +
          3 * u * u * k * a.y +
          3 * u * k * k * b.y +
          k * k * k * b.y,
      })
    }
    return out
  }
  const mx = a.x + (b.x - a.x) * bend
  return rounded([a, { x: mx, y: a.y }, { x: mx, y: b.y }, b], 6)
}

// A polyline with its inner corners rounded at radius r, sampled.
function rounded(points: Pt[], r: number): Pt[] {
  const out: Pt[] = [points[0]!]
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1]!
    const at = points[i]!
    const next = points[i + 1]!
    const d1 = Math.hypot(at.x - prev.x, at.y - prev.y)
    const d2 = Math.hypot(next.x - at.x, next.y - at.y)
    const k = Math.min(r, d1 / 2, d2 / 2)
    const p1 = {
      x: at.x + ((prev.x - at.x) * k) / (d1 || 1),
      y: at.y + ((prev.y - at.y) * k) / (d1 || 1),
    }
    const p2 = {
      x: at.x + ((next.x - at.x) * k) / (d2 || 1),
      y: at.y + ((next.y - at.y) * k) / (d2 || 1),
    }
    for (let j = 0; j <= 6; j++) {
      const u = j / 6
      const v = 1 - u
      out.push({
        x: v * v * p1.x + 2 * v * u * at.x + u * u * p2.x,
        y: v * v * p1.y + 2 * v * u * at.y + u * u * p2.y,
      })
    }
  }
  out.push(points[points.length - 1]!)
  return out
}

const lengths = (pts: Pt[]) => {
  const out = [0]
  for (let i = 1; i < pts.length; i++)
    out.push(
      out[i - 1]! +
        Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y)
    )
  return out
}

// The point at a fraction k of a path's length, and its direction.
export function along(
  pts: Pt[],
  k: number
): { x: number; y: number; angle: number } {
  const ls = lengths(pts)
  const total = ls[ls.length - 1]!
  const target = clamp(k) * total
  let i = 1
  while (i < ls.length - 1 && ls[i]! < target) i++
  const a = pts[i - 1]!
  const b = pts[i]!
  const seg = ls[i]! - ls[i - 1]! || 1
  const u = (target - ls[i - 1]!) / seg
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  }
}

function partial(ctx: Ctx, pts: Pt[], from: number, to: number) {
  const ls = lengths(pts)
  const total = ls[ls.length - 1]!
  const s0 = clamp(from) * total
  const s1 = clamp(to) * total
  ctx.beginPath()
  let started = false
  for (let i = 1; i < pts.length; i++) {
    const l0 = ls[i - 1]!
    const l1 = ls[i]!
    if (l1 < s0 || l0 > s1) continue
    const a = pts[i - 1]!
    const b = pts[i]!
    const seg = l1 - l0 || 1
    const u0 = Math.max(0, (s0 - l0) / seg)
    const u1 = Math.min(1, (s1 - l0) / seg)
    const p0 = { x: a.x + (b.x - a.x) * u0, y: a.y + (b.y - a.y) * u0 }
    const p1 = { x: a.x + (b.x - a.x) * u1, y: a.y + (b.y - a.y) * u1 }
    if (!started) {
      ctx.moveTo(p0.x, p0.y)
      started = true
    }
    ctx.lineTo(p1.x, p1.y)
  }
}

function head(
  ctx: Ctx,
  s: DiagramStyle,
  x: number,
  y: number,
  angle: number,
  color: string
) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = Math.max(1, s.connector.width)
  const l = SIZE.head
  ctx.beginPath()
  switch (s.connector.head) {
    case "open":
      ctx.moveTo(x - l * Math.cos(angle - 0.45), y - l * Math.sin(angle - 0.45))
      ctx.lineTo(x, y)
      ctx.lineTo(x - l * Math.cos(angle + 0.45), y - l * Math.sin(angle + 0.45))
      ctx.stroke()
      break
    case "chevron": {
      for (const back of [0, 4]) {
        const cx = x - back * Math.cos(angle)
        const cy = y - back * Math.sin(angle)
        ctx.moveTo(
          cx - 4 * Math.cos(angle - 0.9),
          cy - 4 * Math.sin(angle - 0.9)
        )
        ctx.lineTo(cx, cy)
        ctx.lineTo(
          cx - 4 * Math.cos(angle + 0.9),
          cy - 4 * Math.sin(angle + 0.9)
        )
      }
      ctx.stroke()
      break
    }
    case "dot":
      ctx.arc(x, y, 2.5, 0, TAU)
      ctx.fill()
      break
    case "none":
      break
  }
  ctx.restore()
}

export type Emphasis = "quiet" | "line" | "path"

// A connector from a to b in the style, drawn in up to progress (0 to 1), with its end once it arrives. emphasis:
// a quiet guide (neutral), a line (the family, or neutral in neutral styles), or the one path that matters (bright,
// 1.5px). dashed: a check, a sync or a replica.
export function connector(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  a: Pt,
  b: Pt,
  o: {
    progress?: number
    emphasis?: Emphasis
    dashed?: boolean
    bend?: number
    axis?: "x" | "y"
    opacity?: number
    t?: number
    head?: boolean
    // The color of the object the data comes from (its tint), so the line says where it comes from (design lead,
    // 2026-12-11). Without one, the family's; neutral when emphasis is "quiet" (nothing flows along it).
    tint?: string
  } = {}
) {
  const pts = route(s, a, b, o.bend, o.axis)
  const k = o.progress ?? 1
  if (k <= 0) return pts
  const emphasis = o.emphasis ?? "line"
  const color =
    emphasis === "path"
      ? (o.tint ?? p.bright)
      : emphasis === "quiet" || s.connector.neutral
        ? alpha(p.dim, 0.9)
        : alpha(o.tint ?? p.glow, 0.7)
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.strokeStyle = color
  ctx.lineWidth =
    emphasis === "path"
      ? Math.max(SIZE.emphasis, s.connector.width)
      : s.connector.width
  ctx.lineCap = "round"
  const dash = o.dashed ? DASH.link : s.connector.dash
  if (dash) ctx.setLineDash(dash)
  if (emphasis !== "quiet")
    setGlow(ctx, p, s, color, emphasis === "path" ? 1 : 0.5)
  partial(ctx, pts, 0, k)
  ctx.stroke()
  ctx.restore()

  if (s.connector.junction && emphasis !== "quiet") {
    ctx.save()
    ctx.globalAlpha = o.opacity ?? 1
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(a.x, a.y, 2.2, 0, TAU)
    ctx.fill()
    ctx.restore()
  }
  if (k >= 1 && o.head !== false) {
    const end = along(pts, 0.999)
    ctx.save()
    ctx.globalAlpha = o.opacity ?? 1
    head(ctx, s, b.x, b.y, end.angle, color)
    ctx.restore()
  }
  if (k >= 1 && s.flow !== "none" && o.t !== undefined && emphasis !== "quiet")
    flow(ctx, p, s, pts, o.t, o.opacity ?? 1, o.tint)
  return pts
}

// What moves along a finished connector: a dot of light, marching dashes or a pulse, in the color of where the data
// comes from (the connector's tint), else the family's bright.
export function flow(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  pts: Pt[],
  t: number,
  opacity = 1,
  color = p.bright
) {
  const total = lengths(pts).at(-1) ?? 1
  const u = ((t * 60) / Math.max(80, total)) % 1
  ctx.save()
  ctx.globalAlpha = opacity
  switch (s.flow) {
    case "dots": {
      const at = along(pts, u)
      ctx.globalAlpha = opacity * Math.sin(u * Math.PI) ** 0.5
      ctx.fillStyle = color
      setGlow(ctx, p, s, color, 1)
      ctx.beginPath()
      ctx.arc(at.x, at.y, 2.2, 0, TAU)
      ctx.fill()
      break
    }
    case "dash":
      ctx.setLineDash([3, 9])
      ctx.lineDashOffset = -t * 24
      ctx.strokeStyle = alpha(color, 0.75)
      ctx.lineWidth = Math.max(1, s.connector.width)
      partial(ctx, pts, 0, 1)
      ctx.stroke()
      break
    case "pulse":
      ctx.strokeStyle = color
      ctx.lineWidth = s.connector.width + 1
      ctx.lineCap = "round"
      setGlow(ctx, p, s, color, 1.2)
      partial(ctx, pts, u - 0.12, u)
      ctx.stroke()
      break
    case "none":
      break
  }
  ctx.restore()
}

// ---- The frame ---------------------------------------------------------------------------------------------------

// The field behind the marks, over the whole frame.
export function field(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  w: number,
  h: number,
  t = 0
) {
  const dark = isDark(p)
  ctx.save()
  switch (s.field) {
    case "none":
      break
    case "dots":
      // 1px squares every 16px, never round dots (design lead, 2026-12-01).
      ctx.fillStyle = alpha(p.line, dark ? 0.55 : 0.7)
      for (let x = 8; x < w; x += 16)
        for (let y = 8; y < h; y += 16) ctx.fillRect(x, y, 1, 1)
      break
    case "grid":
      ctx.strokeStyle = alpha(p.grid, dark ? 0.9 : 1)
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0.5; x < w; x += 16) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      for (let y = 0.5; y < h; y += 16) {
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
      }
      ctx.stroke()
      break
    case "blueprint": {
      for (const [step, a] of [
        [12, dark ? 0.07 : 0.09],
        [48, dark ? 0.16 : 0.18],
      ] as const) {
        ctx.strokeStyle = alpha(p.glow, a)
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let x = 0.5; x < w; x += step) {
          ctx.moveTo(x, 0)
          ctx.lineTo(x, h)
        }
        for (let y = 0.5; y < h; y += step) {
          ctx.moveTo(0, y)
          ctx.lineTo(w, y)
        }
        ctx.stroke()
      }
      break
    }
    case "stars": {
      const rand = rng(97)
      const n = Math.round((w * h) / 1400)
      for (let i = 0; i < n; i++) {
        const x = rand() * w
        const y = rand() * h
        const size = rand() < 0.08 ? 1.3 : 0.6 + rand() * 0.5
        const tw = 0.55 + 0.45 * Math.sin(t * (0.4 + rand()) + i)
        ctx.globalAlpha = (0.15 + rand() * 0.45) * tw
        ctx.fillStyle = rand() < 0.2 ? p.bright : p.star
        ctx.beginPath()
        ctx.arc(x, y, size, 0, TAU)
        ctx.fill()
      }
      break
    }
    case "hex": {
      const r = 14
      const dx = Math.sqrt(3) * r
      const dy = 1.5 * r
      ctx.strokeStyle = alpha(p.grid, dark ? 1 : 1)
      ctx.lineWidth = 1
      for (let row = -1; row * dy < h + r; row++)
        for (let col = -1; col * dx < w + dx; col++) {
          const cx = col * dx + (row % 2 ? dx / 2 : 0)
          const cy = row * dy
          ctx.beginPath()
          poly(ctx, hexCorners(cx, cy, r))
          ctx.stroke()
        }
      break
    }
    case "polar": {
      const cx = w / 2
      const cy = h / 2
      ctx.strokeStyle = alpha(p.grid, 1)
      ctx.lineWidth = 1
      for (let r = 40; r < Math.hypot(w, h) / 2; r += 40) {
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, TAU)
        ctx.stroke()
      }
      ctx.beginPath()
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12
        ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40)
        ctx.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w)
      }
      ctx.stroke()
      break
    }
    case "scanlines":
      ctx.fillStyle = alpha(p.glow, dark ? 0.05 : 0.06)
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1)
      break
    case "iso": {
      ctx.strokeStyle = alpha(p.grid, 1)
      ctx.lineWidth = 1
      const step = 24
      const k = Math.tan(Math.PI / 6)
      ctx.beginPath()
      for (let c = -h; c < w + h; c += step / k / 2) {
        ctx.moveTo(c, 0)
        ctx.lineTo(c + h / k, h)
        ctx.moveTo(c, 0)
        ctx.lineTo(c - h / k, h)
      }
      ctx.stroke()
      break
    }
    case "haze": {
      const g = ctx.createRadialGradient(
        w * 0.7,
        h * 0.25,
        0,
        w * 0.7,
        h * 0.25,
        Math.max(w, h) * 0.8
      )
      g.addColorStop(0, alpha(p.violet, dark ? 0.55 : 0.6))
      g.addColorStop(1, alpha(p.violet, 0))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      break
    }
    case "dither": {
      for (const [from, density] of [
        [0.62, 0.0625],
        [0.78, 0.125],
        [0.9, 0.25],
      ] as const) {
        const pattern = dither(ctx, alpha(p.glow, dark ? 0.22 : 0.28), density)
        if (!pattern) continue
        ctx.fillStyle = pattern
        ctx.fillRect(0, Math.round(h * from), w, h)
      }
      break
    }
  }
  ctx.restore()
}

// The frame's decor: tick rulers, registration marks, a scan line, orbits, a caption (with a cursor).
export function decor(
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  w: number,
  h: number,
  t = 0,
  caption?: string
) {
  ctx.save()
  if (s.decor.includes("ticks")) {
    ctx.strokeStyle = alpha(p.line, 0.9)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = 8; x < w - 8; x += 8) {
      const l = x % 64 === 8 ? 6 : 3
      ctx.moveTo(x + 0.5, 0)
      ctx.lineTo(x + 0.5, l)
      ctx.moveTo(x + 0.5, h)
      ctx.lineTo(x + 0.5, h - l)
    }
    for (let y = 8; y < h - 8; y += 8) {
      const l = y % 64 === 8 ? 6 : 3
      ctx.moveTo(0, y + 0.5)
      ctx.lineTo(l, y + 0.5)
      ctx.moveTo(w, y + 0.5)
      ctx.lineTo(w - l, y + 0.5)
    }
    ctx.stroke()
  }
  if (s.decor.includes("registration")) {
    ctx.strokeStyle = alpha(p.glow, 0.6)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (const [x, y] of [
      [14, 14],
      [w - 14, 14],
      [14, h - 14],
      [w - 14, h - 14],
    ] as const) {
      ctx.moveTo(x - 5, y + 0.5)
      ctx.lineTo(x + 5, y + 0.5)
      ctx.moveTo(x + 0.5, y - 5)
      ctx.lineTo(x + 0.5, y + 5)
    }
    ctx.stroke()
  }
  if (s.decor.includes("scan")) {
    const y = ((t * 30) % (h + 60)) - 30
    const g = ctx.createLinearGradient(0, y - 30, 0, y)
    g.addColorStop(0, alpha(p.glow, 0))
    g.addColorStop(1, alpha(p.glow, isDark(p) ? 0.1 : 0.08))
    ctx.fillStyle = g
    ctx.fillRect(0, y - 30, w, 30)
    ctx.fillStyle = alpha(p.glow, 0.35)
    ctx.fillRect(0, Math.round(y), w, 1)
  }
  if (s.decor.includes("orbit")) {
    ctx.strokeStyle = alpha(p.glow, 0.25)
    ctx.lineWidth = 1
    ctx.setLineDash([1, 5])
    for (const k of [0.62, 0.9]) {
      ctx.beginPath()
      ctx.ellipse(w / 2, h / 2, (w / 2) * k, (h / 2) * k * 0.82, -0.12, 0, TAU)
      ctx.stroke()
    }
    ctx.setLineDash([])
  }
  ctx.restore()
  if (
    caption &&
    (s.decor.includes("caption") || s.decor.includes("registration"))
  ) {
    const x = s.decor.includes("registration") ? 26 : 12
    text(ctx, p, s, caption, x, h - 13, { size: SIZE.small })
    if (s.decor.includes("cursor") && Math.floor(t * 1.6) % 2 === 0) {
      const cw = measure(ctx, p, s, caption, SIZE.small)
      ctx.fillStyle = p.bright
      ctx.fillRect(x + cw + 4, h - 18, 6, 10)
    }
  }
}
