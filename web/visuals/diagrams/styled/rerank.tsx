"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { connector, container, cycle, measure, point, port, step, text, SIZE, type DiagramStyle } from "@qdrant/diagrams/kit"
import type { Box } from "@qdrant/diagrams/lib"
import { clamp } from "@qdrant/diagrams/rand"
import { CYCLE, DETAIL, LIMIT, TOP, make, type Run } from "../rerank"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Reranking in the kit (2026-12-01): the same funnel as ../rerank.tsx (a prefetch of 100 candidates by cosine, then
// ColBERT, a formula or MMR into the top 5, one method a cycle), drawn in the page's style. The prefetch and the
// rerank are containers in the style's material, their names in the title row with the limit and the method on its
// right; each result's connector runs from its prefetch rank (a port on the list's edge, or the "+ more" row) to its
// new rank; the top result is the key mark, its path the one that matters. Candidates that miss the top 5 dim.

// A container's title sits inside its top 24px (kit/draw.ts, container), so the rows start under it.
const HEAD = 24

type State = { w: number; h: number; p: Palette; still: boolean; n: number; run: Run }
type Row = { id: string; score: string; on: number; key?: boolean }

// Where container() puts its title, for a second label at the right end of the same row (the kit has no part for it).
function aside(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  b: Box,
  value: string,
  o: { color?: string; opacity: number }
) {
  const outside = s.material === "ink" || s.material === "orbit"
  const r = Math.min(s.radius, b.h / 2, b.w / 2)
  const inset = s.material === "tint" && r > 12 ? r * 0.6 : 10
  const x = Math.round(b.x + b.w) - (outside ? 0.5 : inset)
  const y = Math.round(b.y) + (outside ? -10 : 14)
  text(ctx, p, s, value, x, y, { size: SIZE.small, align: "right", color: o.color, opacity: o.opacity })
}

// A list's rows, as rank, id and score, at y(i).
function rows(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  width: number,
  items: Row[],
  y: (i: number) => number
) {
  items.forEach((r, i) => {
    if (r.on <= 0) return
    const ry = y(i)
    text(ctx, p, s, String(i + 1), x + 12, ry, { size: SIZE.small, opacity: r.on })
    if (r.key) point(ctx, p, s, x + 34, ry, "key", { opacity: r.on })
    text(ctx, p, s, r.id, x + (r.key ? 44 : 32), ry, { color: p.star, opacity: r.on })
    text(ctx, p, s, r.score, x + width - 10, ry, { align: "right", opacity: r.on })
  })
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. RERANK, PREFETCH TO TOP 5",
    setup: (w, h, p, still) => ({ w, h, p, still, n: 0, run: make(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.run = make(c.n)
      }
      const { e, fade } = c
      const { method, candidates, top } = st.run

      // As many candidate rows as the height holds, 5 to 10, as in the original. The prefetch list is as wide as the
      // original's, or wider when its title and limit need it (the style's tracking can widen them).
      const shown = clamp(Math.floor((h - 70) / 26) - 1, TOP, 10)
      const row = Math.min(30, Math.floor((h - 70) / (shown + 1)))
      const title = Math.ceil(measure(ctx, p, s, "PREFETCH") + measure(ctx, p, s, `LIMIT ${LIMIT}`, SIZE.small) + 32)
      const CW = Math.max(w < 420 ? 124 : 144, title)
      const RW = w < 420 ? 136 : 144
      const gap = clamp(w - 32 - CW - RW, 40, 200)
      const x1 = Math.round((w - (CW + gap + RW)) / 2)
      const x2 = x1 + CW + gap
      const block = HEAD + 4 + (shown + 1) * row + 4
      const y0 = Math.round((h - block) / 2)
      const rowY = (r: number) => y0 + HEAD + 4 + r * row + row / 2
      const moreY = rowY(shown)
      // The top 5 sit level with the middle of the candidates.
      const topY = (r: number) => rowY(0) + ((shown - TOP) * row) / 2 + r * row + row * 0.5
      const rerank = { x: x2, y: topY(0) - row / 2 - 4 - HEAD, w: RW, h: HEAD + 4 + TOP * row + 4 }

      const start = 2
      const each = 0.4
      const done = start + TOP * each + 0.4
      const kept = new Set(top.map((r) => r.from))
      const dim = clamp((e - done) / 0.4)

      // The prefetch: the candidates, those that miss the top 5 dimmed once the rerank is done.
      const prefetch = { x: x1, y: y0, w: CW, h: block }
      container(ctx, p, s, prefetch, { title: "PREFETCH", opacity: fade })
      aside(ctx, p, s, prefetch, `LIMIT ${LIMIT}`, { opacity: fade })
      rows(
        ctx,
        p,
        s,
        x1,
        CW,
        candidates.slice(0, shown).map((cand, r) => ({
          id: cand.id,
          score: cand.score.toFixed(3),
          on: clamp((e - 0.2 - r * 0.08) / 0.25) * fade * (kept.has(r) ? 1 : 1 - 0.6 * dim),
        })),
        rowY
      )
      const rest = top.some((r) => r.from >= shown)
      text(ctx, p, s, `+ ${LIMIT - shown} MORE`, x1 + 12, moreY, {
        opacity: clamp((e - 0.2 - shown * 0.08) / 0.25) * fade * (rest ? 1 : 1 - 0.4 * dim),
      })

      // The rerank: connectors from each result's prefetch rank to its new rank, one at a time.
      top.forEach((r, i) => {
        const k = step(e, start + i * each, 0.5)
        if (k <= 0) return
        const a = { x: x1 + CW, y: r.from < shown ? rowY(r.from) : moreY }
        connector(
          ctx,
          p,
          s,
          a,
          { x: x2, y: topY(i) },
          {
            progress: k,
            emphasis: i === 0 ? "path" : "line",
            opacity: fade * (i === 0 ? 1 : 0.8),
            t,
            head: false,
          }
        )
        port(ctx, p, s, a.x, a.y, i === 0 ? k : 0)
      })

      // The top 5, the method in the family's bright.
      const head = clamp((e - 1.4) / 0.4) * fade
      container(ctx, p, s, rerank, { title: "RERANK", lit: step(e, start, 0.5) * fade, opacity: head })
      aside(ctx, p, s, rerank, method, { color: p.bright, opacity: head })
      rows(
        ctx,
        p,
        s,
        x2,
        RW,
        top.map((r, i) => ({
          id: r.id,
          score: r.score,
          on: clamp((e - start - i * each - 0.35) / 0.25) * fade,
          key: i === 0,
        })),
        topY
      )

      // What the method does, under the top 5.
      const on = clamp((e - done - 0.2) / 0.4) * fade
      const fy = rerank.y + rerank.h + 16
      const detail = DETAIL[method]
      text(ctx, p, s, detail, x2 + RW, fy, { align: "right", opacity: on })
      text(ctx, p, s, `TOP ${TOP}`, x2 + RW - measure(ctx, p, s, `${detail}  `), fy, {
        align: "right",
        color: p.star,
        opacity: on,
      })
    },
  }
}

export default function StyledRerank({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
