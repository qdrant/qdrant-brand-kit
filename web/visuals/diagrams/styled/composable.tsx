"use client"

import * as React from "react"

import { chip, connector, container, cycle, defaultStyle, icon, resultRows, step, text, type Result } from "@qdrant/diagrams/kit"
import type { Palette } from "../../scene"
import { DiagramFrame } from "../frame"
import { StyledCanvas, type StyledDraw } from "./canvas"

// The composable hero (proposal, 2026-12-10, for the design lead): three options for the vector search page's hero,
// drawn with the kit in the default style. True to the Query API docs (documentation/search/hybrid-queries/,
// search/search-relevance/, concepts/filtering/; checked 2026-12-10): prefetches run dense, sparse and multivector
// searches, a filter narrows them, fusion (RRF) merges the lists, and a formula rescores the fused list. Ids and
// scores are illustrative.
//   pipeline: one query as a path through the blocks.
//   recompose: an agent changes the mix at each step, and the results reorder.
//   compare: the same blocks in two queries side by side.

export type ComposableVariant = "pipeline" | "recompose" | "compare"

const CYCLE = 12
type Base = { w: number; h: number; p: Palette; still: boolean }
const s = defaultStyle

const BLOCKS: { id: string; parts: [string, string] | [string] }[] = [
  { id: "dense", parts: ["DENSE"] },
  { id: "sparse", parts: ["SPARSE", "BM25"] },
  { id: "multi", parts: ["MULTIVECTOR"] },
  { id: "filter", parts: ["FILTER", "in_stock"] },
  { id: "fusion", parts: ["FUSION", "RRF"] },
  { id: "formula", parts: ["FORMULA", "decay by date"] },
]

// Three agent steps, each a different mix, each with its own ranking.
const STEPS: { blocks: string[]; results: Result[] }[] = [
  { blocks: ["dense"], results: rows([["doc-17", 0.82], ["doc-04", 0.79], ["doc-31", 0.74], ["doc-12", 0.7]]) },
  { blocks: ["dense", "sparse", "fusion"], results: rows([["doc-31", 0.91], ["doc-17", 0.86], ["doc-22", 0.8], ["doc-04", 0.72]]) },
  { blocks: ["dense", "sparse", "filter", "fusion", "formula"], results: rows([["doc-22", 0.94], ["doc-31", 0.88], ["doc-09", 0.81], ["doc-17", 0.76]]) },
]

function rows(r: [string, number][]): Result[] {
  return r.map(([id, score]) => ({ id, score, shown: score.toFixed(2) }))
}

const parts = (b: (typeof BLOCKS)[number], p: Palette) =>
  b.parts.map((t, i) => (i === 0 ? ([t, p.label] as [string, string]) : t))

function pipeline(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  const { e, fade } = cycle(t, CYCLE, false)
  const at = (start: number, len = 0.4) => step(e, start, len) * fade
  icon(ctx, p, "agent", 28, 32, { color: p.bright, opacity: at(0.2) })
  chip(ctx, p, s, [["QUERY", p.label], "trail shoes under $100"], 44, 32, { opacity: at(0.2) })
  container(ctx, p, s, { x: 12, y: 64, w: 336, h: 300 }, { title: "QDRANT QUERY API", opacity: at(0.4) })
  text(ctx, p, s, "PREFETCH", 28, 104, { opacity: at(0.6) })
  const fusion = { x: 208, y: 172 }
  ;["dense", "sparse", "multi"].forEach((id, i) => {
    const y = 136 + i * 48
    const w = chip(ctx, p, s, parts(BLOCKS.find((b) => b.id === id)!, p), 28, y, { opacity: at(0.7 + i * 0.2) })
    connector(ctx, p, s, { x: 28 + w + 4, y }, { x: fusion.x - 4, y: fusion.y }, { progress: step(e, 1.6, 0.5), emphasis: i === 0 ? "path" : "line", opacity: fade, t })
  })
  chip(ctx, p, s, parts(BLOCKS[3]!, p), 28, 300, { opacity: at(1.3) })
  chip(ctx, p, s, parts(BLOCKS[4]!, p), fusion.x, fusion.y, { opacity: at(2.2) })
  connector(ctx, p, s, { x: fusion.x + 24, y: fusion.y + 14 }, { x: fusion.x + 24, y: 238 }, { progress: step(e, 2.6, 0.4), emphasis: "path", axis: "y", opacity: fade, t })
  const mw = chip(ctx, p, s, parts(BLOCKS[5]!, p), fusion.x - 28, 252, { opacity: at(2.9) })
  connector(ctx, p, s, { x: fusion.x - 28 + mw + 4, y: 252 }, { x: 378, y: 200 }, { progress: step(e, 3.3, 0.4), emphasis: "path", opacity: fade, t })
  text(ctx, p, s, "RESULTS", 380, 124, { opacity: at(3.6) })
  resultRows(ctx, p, s, { x: 380, y: 140, w: 160, h: 120 }, STEPS[2]!.results, { progress: step(e, 3.7, 0.6), opacity: fade })
}

