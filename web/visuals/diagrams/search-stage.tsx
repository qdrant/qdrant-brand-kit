"use client"

import * as React from "react"

import { crosshair, ids, prefersStill, TAU } from "@qdrant/diagrams/lib"
import { clamp, ease, neighborGraph, rng, spread, type Point } from "@qdrant/diagrams/rand"
import { chip, connector, container, defaultStyle as st, series, text } from "@qdrant/diagrams/kit"

import { useReducedMotion } from "../../lib/use-reduced-motion"
import { SceneCanvas, alpha, clear, type CanvasScene, type Palette } from "../scene"
import { DiagramFrame } from "./frame"

// The search features' stage (proposal for Juan, PMM 2026-12-10, Meina: "too hard to follow"; one story, built like
// the deploy stage): one scene that stays mounted beside the HNSW section's tabs and only ever zooms inward, from the
// index down to one result. Drawn with the diagram kit in the default style, in a 760 x 380 box scaled to the frame.
// Earlier frames dim rather than vanish. Reduced motion: each tab's finished frame, no zoom. Docs checked 2026-12-10.
//
// 0 HNSW (manage-data/indexing, Vector Index): three layers, sparse at the top; the query walks down from the entry
//   point to the bottom layer, where the nearest neighbors are.
// 1 Hybrid (search/hybrid-queries; manage-data/indexing, Sparse Vector Index; search-tuning/hybrid-search): zoom into
//   the bottom layer, as two equal panels, meaning (dense) and exact words (the sparse vectors' own index). A query
//   with an identifier that only the keyword side finds; each side's top 3, RRF, and the fused top 3 that keeps it.
// 2 Filtered (search-design/vector-search-filtering): the same zoom. Points that fail the payload filter dim. First the
//   concept: post-filtering drops the fails from the top 3 and returns fewer; pre-filtering scores every match. Then
//   Qdrant's way: filterable HNSW's extra links between points that share an indexed payload value keep the walk
//   connected, and the walk reaches the filtered top 3. The
//   docs don't say the filter reaches the keyword prefetch, so it's shown on the dense walk only.
// 3 Score boosting (search/search-relevance, Score Boosting): zoom out of the graph to the prefetch's candidates; a
//   formula, $score plus a decay on a datetime payload key (recency), reorders them.
// 4 MMR (search/search-relevance, MMR): the same candidates; MMR picks the most relevant first, then each next one
//   for relevance minus its similarity to those already picked (lambda = 1 - diversity), so near-duplicates spread.
// 5 Multivectors (manage-data/vectors, Multivectors): zoom into the top document. Its parts are token vectors; each
//   query token keeps its best match and max_sim sums them.
// Ids, scores, terms and tokens are illustrative, and the canvas says so.
// (follow-up copy pass, Dec 10): post-filtering label "SEARCH, THEN DROP THE FAILS" → "SEARCH, THEN APPLY THE FILTER" (write-clearly).

const W = 760
const H = 380
const Z = 0.8 // a zoom's length
const DIM = 0.3
const STEP = 0.3 // a hop

type Box = { x: number; y: number; w: number; h: number }
type Pt = { x: number; y: number }
type Mode = { current: number }
type State = { w: number; h: number; p: Palette; still: boolean; mode: number; prev: number; t0: number }
type Move = { layer: number; from: number; to: number; drop: boolean }
type Layer = { edges: [number, number][]; adjacency: number[][] }

const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const lerpBox = (a: Box, b: Box, k: number): Box => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) })
const d2 = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

// The graph: the bottom layer's points spread evenly, each upper layer the first n of them.
const SIZES = [
  { n: 7, k: 2 },
  { n: 26, k: 2 },
  { n: 90, k: 3 },
] as const
const rand = rng(1717)
const nodes = spread(SIZES[2].n, 1, 1, rand, 12).map((pt) => ({ x: 0.04 + pt.x * 0.92, y: 0.08 + pt.y * 0.84 }))
const names = ids(nodes.length, rand)
const graph: Layer[] = SIZES.map(({ n, k }) => {
  const { edges, adjacency } = neighborGraph(nodes.slice(0, n), k)
  while (adjacency.length < nodes.length) adjacency.push([])
  return { edges, adjacency }
})
const Q: Point = { x: 0.8, y: 0.62 }
// About half the points pass the payload filter (the entry point does, and the query's second-nearest point fails, so
// post-filtering loses a result); filterable HNSW links the ones that pass.
const fr = rng(2626)
const second = nodes.map((pt, i) => ({ i, d: d2(pt, Q) })).sort((a, b) => a.d - b.d)[1]!.i
const pass = nodes.map((_, i) => i === 0 || (i !== second && fr() < 0.5))
const kept = nodes.flatMap((_, i) => (pass[i] ? [i] : []))
const extra = neighborGraph(kept.map((i) => nodes[i]!), 2).edges.map(([a, b]) => [kept[a]!, kept[b]!] as [number, number])
const filtered: Layer[] = graph.map((l, li) => {
  if (li < 2) return l
  const adjacency = l.adjacency.map((a) => [...a])
  for (const [a, b] of extra) {
    adjacency[a]!.push(b)
    adjacency[b]!.push(a)
  }
  return { edges: l.edges, adjacency }
})

