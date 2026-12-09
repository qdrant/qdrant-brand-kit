"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { BUILT, CYCLE, OPTIMIZE, POINTS, QUERY, UPSERT, make, type Run } from "../indexing"
import {
  cells,
  chip,
  connector,
  container,
  cycle,
  graph,
  marker,
  measure,
  meter,
  point,
  port,
  query,
  ring,
  text,
  type CellState,
  type DiagramStyle,
} from "@qdrant/diagrams/kit"
import type { Point } from "@qdrant/diagrams/rand"
import { clamp, ease } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Real-time indexing in the kit (2026-12-01): the same writes, query and optimizer run as ../indexing.tsx
// (ops-optimization/optimizer, manage-data/storage), drawn in the page's style. The write-ahead log is a run of cells,
// the latest entry lit; the appendable segment and the two indexed segments are containers in the style's material,
// the segment being built lit while the optimizer works; points are the style's points, the full scan's match and
// the HNSW search's hits ringed; the graphs are the kit's graph, the search route its path; the fill against
// indexing_threshold is a meter with a marker at the threshold; the query reaches both kinds of segment through
// connectors; the result just written carries the key mark.

type State = { w: number; h: number; p: Palette; still: boolean; n: number; run: Run }

// Labels in a row, two spaces apart, in their own colors (lib's labelRow, in the style's tracking).
function row(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  parts: [string, string][],
  x: number,
  y: number,
  o: { align?: "left" | "right"; opacity?: number } = {}
) {
  const gap = measure(ctx, p, s, "  ")
  const widths = parts.map(([v]) => measure(ctx, p, s, v))
  const total = widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1)
  let cx = o.align === "right" ? x - total : x
  parts.forEach(([v, color], i) => {
    text(ctx, p, s, v, cx, y, { color, opacity: o.opacity })
    cx += widths[i]! + gap
  })
}

// A port drawn at an opacity (the kit's port has none).
function portAt(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  lit: number,
  o: number
) {
  if (o <= 0) return
  ctx.save()
  ctx.globalAlpha = o
  port(ctx, p, s, x, y, lit)
  ctx.restore()
}

// A container's name and what's beside it, in its top 24px (drawn here rather than as the container's title, which
// the ink and orbit materials put above the box, where the arrows run in).
const HEAD = 14

