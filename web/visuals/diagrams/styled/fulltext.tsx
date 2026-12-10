"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { ROW } from "../hybrid"
import { chip, connector, container, cycle, point, port, step, text, SIZE, type DiagramStyle } from "@qdrant/diagrams/kit"
import { clamp } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// BM25 as a prefetch for dense search, in the kit (PMM, 2026-12-10, for the Full-Text Search paid page). Checked
// 2026-12-10 against documentation/search/text-search/full-text-search/: Qdrant computes BM25 scores from a full-text
// index on a payload field created with scoring: true; a text query on that field ranks points by BM25, and a text
// query can be a prefetch combined with dense vector search. Ids and scores are illustrative. The BM25 list is the
// prefetch; each of its points runs to its rank under the dense vector; the top result is the key mark.

const HEAD = 24
const CYCLE = 11
const BM25: [string, number][] = [
  ["b-118", 7.41],
  ["b-042", 6.98],
  ["b-306", 6.12],
  ["b-077", 5.84],
  ["b-251", 5.3],
  ["b-190", 4.87],
]
// The dense order: which prefetch rank lands at each final rank, and its cosine score.
const DENSE: [number, number][] = [
  [2, 0.912],
  [0, 0.884],
  [4, 0.861],
  [1, 0.832],
  [5, 0.807],
  [3, 0.774],
]

type State = { w: number; h: number; p: Palette; still: boolean }

function list(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  width: number,
  top: number,
  title: string,
  rows: { id: string; score: string; on: number; key?: boolean }[],
  o: { lit?: number; opacity: number }
) {
  container(ctx, p, s, { x, y: top, w: width, h: HEAD + rows.length * ROW + 8 }, { title, lit: o.lit, opacity: o.opacity })
  rows.forEach((r, i) => {
    if (r.on <= 0) return
    const y = top + HEAD + 4 + ROW * i + ROW / 2
    const idAt = 28 + (r.key ? 12 : 0)
    text(ctx, p, s, String(i + 1), x + 12, y, { size: SIZE.small, opacity: r.on })
    if (r.key) point(ctx, p, s, x + idAt - 10, y, "key", { opacity: r.on })
    text(ctx, p, s, r.id, x + idAt, y, { color: p.star, opacity: r.on })
    if (r.score) text(ctx, p, s, r.score, x + width - 10, y, { align: "right", opacity: r.on })
  })
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. BM25 PREFETCH, DENSE RANK",
    setup: (w, h, p, still) => ({ w, h, p, still }),
    draw(ctx, { p, w, h, still }, t) {
      const { e, fade } = cycle(t, CYCLE, still)
      const phone = w < 400
      const LW = phone ? 132 : 172
      const gap = clamp(w - 32 - 2 * LW, 40, 160)
      const x1 = Math.round((w - (2 * LW + gap)) / 2)
      const x2 = x1 + LW + gap
      const listH = HEAD + BM25.length * ROW + 8
      const top = Math.round((h - listH) / 2) + 20
      const rowY = (r: number) => top + HEAD + 4 + ROW * r + ROW / 2

      chip(ctx, p, s, [["TEXT QUERY", p.label], '"time travel"'], x1, top - 64, { opacity: step(e, 0.1, 0.4) * fade })
      chip(ctx, p, s, [["FIELD", p.label], "title  scoring: true"], x1, top - 32, { opacity: step(e, 0.3, 0.4) * fade })

      list(
        ctx, p, s, x1, LW, top, phone ? "BM25" : "PREFETCH  BM25",
        BM25.map(([id, sc], r) => ({ id, score: sc.toFixed(2), on: step(e, 0.6 + r * 0.1, 0.25) * fade })),
        { lit: step(e, 0.6, 0.4) * fade, opacity: fade }
      )
      DENSE.forEach(([from], r) => {
        const k = step(e, 1.8 + r * 0.25, 0.5)
        if (k <= 0) return
        const a = { x: x1 + LW, y: rowY(from) }
        connector(ctx, p, s, a, { x: x2, y: rowY(r) }, { progress: k, emphasis: r === 0 ? "path" : "line", opacity: fade * (r === 0 ? 1 : 0.8), t, head: false })
        port(ctx, p, s, a.x, a.y, r === 0 ? k : 0)
      })
      list(
        ctx, p, s, x2, LW, top, phone ? "DENSE" : "DENSE  COS",
        DENSE.map(([from, sc], r) => ({ id: BM25[from]![0], score: sc.toFixed(3), on: step(e, 2.1 + r * 0.25, 0.25) * fade, key: r === 0 })),
        { lit: step(e, 1.8, 0.5) * fade, opacity: fade }
      )
    },
  }
}

export default function StyledFulltext({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