// The greedy search: in each layer, step to the neighbor closest to the query until none is closer, then go down.
function search(layers: Layer[], ok: (i: number) => boolean): Move[] {
  const moves: Move[] = []
  let at = 0
  layers.forEach((layer, l) => {
    if (l > 0) moves.push({ layer: l, from: at, to: at, drop: true })
    for (;;) {
      let best = at
      for (const j of layer.adjacency[at] ?? []) if (ok(j) && d2(nodes[j]!, Q) < d2(nodes[best]!, Q)) best = j
      if (best === at) break
      moves.push({ layer: l, from: at, to: best, drop: false })
      at = best
    }
  })
  return moves
}
const walk = search(graph, () => true)
const walkF = search(filtered, (i) => pass[i]!)
const byDist = nodes.map((pt, i) => ({ i, d: Math.sqrt(d2(pt, Q)) })).sort((a, b) => a.d - b.d)
const near = byDist.map((n) => n.i)
const nearF = byDist.filter((n) => pass[n.i]).map((n) => n.i)
const scoreOf = (i: number) => 1 - Math.sqrt(d2(nodes[i]!, Q)) * 0.6

// Hybrid: the dense top 3, a sparse top 3 (one shared), fused by Reciprocal Rank Fusion (k = 60).
const dense = near.slice(0, 3)
// The sparse top 3 leads with the one point that holds the exact identifier, which the dense top 3 misses
// (search-tuning/hybrid-search: dense retrieval can miss an exact identifier copied into the query).
const exact = near[11]!
const sparse = [exact, near[1]!, near[7]!]
const TERMS: [string, string][] = [
  ['"waterproof"', "41 POINTS"],
  ['"boots"', "18 POINTS"],
  ['"sku-4471"', "1 POINT"],
]
const rrf = new Map<number, number>()
for (const list of [dense, sparse]) list.forEach((i, r) => rrf.set(i, (rrf.get(i) ?? 0) + 1 / (60 + r + 1)))
const fused = [...rrf].sort((a, b) => b[1] - a[1]).slice(0, 3)

// The prefetch's 6 candidates: a recency boost per candidate, and a kind for near-duplicates (same color).
const cand = near.slice(0, 6)
const boost = [0, 0.01, 0, 0.09, 0, 0.06]
const kinds = [0, 0, 1, 0, 2, 1]
const boosted = cand.map((_, r) => r).sort((a, b) => scoreOf(cand[b]!) + boost[b]! - (scoreOf(cand[a]!) + boost[a]!))
// MMR: the most relevant first, then the best relevance minus similarity to the picks (here, a new kind first).
const mmr: number[] = []
while (mmr.length < cand.length) {
  const seen = new Set(mmr.map((r) => kinds[r]))
  const left = cand.map((_, r) => r).filter((r) => !mmr.includes(r))
  mmr.push(left.find((r) => !seen.has(kinds[r])) ?? left[0]!)
}

// Multivectors: the top document's token vectors and the query's; each query token's best match.
const DOC = ["waterproof", "hiking", "boots", "with", "rubber", "soles", "for", "winter"]
const QUERY = ["winter", "hiking", "boots"]
const BEST = [7, 1, 2]
const cell = (a: number, b: number) => rng(a * 31 + b * 7 + 3)()