function recompose(ctx: CanvasRenderingContext2D, { p, still }: Base, t: number) {
  // One step every 4 seconds; reduced motion holds the last step.
  const k = still ? 2 : Math.floor((t % CYCLE) / 4)
  const local = still ? 4 : (t % CYCLE) - k * 4
  const on = Math.min(1, local / 0.5) * Math.min(1, (4 - local) / 0.4)
  const cur = STEPS[k]!
  // The shelf: every block in two rows of three, lit when the query uses it.
  BLOCKS.forEach((b, i) => {
    const used = cur.blocks.includes(b.id)
    chip(ctx, p, s, parts(b, p), 12 + (i % 3) * 176, 20 + Math.floor(i / 3) * 32, { opacity: used ? 1 : 0.35 })
  })
  container(ctx, p, s, { x: 12, y: 96, w: 320, h: 300 }, { title: `QDRANT  AGENT STEP ${k + 1}` })
  cur.blocks.forEach((id, i) => {
    const y = 140 + i * 48
    chip(ctx, p, s, parts(BLOCKS.find((b) => b.id === id)!, p), 32, y, { opacity: on })
    if (i > 0) connector(ctx, p, s, { x: 44, y: y - 34 }, { x: 44, y: y - 14 }, { emphasis: "line", axis: "y", opacity: on, head: true })
  })
  icon(ctx, p, "agent", 368, 128, { color: p.bright })
  text(ctx, p, s, "RESULTS", 384, 128)
  resultRows(ctx, p, s, { x: 360, y: 148, w: 180, h: 120 }, cur.results, { opacity: on })
}

function compare(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  const { e, fade } = cycle(t, CYCLE, false)
  ;[0, 2].forEach((k, side) => {
    const ox = 12 + side * 270
    const cur = STEPS[k]!
    const show = step(e, 0.3 + side * 1.2, 0.5) * fade
    container(ctx, p, s, { x: ox, y: 16, w: 258, h: 388 }, { title: `QDRANT  AGENT STEP ${side + 1}`, opacity: show })
    BLOCKS.forEach((b, i) => {
      const used = cur.blocks.includes(b.id)
      chip(ctx, p, s, parts(b, p), ox + 16, 72 + i * 34, { opacity: show * (used ? 1 : 0.3) })
    })
    resultRows(ctx, p, s, { x: ox + 16, y: 284, w: 226, h: 112 }, cur.results, { progress: step(e, 0.9 + side * 1.2, 0.6), opacity: fade })
  })
}

const DRAW = { pipeline, recompose, compare }

export function ComposableHero({ variant }: { variant: ComposableVariant }) {
  const scene = React.useMemo<StyledDraw<Base>>(
    () => ({ setup: (w, h, p, still) => ({ w, h, p, still }), draw: (ctx, st, t) => DRAW[variant](ctx, st, t) }),
    [variant]
  )
  return (
    <DiagramFrame aspect="552 / 420">
      <StyledCanvas key={variant} style={s} tone="indigo" scene={scene} />
    </DiagramFrame>
  )
}
