"use client"

import * as React from "react"

import { ToggleGroup, ToggleGroupItem } from "@qdrant/design-system/components/ui/toggle-group"
import { DiagramFigure } from "@qdrant/diagrams/figure"
import { chip, connector, container, defaultStyle, nodeCard, text } from "@qdrant/diagrams/kit"
import { prefersStill } from "@qdrant/diagrams/lib"
import { DiagramFrame } from "../frame"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { Palette } from "../../scene"

// The composable hero (proposal, 2026-12-10, for the design lead): the Query API as a node graph the reader wires, over
// the results it returns. One shopper's query, "trail running shoes under $100"; each block the reader plugs in changes
// the results, and each result row names the blocks that found it, so the reader sees what every block buys. Until
// the reader touches it, an agent recomposes the query every 4 seconds (held still for reduced motion).
// True to the Query API docs (search/hybrid-queries, search/search-relevance, concepts/filtering; checked
// 2026-12-10): dense, sparse and multivector searches run as prefetches under the query's filter; two or more are
// merged with Reciprocal Rank Fusion (computed here, k = 60); a formula rescores what comes in. The catalog and each
// search's ranking are illustrative.

type Block = "dense" | "sparse" | "multi" | "filter" | "formula"
type Retriever = "dense" | "sparse" | "multi"
const RETRIEVERS: Retriever[] = ["dense", "sparse", "multi"]
const LABELS: Record<Block, string> = { dense: "Dense", sparse: "Sparse", multi: "Multivector", filter: "Filter", formula: "Formula" }
const TAGS: Record<Retriever, string> = { dense: "MEANING", sparse: "EXACT WORDS", multi: "PHOTO" }
// The agent's steps before the reader takes over.
const PRESETS: Block[][] = [["dense"], ["dense", "sparse"], ["dense", "sparse", "filter"], ["dense", "sparse", "filter", "formula"], ["dense", "multi", "filter", "formula"]]

type Item = { name: string; price: number; inStock: boolean; recent: boolean }
const CATALOG: Record<string, Item> = {
  gtx: { name: "TRAIL RUNNER GTX", price: 140, inStock: true, recent: false },
  sneaker: { name: "TRAIL SNEAKER", price: 79, inStock: true, recent: false },
  running: { name: "TRAIL RUNNING SHOE", price: 89, inStock: true, recent: true },
  boot: { name: "HIKING BOOT", price: 99, inStock: false, recent: false },
  mountain: { name: "MOUNTAIN TRAIL SHOE", price: 92, inStock: true, recent: true },
  road: { name: "ROAD RUNNING SHOE", price: 95, inStock: true, recent: false },
}
// What each search returns, best first.
const LISTS: Record<Retriever, string[]> = {
  dense: ["gtx", "sneaker", "boot", "running", "mountain", "road"],
  sparse: ["running", "road", "gtx"],
  multi: ["mountain", "sneaker", "gtx", "running"],
}
const passes = (id: string) => CATALOG[id]!.inStock && CATALOG[id]!.price <= 100

type Row = { id: string; found: Retriever[] }
function results(on: Set<Block>): Row[] {
  const used = RETRIEVERS.filter((r) => on.has(r))
  const score = new Map<string, number>()
  const found = new Map<string, Retriever[]>()
  for (const r of used) {
    LISTS[r]
      .filter((id) => !on.has("filter") || passes(id))
      .forEach((id, rank) => {
        score.set(id, (score.get(id) ?? 0) + 1 / (60 + rank))
        found.set(id, [...(found.get(id) ?? []), r])
      })
  }
  // The formula: the fused score plus a boost for this year's releases.
  const final = (id: string) => score.get(id)! + (on.has("formula") && CATALOG[id]!.recent ? 0.02 : 0)
  return [...score.keys()]
    .sort((a, b) => final(b) - final(a))
    .slice(0, 4)
    .map((id) => ({ id, found: found.get(id)! }))
}

function describe(on: Set<Block>) {
  const top = results(on)
  const lines = [`Top result: ${CATALOG[top[0]!.id]!.name.toLowerCase()}, $${CATALOG[top[0]!.id]!.price}.`]
  if (on.has("dense")) lines.push("Dense search finds shoes by meaning, like the trail sneaker.")
  if (on.has("sparse")) lines.push("Sparse search lifts the exact words trail running shoe.")
  if (on.has("multi")) lines.push("Multivector search matches the product photos.")
  lines.push(on.has("filter") ? "The filter keeps shoes in stock at $100 or less." : "Turn on the filter to keep shoes in stock at $100 or less.")
  if (on.has("formula")) lines.push("The formula moves this year's releases up.")
  return lines.join(" ")
}

const s = defaultStyle
type Live = { on: Set<Block>; seen: Record<string, number> }
// ponytail: module-level, one hero per page; move into the component if a page ever shows two.
const live: Live = { on: new Set(), seen: {} }
type Base = { w: number; h: number; p: Palette; still: boolean }

const ROW = 34
const TOP = 284