// Where every part sits: the desktop layout, in the 760 x 380 box, and the phone layout. (responsiveness check,
// 2026-12-15: phone layout; labels 8–10px allowed on phones): scaled to a 330px phone frame, the desktop box shrank to
// about 0.43 and its labels to about 5px, so below sm the frame turns portrait (2:3) and the scene draws in a box 400
// wide (scale about 0.83 on a 390px phone, labels 8–10px) with each frame's parts stacked: the layers above their chips,
// hybrid's two panels one above the other, the candidate list full width, the query above the document's tokens' column.
// Same parts, labels, numbers and steps; tablets and desktops keep the desktop layout. Offsets inside a box (a card's
// text and chips) are the desktop's, so both layouts share them.
const desktop = {
  phone: false,
  W,
  // HNSW: each layer's plane, and the chips beside them.
  full: (l: number): Box => ({ x: 104, y: 24 + l * 124, w: 400, h: 84 }),
  hops: { x: 560, y: 60 } as Pt,
  entry: { x: 560, y: 92 } as Pt,
  topTitle: { x: 560, y: 262 } as Pt,
  topRow: (r: number): Pt => ({ x: 560, y: 290 + r * 30 }),
  // Hybrid: two equal panels, meaning (the dense bottom layer) and exact words (the sparse vectors' own index), each
  // side's top 3 below, RRF between them, and the fused top 3 in a row.
  query: { x: 24, y: 18 } as Pt,
  meaning: { x: 24, y: 40, w: 346, h: 136 } as Box,
  half: { x: 44, y: 70, w: 306, h: 96 } as Box,
  words: { x: 390, y: 40, w: 346, h: 136 } as Box,
  wordsEnd: 744,
  termY: (r: number) => 84 + r * 30,
  lists: [24, 450] as [number, number],
  listTitle: 198,
  listRow: (r: number) => 224 + r * 28,
  rrf: { x: 300, y: 252 } as Pt,
  rrfIn: [
    [{ x: 96, y: 252 }, { x: 272, y: 252 }],
    [{ x: 446, y: 252 }, { x: 328, y: 252 }],
  ] as [Pt, Pt][],
  rrfOut: [{ x: 300, y: 266 }, { x: 300, y: 316 }] as [Pt, Pt],
  fusedTitle: { x: 24, y: 334 } as Pt,
  fused: (r: number, x: number): Pt => ({ x, y: 334 }),
  fusedX: 140,
  // Filtered: the zoomed bottom layer, the filter, the two concept cards and Qdrant's way beside it, the sparse index under it.
  zoomed: { x: 24, y: 34, w: 420, h: 150 } as Box,
  filter: { x: 24, y: 203 } as Pt,
  post: { x: 466, y: 24, w: 274, h: 100 } as Box,
  pre: { x: 466, y: 136, w: 274, h: 74 } as Box,
  during: { x: 466, y: 226 } as Pt,
  links: { x: 466, y: 252 } as Pt,
  filteredTitle: { x: 466, y: 282 } as Pt,
  filteredRow: ((r: number): Pt => ({ x: 466 + (r % 2) * 140, y: 306 + Math.floor(r / 2) * 28 })) as (r: number, x: number) => Pt,
  sparse: { x: 24, y: 222, w: 420, h: 132 } as Box,
  sparseTerm: ((r: number): Pt => ({ x: 40, y: 262 + r * 30 })) as (r: number, x: number) => Pt,
  // Score boosting and MMR: the dimmed layers, a guide to the candidate list, its rows, and its chip and note.
  thumb: (l: number): Box => ({ x: 24, y: 70 + l * 52, w: 150, h: 30 }),
  guide: [{ x: 176, y: 150 }, { x: 208, y: 150 }] as [Pt, Pt],
  guideAxis: "x" as "x" | "y",
  list: { x: 210, y: 24, w: 530, h: 330 } as Box,
  rowX: 236,
  rowY: (r: number) => 92 + r * 40,
  // MMR's top 3: a dashed box around the first three rows.
  topH: 116,
  note: { x: 420, y: 92 } as Pt,
  noteText: { x: 420, y: 124 } as Pt,
  mmrTop: 420,
  // Multivectors: the query beside the document, which grows from the top row to the list's place (the list stays
  // under it, dimmed and covered).
  docBox: { x: 210, y: 24, w: 530, h: 330 } as Box,
  listUnderDoc: DIM,
  queryBox: { x: 24, y: 24, w: 160, h: 330 } as Box,
  qx: (k: number): Pt => ({ x: 104, y: 110 + k * 80 }),
  dx: (k: number): Pt => ({ x: 262 + k * 60, y: 150 }),
  maxSim: { x: 236, y: 320 } as Pt,
}
type Layout = typeof desktop
const phone: Layout = {
  phone: true,
  W: 400,
  full: (l) => ({ x: 76, y: 16 + l * 116, w: 312, h: 96 }),
  hops: { x: 12, y: 372 },
  entry: { x: 12, y: 402 },
  topTitle: { x: 12, y: 442 },
  topRow: (r) => ({ x: 12, y: 468 + r * 30 }),
  query: { x: 12, y: 18 },
  meaning: { x: 12, y: 40, w: 376, h: 150 },
  half: { x: 32, y: 70, w: 336, h: 108 },
  words: { x: 12, y: 202, w: 376, h: 128 },
  wordsEnd: 388,
  termY: (r) => 246 + r * 30,
  lists: [12, 292],
  listTitle: 352,
  listRow: (r) => 378 + r * 28,
  rrf: { x: 200, y: 406 },
  rrfIn: [
    [{ x: 84, y: 406 }, { x: 172, y: 406 }],
    [{ x: 288, y: 406 }, { x: 228, y: 406 }],
  ],
  rrfOut: [{ x: 200, y: 420 }, { x: 200, y: 462 }],
  // The fused top 3 one under another, centered under RRF.
  fusedTitle: { x: 200, y: 478 },
  fused: (r) => ({ x: 200, y: 504 + r * 28 }),
  fusedX: 0,
  zoomed: { x: 12, y: 12, w: 376, h: 116 },
  filter: { x: 12, y: 146 },
  post: { x: 12, y: 166, w: 376, h: 100 },
  pre: { x: 12, y: 276, w: 376, h: 74 },
  during: { x: 12, y: 368 },
  links: { x: 12, y: 392 },
  filteredTitle: { x: 12, y: 420 },
  // The filtered top 3 in one row, and the sparse index's terms two to a row.
  filteredRow: (r, x) => ({ x, y: 444 }),
  sparse: { x: 12, y: 470, w: 376, h: 98 },
  sparseTerm: (r, x) => ({ x: r === 1 ? x : 28, y: 510 + (r === 2 ? 30 : 0) }),
  // The three layers side by side above the list.
  thumb: (l) => ({ x: 12 + l * 128, y: 20, w: 120, h: 26 }),
  guide: [{ x: 200, y: 50 }, { x: 200, y: 70 }],
  guideAxis: "y",
  list: { x: 12, y: 72, w: 376, h: 440 },
  rowX: 36,
  rowY: (r) => 204 + r * 52,
  topH: 140,
  note: { x: 36, y: 122 },
  noteText: { x: 36, y: 150 },
  mmrTop: 220,
  // The query and the document side by side; the document's tokens one under another. The list fades out under the
  // document, which doesn't cover all of it here.
  docBox: { x: 176, y: 16, w: 212, h: 480 },
  listUnderDoc: 0,
  queryBox: { x: 12, y: 16, w: 150, h: 480 },
  qx: (k) => ({ x: 87, y: 124 + k * 130 }),
  dx: (k) => ({ x: 236, y: 84 + k * 50 }),
  maxSim: { x: 12, y: 528 },
}
// Where each layer's plane sits in a frame, and how strongly it shows.
function plane(L: Layout, m: number, l: number): [Box, number] {
  if (m === 0) return [L.full(l), 1]
  if (m === 1) return l === 2 ? [L.half, 1] : [L.full(l), 0]
  if (m === 2) return l === 2 ? [L.zoomed, 1] : [L.full(l), 0]
  return [L.thumb(l), m === 5 ? 0 : DIM]
}
// (Neil, Dec 11 Slack): "Can the animation repeat?" Each frame's last mark lands at END[mode] seconds after its zoom
// (from the timings in draw below); the frame holds there HOLD seconds, then replays.
const HOLD = 3
const lastHops = (moves: Move[]) => moves.filter((mv) => mv.layer === 2 && !mv.drop).length
const END = [
  0.6 + walk.length * STEP + 0.5,
  Math.max(2.6, 0.3 + lastHops(walk) * STEP + 0.5),
  3.4 + lastHops(walkF) * STEP + 0.5,
  3,
  2.8,
  2.4,
]
const at = (b: Box, n: Point): Pt => {
  const sh = b.h * 0.9
  return { x: b.x + n.x * (b.w - sh) + (1 - n.y) * sh, y: b.y + n.y * b.h }
}

