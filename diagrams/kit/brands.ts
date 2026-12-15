import type { Palette } from "../runtime"
import { brandData } from "./brand-data"

// Brandmarks in diagrams (design lead, 2026-12-01): when a diagram names a tool that works with Qdrant (Kubernetes,
// a cloud, a language, a framework, a model provider, a data or observability tool), its label leads with that tool's
// mark, small, in one color: the label's own color, so a diagram stays in the brand's palette. Qdrant's own parts lead
// with the Qdrant brandmark, in amaranth. The collection is curated in diagrams/brands.mjs (exact paths from Simple
// Icons and the repo's files, never redrawn): only tools developers use with Qdrant, never a competitor (another
// vector database or search engine, a cloud's own vector service). A tool that isn't in it keeps a plain label.

export type BrandData = {
  title: string
  group: string
  source: string
  // Labels that name it: a label that is one of these, or starts with one and a space, leads with its mark.
  aliases: string[]
  // The paths' coordinate box.
  box: [number, number]
  // Where the box starts, when the source file's artboard was trimmed to the mark.
  origin?: [number, number]
  paths: { d: string; rule?: "evenodd" }[]
}

export type BrandName = keyof typeof brandData
export const brands: Record<BrandName, BrandData> = brandData

const byAlias = Object.entries(brands)
  .flatMap(([key, b]) => b.aliases.map((a) => [a, key as BrandName] as const))
  .sort((a, b) => b[0].length - a[0].length)

// The brand a label names, if any: "KUBERNETES OPERATOR" is Kubernetes, "QDRANT CLOUD" is Qdrant, "LAMBDA" is AWS.
export function brandFor(label?: string): BrandName | undefined {
  if (!label) return undefined
  const l = label.trim().toUpperCase()
  for (const [alias, key] of byAlias)
    if (l === alias || l.startsWith(`${alias} `)) return key
  return undefined
}

// Draws a brandmark centered on (x, y), `size` px tall (14 by default), in one color: the label color given, or
// Qdrant's in its brand color (p.brand, amaranth, also where the page draws Qdrant's parts in indigo). Returns its width, for the text that follows.
export function brandmark(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  name: BrandName,
  x: number,
  y: number,
  o: { size?: number; color?: string; opacity?: number } = {}
) {
  const b = brands[name]
  const size = o.size ?? 14
  const k = size / Math.max(b.box[0], b.box[1])
  const w = b.box[0] * k
  const h = b.box[1] * k
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.translate(x - w / 2, y - h / 2)
  ctx.scale(k, k)
  if (b.origin) ctx.translate(-b.origin[0], -b.origin[1])
  ctx.fillStyle = name === "qdrant" ? p.brand : (o.color ?? p.star)
  for (const path of b.paths)
    ctx.fill(new Path2D(path.d), path.rule ?? "nonzero")
  ctx.restore()
  return w
}

// How wide a brandmark is at a size, for laying out the label after it.
export function brandWidth(name: BrandName, size = 14) {
  const b = brands[name]
  return (b.box[0] * size) / Math.max(b.box[0], b.box[1])
}