function draw(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  const { on, seen } = live
  // Ease a value toward its target, for nodes plugging in and rows moving.
  const ease = (id: string, target: number) => {
    const now = seen[id] ?? target
    return (seen[id] = now + (target - now) * 0.12)
  }
  const used = RETRIEVERS.filter((b) => on.has(b))
  const fused = ease("fusion", used.length > 1 ? 1 : 0)
  const filter = ease("filter", on.has("filter") ? 1 : 0)
  const formulaOn = ease("formula", on.has("formula") ? 1 : 0)

  // The graph.
  container(ctx, p, s, { x: 8, y: 8, w: 536, h: 216 }, { title: "QDRANT QUERY API" })
  const q = nodeCard(ctx, p, s, { x: 20, y: 52, w: 124, h: 52 }, { kind: "QUERY", title: "TRAIL SHOES", ports: ["r", "b"] })
  const f = nodeCard(ctx, p, s, { x: 20, y: 152, w: 124, h: 52 }, { kind: "FILTER", title: "<= $100, IN STOCK", opacity: 0.3 + 0.7 * filter, lit: filter, ports: ["t"] })
  if (filter > 0.02) connector(ctx, p, s, f.t, q.b, { dashed: true, emphasis: "line", axis: "y", opacity: filter })
  const ends = RETRIEVERS.map((b, i) => {
    const o = ease(b, on.has(b) ? 1 : 0)
    const n = nodeCard(ctx, p, s, { x: 176, y: 40 + i * 62, w: 124, h: 52 }, { kind: "PREFETCH", title: b === "multi" ? "MULTIVECTOR" : b.toUpperCase(), opacity: 0.3 + 0.7 * o, lit: o, ports: ["l", "r"] })
    if (o > 0.02) connector(ctx, p, s, q.r, n.l, { emphasis: "path", opacity: o, t })
    return { n, o }
  })
  const fusion = nodeCard(ctx, p, s, { x: 332, y: 40, w: 92, h: 52 }, { kind: "FUSION", title: "RRF", opacity: 0.3 + 0.7 * fused, lit: fused, ports: ["l", "b"] })
  const formula = nodeCard(ctx, p, s, { x: 332, y: 140, w: 92, h: 52 }, { kind: "RESCORE", title: "FORMULA", opacity: 0.3 + 0.7 * formulaOn, lit: formulaOn, ports: ["t", "r"] })
  const out = { x: 470, y: 236 }
  ends.forEach(({ n, o }) => {
    if (o < 0.02) return
    const to = fused > 0.5 ? fusion.l : formulaOn > 0.5 ? formula.t : out
    connector(ctx, p, s, n.r, to, { emphasis: "line", opacity: o, t })
  })
  if (fused > 0.02) connector(ctx, p, s, fusion.b, formulaOn > 0.5 ? formula.t : out, { emphasis: "path", axis: "y", opacity: fused, t })
  if (formulaOn > 0.02) connector(ctx, p, s, formula.r, out, { emphasis: "path", opacity: formulaOn, t })

  // The results: each row names the blocks that found it; rows slide to their new rank as the mix changes.
  container(ctx, p, s, { x: 8, y: 236, w: 536, h: 176 }, { title: "RESULTS  TRAIL RUNNING SHOES UNDER $100" })
  const rows = results(on)
  for (const id of Object.keys(CATALOG)) {
    const rank = rows.findIndex((r) => r.id === id)
    const a = ease(`a-${id}`, rank >= 0 ? 1 : 0)
    if (a < 0.02) continue
    const y = TOP + ease(`y-${id}`, rank >= 0 ? rank : 4) * ROW
    const item = CATALOG[id]!
    const key = rank === 0
    text(ctx, p, s, String(rank + 1 || ""), 24, y, { color: key ? p.accent : p.label, opacity: a })
    text(ctx, p, s, item.name, 44, y, { color: p.star, opacity: a })
    let x = 232
    x += chip(ctx, p, s, [`$${item.price}`], x, y, { opacity: a, mark: key ? p.accent : undefined }) + 6
    for (const r of rows[rank]?.found ?? []) x += chip(ctx, p, s, [[TAGS[r], p.label]], x, y, { opacity: a }) + 6
    if (on.has("formula") && item.recent) x += chip(ctx, p, s, [["NEW", p.label]], x, y, { opacity: a }) + 6
    if (!item.inStock) chip(ctx, p, s, [["OUT OF STOCK", p.label]], x, y, { opacity: a })
  }
}

export function ComposableHero() {
  const [on, setOn] = React.useState<Block[]>(PRESETS[3]!)
  const [touched, setTouched] = React.useState(false)
  React.useEffect(() => {
    live.on = new Set(on)
  }, [on])

  React.useEffect(() => {
    if (touched || prefersStill()) return
    let i = 3
    const id = window.setInterval(() => setOn(PRESETS[(i = (i + 1) % PRESETS.length)]!), 4000)
    return () => window.clearInterval(id)
  }, [touched])

  const scene = React.useMemo<StyledDraw<Base>>(() => ({ setup: (w, h, p, still) => ({ w, h, p, still }), draw }), [])
  return (
    <DiagramFigure
      label="One shopper's query in the Qdrant Query API: plug retrieval blocks in and the results change"
      controls={
        <ToggleGroup
          multiple
          aria-label="Blocks in the query"
          variant="outline"
          size="sm"
          value={on}
          onValueChange={(next: unknown[]) => {
            const v = next as Block[]
            // A query needs at least one search to run.
            if (!v.some((b) => (RETRIEVERS as Block[]).includes(b))) return
            setTouched(true)
            setOn(v)
          }}
        >
          {(Object.keys(LABELS) as Block[]).map((b) => (
            <ToggleGroupItem key={b} value={b} className="font-mono text-xs uppercase">
              {LABELS[b]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
      status={describe(new Set(on))}
      statusLines={3}
    >
      <DiagramFrame aspect="552 / 420">
        <StyledCanvas style={s} tone="indigo" scene={scene} />
      </DiagramFrame>
    </DiagramFigure>
  )
}