function makeScene(mode: Mode): CanvasScene<State> {
  return {
    setup({ width: w, height: h }, p) {
      return { w, h, p, still: prefersStill(), mode: mode.current, prev: mode.current, t0: 0 }
    },
    draw(ctx, s, t) {
      const { p } = s
      clear(ctx, p, s.w, s.h)
      if (mode.current !== s.mode) {
        s.prev = s.mode
        s.mode = mode.current
        s.t0 = t
      }
      // (Neil, Dec 11 Slack): "Can the animation repeat?" / "repeat the animations": once a frame's story has played,
      // hold its end state for HOLD seconds, then replay it from the landed zoom (no re-zoom). Reduced motion stays still.
      const zoom = s.prev === s.mode ? 0 : Z
      if (!s.still && t - s.t0 - zoom > END[s.mode]! + HOLD) s.t0 = t - zoom
      const m = s.mode
      const e = s.still ? 99 : t - s.t0
      const z = s.still || s.prev === m ? 1 : ease(clamp(e / Z))
      // Time since the zoom landed.
      const after = s.still ? 99 : s.prev === m ? e : e - Z
      const show = (from: number, dur = 0.4) => clamp((after - from) / dur)
      // A portrait canvas is a phone's (the frame turns 2:3 below sm): the phone layout, in a box L.W wide.
      const L = s.h > s.w ? phone : desktop
      ctx.save()
      ctx.scale(s.w / L.W, s.w / L.W)

      // Hybrid's meaning panel and query, under the layer they frame.
      const hyb = m === 1 ? z : m === 2 && s.prev === 1 ? 1 - z : 0
      if (hyb > 0) {
        chip(ctx, p, st, ["QUERY", ["waterproof boots sku-4471", p.label]], L.query.x, L.query.y, { opacity: hyb })
        container(ctx, p, st, L.meaning, { title: "MEANING: DENSE VECTORS", opacity: hyb })
      }
      // The layers: each plane between its place in the last frame and in this one.
      const boxes = [0, 1, 2].map((l) => {
        const [a, oa] = plane(L, s.prev, l)
        const [b, ob] = plane(L, m, l)
        return [lerpBox(a, b, z), lerp(oa, ob, z)] as const
      })
      const filterOn = m === 2 ? show(0) : s.prev === 2 ? 1 - z : 0
      // Filtered: the concept plays first (post-filtering, then pre-filtering), then the extra links and the walk.
      const linksOn = m === 2 ? show(3) : s.prev === 2 ? 1 - z : 0
      boxes.forEach(([b, op], l) => {
        if (op <= 0.01) return
        const corners = [at(b, { x: 0, y: 0 }), at(b, { x: 1, y: 0 }), at(b, { x: 1, y: 1 }), at(b, { x: 0, y: 1 })]
        ctx.save()
        ctx.globalAlpha = op
        ctx.beginPath()
        corners.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)))
        ctx.closePath()
        ctx.fillStyle = alpha(p.glow, 0.05)
        ctx.fill()
        ctx.strokeStyle = p.line
        ctx.stroke()
        ctx.strokeStyle = alpha(p.dim, l === 2 ? 0.35 : 0.5)
        ctx.beginPath()
        for (const [i, j] of graph[l]!.edges) {
          const a = at(b, nodes[i]!)
          const c = at(b, nodes[j]!)
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(c.x, c.y)
        }
        ctx.stroke()
        // Filterable HNSW's extra links between points that pass the filter.
        if (l === 2 && linksOn > 0) {
          ctx.setLineDash([2, 2])
          ctx.strokeStyle = alpha(p.glow, 0.7 * linksOn)
          ctx.beginPath()
          for (const [i, j] of extra) {
            const a = at(b, nodes[i]!)
            const c = at(b, nodes[j]!)
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(c.x, c.y)
          }
          ctx.stroke()
          ctx.setLineDash([])
        }
        const r = clamp(b.h / 60, 0.8, 2.4)
        for (let i = 0; i < SIZES[l]!.n; i++) {
          const pt = at(b, nodes[i]!)
          const fails = !pass[i] && filterOn > 0
          ctx.globalAlpha = op * (fails ? lerp(1, 0.35, filterOn) : 1)
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, r, 0, TAU)
          if (fails) {
            ctx.strokeStyle = p.dim
            ctx.stroke()
          } else {
            ctx.fillStyle = alpha(p.star, l === 2 ? 0.6 : 0.8)
            ctx.fill()
          }
        }
        ctx.restore()
        if (m === 0 && op > 0.5) text(ctx, p, st, `LAYER ${2 - l}`, corners[3]!.x - 12, b.y + b.h / 2, { align: "right", opacity: op * z })
      })

      // The walk: down all three layers on the HNSW frame; on the zoomed bottom layer, its last hops (filtered on 2).
      const graphFrame = m <= 2 && z >= 1
      if (graphFrame) {
        const moves = m === 2 ? walkF : walk
        const shown = m === 0 ? moves : moves.filter((mv) => mv.layer === 2 && !mv.drop)
        const box = (l: number) => boxes[l]![0]
        const start = m === 0 ? 0.6 : m === 2 ? 3.4 : 0.3
        shown.forEach((mv, k) => {
          const u = ease((after - start - k * STEP) / STEP)
          if (u <= 0) return
          const a = at(box(mv.drop ? mv.layer - 1 : mv.layer), nodes[mv.from]!)
          const b = at(box(mv.layer), nodes[mv.to]!)
          ctx.save()
          if (mv.drop) ctx.setLineDash([3, 3])
          ctx.strokeStyle = mv.drop ? p.glow : p.bright
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(lerp(a.x, b.x, u), lerp(a.y, b.y, u))
          ctx.stroke()
          ctx.restore()
        })
        const done = start + shown.length * STEP
        for (const l of m === 0 ? [0, 1, 2] : [2]) {
          const q = at(box(l), Q)
          crosshair(ctx, p, q.x, q.y, 0.9)
        }
        const top = (m === 2 ? nearF : near).slice(0, 3)
        top.forEach((i, r) => {
          const on = clamp((after - done - r * 0.1) / 0.3)
          if (on <= 0) return
          const pt = at(box(2), nodes[i]!)
          ctx.save()
          ctx.globalAlpha = on
          ctx.strokeStyle = r === 0 ? p.accent : p.bright
          ctx.lineWidth = r === 0 ? 1.5 : 1
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 6, 0, TAU)
          ctx.stroke()
          ctx.restore()
        })

        if (m === 0) {
          chip(ctx, p, st, ["HNSW", [`${walk.filter((mv) => !mv.drop).length} HOPS`, p.label]], L.hops.x, L.hops.y, { opacity: show(0.6) })
          chip(ctx, p, st, ["ENTRY POINT", ["TOP LAYER", p.label]], L.entry.x, L.entry.y, { opacity: show(0.6) })
          text(ctx, p, st, "TOP 3", L.topTitle.x, L.topTitle.y, { opacity: show(done) })
          top.forEach((i, r) => chip(ctx, p, st, [names[i]!, [scoreOf(i).toFixed(3), p.label]], L.topRow(r).x, L.topRow(r).y, { mark: r === 0 ? p.accent : undefined, opacity: clamp((after - done - r * 0.1) / 0.3) }))
        }
        if (m === 2) {
          // search-design/vector-search-filtering: post-filtering searches first and drops the results that fail, so
          // fewer come back than asked for; pre-filtering compares the query with every matching point; Qdrant filters
          // during the search, and filterable HNSW's extra links keep the matching points connected.
          chip(ctx, p, st, ["FILTER", ['city: "London"', p.label]], L.filter.x, L.filter.y, { opacity: show(0) })
          const cards = 1 - (1 - DIM) * show(3, 0.5)
          const post = near.slice(0, 3)
          const kept3 = post.filter((i) => pass[i]).length
          container(ctx, p, st, L.post, { title: "POST-FILTERING", opacity: show(0.2) * cards })
          text(ctx, p, st, "SEARCH, THEN APPLY THE FILTER", L.post.x + 14, L.post.y + 28, { opacity: show(0.2) * cards })
          post.forEach((i, r) => {
            const out = !pass[i] && show(1) > 0
            chip(ctx, p, st, [names[i]!], L.post.x + 14 + r * 84, L.post.y + 56, { opacity: show(0.4 + r * 0.1) * cards * (out ? 0.35 : 1) })
          })
          chip(ctx, p, st, [`${kept3} OF 3 RESULTS`], L.post.x + 14, L.post.y + 82, { opacity: show(1.2) * cards })
          container(ctx, p, st, L.pre, { title: "PRE-FILTERING", opacity: show(1.6) * cards })
          text(ctx, p, st, "FILTER, THEN SCORE EVERY MATCH", L.pre.x + 14, L.pre.y + 28, { opacity: show(1.6) * cards })
          chip(ctx, p, st, [`${kept.length} MATCHES SCORED`], L.pre.x + 14, L.pre.y + 54, { opacity: show(2.6) * cards })
          // Pre-filtering's pass over every match, lit in turn on the layer.
          const sweep = after - 1.8
          if (sweep > 0 && sweep < 1.4)
            kept.forEach((i, k) => {
              const on = clamp(1 - Math.abs(sweep - (k / kept.length) * 1.0) / 0.2)
              if (on <= 0) return
              const pt = at(box(2), nodes[i]!)
              ctx.save()
              ctx.globalAlpha = on
              ctx.strokeStyle = p.bright
              ctx.beginPath()
              ctx.arc(pt.x, pt.y, 4, 0, TAU)
              ctx.stroke()
              ctx.restore()
            })
          text(ctx, p, st, "QDRANT: FILTER DURING THE SEARCH", L.during.x, L.during.y, { opacity: show(3) })
          chip(ctx, p, st, ["EXTRA LINKS", ["SAME PAYLOAD VALUE", p.glow]], L.links.x, L.links.y, { opacity: show(3) })
          text(ctx, p, st, "FILTERED TOP 3", L.filteredTitle.x, L.filteredTitle.y, { opacity: show(done) })
          // On phones the three sit in one row, each after the last (filteredRow takes the running x).
          let fx = L.filteredTitle.x
          top.forEach((i, r) => {
            const pos = L.filteredRow(r, fx)
            fx += chip(ctx, p, st, [names[i]!, [scoreOf(i).toFixed(3), p.label]], pos.x, pos.y, { mark: r === 0 ? p.accent : undefined, opacity: clamp((after - done - r * 0.1) / 0.3) }) + 8
          })
        }
      }

      // The sparse index, dimmed under Filtered.
      const sparseOp = m === 2 ? DIM * (s.prev === 1 ? z : 1) : s.prev === 2 ? DIM * (1 - z) : 0
      if (sparseOp > 0) {
        container(ctx, p, st, L.sparse, { title: "SPARSE VECTORS, OWN INDEX", opacity: sparseOp })
        // On phones two terms to a row (sparseTerm takes the running x).
        let tx = 0
        TERMS.forEach(([term, n], r) => {
          const pos = L.sparseTerm(r, tx)
          tx = pos.x + chip(ctx, p, st, [term, [n, p.label]], pos.x, pos.y, { opacity: sparseOp }) + 8
        })
      }
      // Hybrid: meaning beside exact words, then each side's top 3, RRF, and the fused top 3 with the exact match in it.
      // Into Filtered, the exact-words panel collapses and the layer grows back to the full zoom.
      if (hyb > 0) {
        const wb = m === 1 ? L.words : lerpBox(L.words, { x: L.wordsEnd, y: L.words.y, w: 0, h: L.words.h }, z)
        if (wb.w > 40) {
          container(ctx, p, st, wb, { title: "EXACT WORDS: SPARSE VECTORS", opacity: hyb })
          TERMS.forEach(([term, n], r) => chip(ctx, p, st, [term, [n, p.label]], wb.x + 16, L.termY(r), { mark: r === 2 ? p.accent : undefined, opacity: hyb * (m === 1 ? show(0.2 + r * 0.15) : 1) }))
        }
      }
      if (m === 1) {
        const lists: [string, number[], number][] = [
          ["DENSE TOP 3", dense, L.lists[0]],
          ["SPARSE TOP 3", sparse, L.lists[1]],
        ]
        lists.forEach(([title, ranked, x], k) => {
          const op = show(0.8 + k * 0.3)
          text(ctx, p, st, title, x, L.listTitle, { opacity: op })
          ranked.forEach((i, r) => chip(ctx, p, st, [names[i]!], x, L.listRow(r), { mark: i === exact ? p.accent : undefined, opacity: op }))
        })
        const f = show(1.5)
        for (const [a, b] of L.rrfIn) connector(ctx, p, st, a, b, { progress: f, opacity: f })
        chip(ctx, p, st, ["RRF"], L.rrf.x, L.rrf.y, { align: "center", opacity: f })
        connector(ctx, p, st, L.rrfOut[0], L.rrfOut[1], { axis: "y", progress: show(1.8), opacity: show(1.8) })
        // On phones the fused top 3 stack, centered under RRF; on desktop they run in a row after the title.
        const align = L.phone ? "center" : undefined
        text(ctx, p, st, "FUSED TOP 3", L.fusedTitle.x, L.fusedTitle.y, { align, opacity: show(2) })
        let x = L.fusedX
        fused.forEach(([i, v], r) => {
          const parts: (string | [string, string])[] = [names[i]!, [v.toFixed(4), p.label]]
          if (i === exact) parts.push(["EXACT MATCH", p.glow])
          const pos = L.fused(r, x)
          x += chip(ctx, p, st, parts, pos.x, pos.y, { align, mark: i === exact ? p.accent : undefined, opacity: show(2 + r * 0.1) }) + 8
        })
      }

      const ident = cand.map((_, r) => r)
      const order = (n: number) => (n === 3 ? boosted : n === 4 ? mmr : ident)
      // The candidate list: Score boosting reorders it, MMR spreads its near-duplicates; dimmed under the document.
      const listOp = m === 3 || m === 4 ? (s.prev < 3 ? z : 1) : m === 5 ? lerp(1, L.listUnderDoc, z) : 0
      if (listOp > 0) {
        container(ctx, p, st, L.list, { title: "PREFETCH CANDIDATES", opacity: listOp })
        const from = m === 4 && s.prev === 3 ? boosted : ident
        const to = m === 5 ? order(s.prev) : order(m)
        const go = m === 5 ? 1 : ease(show(m === 3 ? 1.4 : 1.6, 0.8))
        const kindsOn = m === 4 ? show(0.4) : m === 5 && s.prev === 4 ? 1 : 0
        cand.forEach((i, r) => {
          const y = lerp(L.rowY(from.indexOf(r)), L.rowY(to.indexOf(r)), go)
          const up = m === 3 && go > 0.5 && boosted.indexOf(r) < r
          const v = m === 3 && go > 0.5 ? scoreOf(i) + boost[r]! : scoreOf(i)
          chip(ctx, p, st, [names[i]!, [up ? `${v.toFixed(3)} ↑` : v.toFixed(3), p.label]], L.rowX, y, { mark: kindsOn > 0.5 ? series(p, kinds[r]!) : undefined, opacity: listOp * (m === 5 && to.indexOf(r) === 0 ? 1 - z : 1) })
        })
        if (m === 3) {
          chip(ctx, p, st, ["FORMULA", ["$score + exp_decay(updated_at)", p.label]], L.note.x, L.note.y, { opacity: show(0.8) })
          text(ctx, p, st, "RECENT POINTS MOVE UP", L.noteText.x, L.noteText.y, { opacity: show(2.2) })
        }
        if (m === 4) {
          chip(ctx, p, st, ["MMR", ["DIVERSITY 0.5", p.label]], L.note.x, L.note.y, { opacity: show(1) })
          text(ctx, p, st, "SAME COLOR: NEAR-DUPLICATES", L.noteText.x, L.noteText.y, { opacity: show(0.4) })
          const b = show(2.4)
          if (b > 0) {
            ctx.save()
            ctx.globalAlpha = b
            ctx.strokeStyle = p.bright
            ctx.setLineDash([3, 3])
            ctx.strokeRect(L.rowX - 8, L.rowY(0) - 18, 170, L.topH)
            ctx.restore()
            text(ctx, p, st, "TOP 3", L.mmrTop, L.rowY(1), { opacity: b })
          }
        }
        // From the index to the list: a guide from the dimmed layers.
        if (m >= 3) connector(ctx, p, st, L.guide[0], L.guide[1], { axis: L.guideAxis, emphasis: "quiet", head: false, opacity: listOp * (m === 5 ? 0 : DIM) })
      }

      // One document: the top candidate opens into its token vectors; each query token keeps its best match (max_sim).
      if (m === 5) {
        const row: Box = { x: L.rowX - 6, y: L.rowY(0) - 12, w: 140, h: 24 }
        const b = lerpBox(row, L.docBox, z)
        ctx.save()
        ctx.fillStyle = p.surface
        ctx.fillRect(b.x, b.y, b.w, b.h)
        ctx.restore()
        container(ctx, p, st, b, { title: z > 0.9 ? `DOCUMENT ${names[cand[order(s.prev)[0]!]!]!}` : undefined })
        const tok = show(0)
        if (tok > 0) {
          container(ctx, p, st, L.queryBox, { title: "QUERY", opacity: tok })
          const { qx, dx } = L
          const vec = (c: Pt, a: number, op: number, vertical: boolean) => {
            for (let d = 0; d < 6; d++) {
              ctx.save()
              ctx.globalAlpha = op * (0.25 + 0.75 * cell(a, d))
              ctx.fillStyle = p.glow
              ctx.fillRect(vertical ? c.x - 4 : c.x - 30 + d * 10, vertical ? c.y - 30 + d * 10 : c.y - 4, 8, 8)
              ctx.restore()
            }
          }
          // Desktop: the document's tokens in a row, upright, their words under them in two staggered lines. Phones:
          // one under another, lying down like the query's, each word after its vector.
          DOC.forEach((word, k) => {
            vec(dx(k), k + 1, tok, !L.phone)
            if (L.phone) text(ctx, p, st, word.toUpperCase(), dx(k).x + 36, dx(k).y, { size: 10, opacity: tok })
            else text(ctx, p, st, word.toUpperCase(), dx(k).x, 200 + (k % 2) * 16, { size: 10, align: "center", opacity: tok })
          })
          QUERY.forEach((word, k) => {
            vec(qx(k), BEST[k]! + 1, tok, false)
            text(ctx, p, st, word.toUpperCase(), qx(k).x, qx(k).y + 20, { size: 10, align: "center", opacity: tok })
          })
          QUERY.forEach((_, k) => {
            const a = qx(k)
            const d = dx(BEST[k]!)
            const end = L.phone ? { x: d.x - 36, y: d.y } : { x: d.x, y: d.y + 36 }
            connector(ctx, p, st, { x: a.x + 36, y: a.y }, end, { emphasis: "path", progress: show(0.6 + k * 0.4, 0.4), opacity: tok })
          })
          chip(ctx, p, st, ["MAX_SIM", ["SUM OF EACH QUERY TOKEN'S BEST MATCH", p.label]], L.maxSim.x, L.maxSim.y, { opacity: show(2) })
        }
      }

      // The phone layout's height follows the frame's shape.
      text(ctx, p, st, "VALUES ARE ILLUSTRATIVE", L.W - 8, (L.phone ? (L.W * s.h) / s.w : H) - 8, { size: 10, align: "right", opacity: 0.8 })
      ctx.restore()
    },
  }
}