// The WAL's cells.
const CELL = 12
const GAP = 3

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. REAL-TIME INDEXING",
    setup: (w, h, p, still) => ({ w, h, p, still, n: 0, run: make(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.run = make(c.n)
      }
      // The original's timing: a fade in and out, and its frame at 6.5s for reduced motion (the optimizer building).
      const e = st.still ? 6.5 : c.e
      const fade = clamp(e / 0.5) * (1 - clamp((e - (CYCLE - 1.2)) / 1))
      const { fresh, old, seg1, seg2, route, hits } = st.run

      const pad = Math.round(clamp(w * 0.045, 14, 28))
      const x0 = pad
      const x1 = w - pad
      const W = x1 - x0
      const spare = clamp((h - 330) / 220) // 0 on a phone, 1 at 552

      // Row 1: the upsert, into the write-ahead log.
      const y1 = pad + 10
      const written = fresh.filter((_, i) => e >= UPSERT(i)).length
      const current = fresh[Math.max(0, written - 1)]!
      row(
        ctx,
        p,
        s,
        [
          ["UPSERT", p.star],
          [written ? current : "", p.bright],
        ],
        x0,
        y1,
        { opacity: fade }
      )
      const slots = POINTS + 2
      const stripW = slots * (CELL + GAP) - GAP
      const sx = x1 - stripW
      text(ctx, p, s, "WAL", sx - 10, y1, { color: p.star, align: "right", opacity: fade })
      const upsertEnd = x0 + measure(ctx, p, s, "UPSERT  #0000") + 10
      const walStart = sx - 10 - measure(ctx, p, s, "WAL") - 10
      if (walStart - upsertEnd > 16)
        connector(ctx, p, s, { x: upsertEnd, y: y1 }, { x: walStart, y: y1 }, { emphasis: "quiet", opacity: fade })
      // The log: every slot outlined, two entries already there, then one per upsert, lit as it's written.
      const cy = y1 - CELL / 2
      cells(ctx, p, s, sx, cy, Array<CellState>(slots).fill("empty"), { cell: CELL, gap: GAP, opacity: fade })
      cells(ctx, p, s, sx, cy, ["used", "used"], { cell: CELL, gap: GAP, opacity: 0.6 * fade })
      for (let i = 0; i < POINTS; i++) {
        const k = clamp((e - UPSERT(i)) / 0.2)
        if (k <= 0) continue
        const recent = 1 - clamp((e - UPSERT(i) - 0.4) / 0.6)
        cells(ctx, p, s, sx + (i + 2) * (CELL + GAP), cy, [recent > 0 ? "lit" : "used"], {
          cell: CELL,
          opacity: k * fade * (0.6 + 0.4 * recent),
        })
      }

      // Row 2: the appendable segment.
      const yA = y1 + 30 + Math.round(spare * 16)
      const ah = 84 + Math.round(spare * 16)
      connector(
        ctx,
        p,
        s,
        { x: sx + stripW / 2, y: y1 + 10 },
        { x: sx + stripW / 2, y: yA - 2 },
        { axis: "y", emphasis: "quiet", opacity: fade }
      )
      container(ctx, p, s, { x: x0, y: yA, w: W, h: ah }, { opacity: fade })
      const la = yA + HEAD
      text(ctx, p, s, "APPENDABLE SEGMENT", x0 + 12, la, { color: p.star, opacity: fade })
      text(ctx, p, s, "SEARCHABLE NOW", x1 - 12, la, { color: p.bright, align: "right", opacity: fade })
      const lb = yA + ah / 2 + 2
      const gone = clamp((e - BUILT - 0.3) / 0.6)
      const dx = Math.min(18, (W - 24 - measure(ctx, p, s, "FULL SCAN") - 24) / POINTS)
      const dotX = (i: number) => x0 + 18 + i * dx
      // The full scan: every point in the segment, in turn.
      const scanned = fresh.filter((_, i) => QUERY >= UPSERT(i) + 0.25).length
      const scan = (e - 3) / 0.6
      for (let i = 0; i < POINTS; i++) {
        const on = clamp((e - UPSERT(i) - 0.25) / 0.25) * (1 - gone) * fade
        if (on <= 0) continue
        const lit = i < scanned && scan >= i / scanned && scan < (i + 1) / scanned + 0.15
        point(ctx, p, s, dotX(i), lb, lit ? "match" : "quiet", { opacity: on, size: 1.5 })
      }
      const match = scanned - 1
      const rung = clamp((e - 3.6) / 0.3) * (1 - gone) * fade
      if (rung > 0) ring(ctx, p, s, dotX(match), lb, false, rung)
      text(ctx, p, s, "FULL SCAN", x1 - 12, lb, { align: "right", opacity: fade })
      // The fill, against indexing_threshold (the marker at the meter's end).
      const lc = yA + ah - 16
      const name = W > 300 ? "INDEXING_THRESHOLD" : "THRESHOLD"
      const bx = x0 + 12 + measure(ctx, p, s, name) + 12
      const bw = x1 - 12 - bx
      text(ctx, p, s, name, x0 + 12, lc, { opacity: fade })
      const filled = (fresh.reduce((n, _, i) => n + clamp((e - UPSERT(i) - 0.25) / 0.25), 0) - POINTS * gone) / POINTS
      meter(ctx, p, s, bx, lc, bw, clamp(filled), { opacity: fade })
      marker(ctx, p, s, bx + bw - 1, lc - 7, lc + 7, "", { opacity: fade })

      // Row 4 first, for its place: two indexed segments.
      const yR = h - pad - 12
      const yI = yA + ah + 52 + Math.round(spare * 30)
      const ih = yR - 26 - yI
      const half = (W - 12) / 2
      const segX = [x0, x0 + half + 12] as const

      // Row 3, left: the optimizer, in the background.
      const opt = clamp((e - OPTIMIZE) / 0.5)
      const busy = e >= OPTIMIZE && e < BUILT + 0.3
      const ox = x0 + 24
      const oy = (yA + ah + yI) / 2
      connector(
        ctx,
        p,
        s,
        { x: ox, y: yA + ah + 2 },
        { x: ox, y: yI - 3 },
        { axis: "y", emphasis: busy ? "path" : "quiet", opacity: (0.4 + 0.6 * opt) * fade, t }
      )
      portAt(ctx, p, s, ox, yA + ah, busy ? opt : 0, fade)
      // On one line when it clears the query's label, else on two.
      const optOn = (0.55 + 0.45 * opt) * fade
      const oneLine = ox + 12 + measure(ctx, p, s, "OPTIMIZER  BACKGROUND") + 16 < x1 - 40 - measure(ctx, p, s, "QUERY")
      if (oneLine)
        row(
          ctx,
          p,
          s,
          [
            ["OPTIMIZER", busy ? p.bright : p.star],
            ["BACKGROUND", p.label],
          ],
          ox + 12,
          oy,
          { opacity: optOn }
        )
      else {
        text(ctx, p, s, "OPTIMIZER", ox + 12, oy - 9, { color: busy ? p.bright : p.star, opacity: optOn })
        text(ctx, p, s, "BACKGROUND", ox + 12, oy + 9, { opacity: optOn })
      }

      // Row 3, right: the query, into both kinds of segment at once.
      const qx = x1 - 22
      const q = clamp((e - QUERY) / 0.3) * fade
      query(ctx, p, s, qx, oy, t, q)
      text(ctx, p, s, "QUERY", qx - 18, oy, { color: p.star, align: "right", opacity: q })
      const reach = ease((e - 2.6) / 0.4)
      if (reach > 0) {
        const o = { progress: reach, axis: "y", opacity: q, head: false, t } as const
        connector(ctx, p, s, { x: qx, y: oy - 13 }, { x: qx, y: yA + ah }, o)
        connector(ctx, p, s, { x: qx, y: oy + 13 }, { x: qx, y: yI }, o)
        portAt(ctx, p, s, qx, yA + ah, reach >= 1 ? 1 : 0, q)
        portAt(ctx, p, s, qx, yI, reach >= 1 ? 1 : 0, q)
      }

      // The indexed segments: the one already there (right) and the one the optimizer builds (left).
      const place = (sx0: number) => {
        const a = { x: sx0 + 16, y: yI + 34, w: half - 32, h: Math.max(16, ih - 48) }
        return (n: Point) => ({ x: a.x + n.x * a.w, y: a.y + n.y * a.h })
      }
      const head = (sx0: number, parts: [string, string][], opacity: number) =>
        row(ctx, p, s, parts, sx0 + 12, yI + HEAD, { opacity })

      container(ctx, p, s, { x: segX[1], y: yI, w: half, h: ih }, { opacity: fade })
      head(
        segX[1],
        [
          ["SEGMENT", p.star],
          ["HNSW", p.label],
        ],
        fade
      )
      // Its search: a short hop route to the nearest points, the graph's path.
      const at1 = place(segX[1])
      const nodes1 = seg1.nodes.map(at1)
      graph(ctx, p, s, nodes1, seg1.edges, { path: route, progress: clamp((e - 3) / 0.6), opacity: fade })
      const found = clamp((e - 3.6) / 0.3) * fade
      nodes1.forEach((n, k) =>
        point(ctx, p, s, n.x, n.y, found > 0 && hits.includes(k) ? "match" : "quiet", { opacity: fade })
      )
      if (found > 0) hits.forEach((i) => ring(ctx, p, s, nodes1[i]!.x, nodes1[i]!.y, false, found))

      const seg2On = opt * fade
      if (seg2On > 0) {
        container(ctx, p, s, { x: segX[0], y: yI, w: half, h: ih }, { lit: busy ? 0.5 : 0, opacity: seg2On })
        head(
          segX[0],
          e >= BUILT
            ? [
                ["SEGMENT", p.star],
                ["HNSW", p.label],
              ]
            : [["BUILDING HNSW", p.bright]],
          seg2On
        )
        // The graph builds edge by edge (each a one-edge graph, drawn out as it appears), then its points.
        const at2 = place(segX[0])
        const edges = seg2.edges.length
        seg2.edges.forEach(([i, j], k) => {
          const on = clamp((e - OPTIMIZE - 0.5 - (k / edges) * (BUILT - OPTIMIZE - 0.8)) / 0.4) * fade
          if (on <= 0) return
          const A = at2(seg2.nodes[i]!)
          const B = at2(seg2.nodes[j]!)
          const f = Math.min(1, on * 1.5)
          graph(ctx, p, s, [A, { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f }], [[0, 1]], { opacity: on })
        })
        seg2.nodes.forEach((n, k) => {
          const on = clamp((e - OPTIMIZE - 0.3 - k * 0.05) / 0.3) * fade
          if (on <= 0) return
          const c2 = at2(n)
          point(ctx, p, s, c2.x, c2.y, "quiet", { opacity: on })
        })
      }

      // The results, from both segments: the point just written comes first.
      const r = clamp((e - 3.7) / 0.4) * fade
      text(ctx, p, s, "RESULTS", x0, yR, { color: p.star, opacity: r })
      let cx = x0 + measure(ctx, p, s, "RESULTS") + 12
      cx += chip(ctx, p, s, [fresh[match]!, ["NEW", p.bright]], cx, yR, { opacity: r, mark: p.accent }) + 6
      cx += chip(ctx, p, s, [old[hits[0]!]!], cx, yR, { opacity: clamp((e - 3.85) / 0.4) * fade }) + 6
      chip(ctx, p, s, [old[hits[1]!]!], cx, yR, { opacity: clamp((e - 4) / 0.4) * fade })
    },
  }
}

export default function StyledIndexing({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
