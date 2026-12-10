"use client"

import * as React from "react"

import { ToggleGroup, ToggleGroupItem } from "@qdrant/design-system/components/ui/toggle-group"
import { DiagramFigure } from "@qdrant/diagrams/figure"
import { connector, container, defaultStyle, nodeCard, resultRows, type Result } from "@qdrant/diagrams/kit"
import { prefersStill } from "@qdrant/diagrams/lib"
import { DiagramFrame } from "../frame"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { Palette } from "../../scene"

// The composable hero (proposal, 2026-12-10, for the design lead): the Query API as a node graph the reader wires.
// Each block is a node; toggling one plugs it into the query or takes it out, and the wires and results follow. Until
// the reader touches it, an agent recomposes the query every 4 seconds (held still for reduced motion). True to the
// Query API docs (search/hybrid-queries, search/search-relevance, concepts/filtering; checked 2026-12-10): dense,
// sparse and multivector searches run as prefetches under the query's filter; two or more prefetches are merged by
// fusion (RRF); a formula rescores what comes in. Ids and scores are illustrative.

type Block = "dense" | "sparse" | "multi" | "filter" | "formula"
const RETRIEVERS: Block[] = ["dense", "sparse", "multi"]
const LABELS: Record<Block, string> = { dense: "Dense", sparse: "Sparse", multi: "Multivector", filter: "Filter", formula: "Formula" }
// The agent's steps before the reader takes over.
const PRESETS: Block[][] = [["dense"], ["dense", "sparse"], ["dense", "sparse", "filter"], ["dense", "sparse", "filter", "formula"], ["multi", "filter", "formula"]]

const s = defaultStyle
type Live = { on: Set<Block>; seen: Record<string, number> }
// ponytail: module-level, one hero per page; move into the component if a page ever shows two.
const live: Live = { on: new Set(), seen: {} }
type Base = { w: number; h: number; p: Palette; still: boolean }

const IDS = ["doc-22", "doc-31", "doc-17", "doc-09", "doc-04", "doc-12"]
// Illustrative: each mix ranks the same documents differently.
function ranking(on: Set<Block>): Result[] {
  const key = [...on].reduce((a, b) => a + b.length * (b.charCodeAt(0) % 7), 0)
  return IDS.map((_, i) => IDS[(i + key) % IDS.length]!)
    .slice(0, 4)
    .map((id, i) => ({ id, score: 0.95 - i * 0.06 }))
}

function describe(on: Set<Block>) {
  const r = RETRIEVERS.filter((b) => on.has(b)).map((b) => LABELS[b].toLowerCase())
  const parts = [`${r.join(" and ")} search${r.length > 1 ? "es" : ""}`]
  if (on.has("filter")) parts.push("filtered on in_stock")
  if (r.length > 1) parts.push("fused with RRF")
  if (on.has("formula")) parts.push("rescored by a formula that decays by date")
  return `Qdrant runs ${parts.join(", ")}.`
}

function draw(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  {
    const { on, seen } = live
    // Ease each node toward plugged in (1) or out (0).
    const k = (id: string, target: boolean) => {
      const now = seen[id] ?? (target ? 1 : 0)
      return (seen[id] = now + ((target ? 1 : 0) - now) * 0.12)
    }
    const retrievers = RETRIEVERS.filter((b) => on.has(b))
    const fused = k("fusion", retrievers.length > 1)
    const filter = k("filter", on.has("filter"))
    const formulaOn = k("formula", on.has("formula"))
    container(ctx, p, s, { x: 8, y: 8, w: 536, h: 404 }, { title: "QDRANT QUERY API" })
    const q = nodeCard(ctx, p, s, { x: 24, y: 172, w: 104, h: 56 }, { kind: "AGENT", title: "QUERY", ports: ["r"] })
    nodeCard(ctx, p, s, { x: 24, y: 252, w: 104, h: 56 }, { kind: "WHERE", title: "FILTER", opacity: 0.3 + 0.7 * filter, lit: filter })
    const ys = [56, 172, 288]
    const ends = RETRIEVERS.map((b, i) => {
      const o = k(b, on.has(b))
      const n = nodeCard(ctx, p, s, { x: 168, y: ys[i]!, w: 132, h: 56 }, { kind: "PREFETCH", title: b === "multi" ? "MULTIVECTOR" : b.toUpperCase(), opacity: 0.3 + 0.7 * o, lit: o, ports: ["l", "r"] })
      if (o > 0.02) connector(ctx, p, s, q.r, n.l, { emphasis: "path", opacity: o, t })
      return { n, o }
    })
    const fusion = nodeCard(ctx, p, s, { x: 336, y: 112, w: 96, h: 56 }, { kind: "FUSION", title: "RRF", opacity: 0.3 + 0.7 * fused, lit: fused, ports: ["l", "b"] })
    const formula = nodeCard(ctx, p, s, { x: 336, y: 232, w: 96, h: 56 }, { kind: "RESCORE", title: "FORMULA", opacity: 0.3 + 0.7 * formulaOn, lit: formulaOn, ports: ["t", "r"] })
    const out = { x: 448, y: 206 }
    // Wires: each live prefetch into fusion (two or more) or straight on; fusion and the formula on to the results.
    ends.forEach(({ n, o }) => {
      if (o < 0.02) return
      const to = fused > 0.5 ? fusion.l : formulaOn > 0.5 ? formula.t : out
      connector(ctx, p, s, n.r, to, { emphasis: "line", opacity: o, t })
    })
    if (fused > 0.02) connector(ctx, p, s, fusion.b, formulaOn > 0.5 ? formula.t : out, { emphasis: "path", opacity: fused, t, axis: "y" })
    if (formulaOn > 0.02) connector(ctx, p, s, formula.r, out, { emphasis: "path", opacity: formulaOn, t })
    resultRows(ctx, p, s, { x: 448, y: 150, w: 88, h: 112 }, ranking(on), { row: 28 })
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
      label="The Qdrant Query API as a node graph: retrieval blocks plug into one query"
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
            if (!v.some((b) => RETRIEVERS.includes(b))) return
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
    >
      <DiagramFrame aspect="552 / 420">
        <StyledCanvas style={s} tone="indigo" scene={scene} />
      </DiagramFrame>
    </DiagramFigure>
  )
}