const LABELS = [
  "HNSW: a query walks the graph index from the sparse top layer down to the bottom layer, where its 3 nearest neighbors are.",
  "Hybrid search: meaning from the dense bottom layer beside exact words from the sparse vectors' own index, for the query waterproof boots sku-4471. Only the keyword side finds the point with sku-4471; RRF fuses both top 3 lists, and the fused top 3 includes that exact match.",
  "Filtered search on the bottom layer: post-filtering drops the results that fail the filter and returns fewer than asked for; pre-filtering scores every match. Qdrant filters during the search: points that fail dim, and extra links between points that share a payload value keep the walk connected.",
  "Score boosting: the 6 candidates, reordered by a formula that adds a recency decay to the score.",
  "MMR: the same candidates, reordered so near-duplicates spread apart and the top 3 vary.",
  "Multivectors: the top document as token vectors; each query token keeps its best match, and max_sim sums them.",
]

// The stage for FeatureTabs' `stage` prop: one canvas that stays mounted and takes the active tab.
export function SearchStage({ active }: { active: number }) {
  const [{ scene, setMode }] = React.useState(() => {
    const mode: Mode = { current: active }
    return { scene: makeScene(mode), setMode: (n: number) => void (mode.current = n) }
  })
  const still = useReducedMotion()
  React.useEffect(() => {
    setMode(active)
  }, [setMode, active])
  return (
    <div role="img" aria-label={`${LABELS[active] ?? ""} Values are illustrative.`} className="w-[760px] max-w-full">
      {/* Portrait on phones, for the phone layout (responsiveness check, 2026-12-15: phone layout; labels 8–10px allowed on phones). */}
      <DiagramFrame width={760} aspect="2 / 1" className="max-sm:aspect-[2/3]!">
        {/* Reduced motion draws one frame, so each tab gets its own canvas then. */}
        <SceneCanvas key={still ? active : "live"} scene={scene} />
      </DiagramFrame>
    </div>
  )
}
