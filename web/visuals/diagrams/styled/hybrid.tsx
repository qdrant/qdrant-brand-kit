"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { CYCLE, ROW, RRF_K, TOP, make, type Run } from "../hybrid"
import { connector, container, cycle, point, port, step, text, SIZE, type DiagramStyle } from "@qdrant/diagrams/kit"
import { clamp } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Hybrid search in the kit (2026-12-01): the same lists and fusion as ../hybrid.tsx (reciprocal rank fusion, k = 2,
// Qdrant's default), drawn in the page's style. The two source lists and the fused list are containers in the style's
// material; each fused result's connectors run from its source ranks (ports on the lists' edges) to its fused rank;
// the top result is the key mark, its path the one that matters. Results that miss the top 6 dim.

// A container's title sits inside its top 24px (kit/draw.ts, container), so the rows start under it.
const HEAD = 24

type State = { w: number; h: number; p: Palette; still: boolean; n: number; run: Run }

// A list: its rows as rank, id and score, in a container titled with its name.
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
  container(ctx, p, s, { x, y: top, w: width, h: HEAD + TOP * ROW + 8 }, { title, lit: o.lit, opacity: o.opacity })
  rows.forEach((r, i) => {
    if (r.on <= 0) return
    const y = top + HEAD + 4 + ROW * i + ROW / 2
    // A phone's narrow lists (68px): tighter, and the id at the small size, so it stays inside.
    const narrow = width < 100
    const left = narrow ? 8 : 12
    const idAt = (narrow ? 20 : 28) + (r.key ? 12 : 0)
    text(ctx, p, s, String(i + 1), x + left, y, { size: SIZE.small, opacity: r.on })
    if (r.key) point(ctx, p, s, x + idAt - 10, y, "key", { opacity: r.on })
    text(ctx, p, s, r.id, x + idAt, y, { color: p.star, opacity: r.on, size: narrow ? SIZE.small : SIZE.label })
    if (r.score) text(ctx, p, s, r.score, x + width - 10, y, { align: "right", opacity: r.on })
  })
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. HYBRID SEARCH, RRF",
    setup: (w, h, p, still) => ({ w, h, p, still, n: 0, run: make(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.run = make(c.n)
      }
      const { e, fade } = c
      const { sparse, dense, fused } = st.run

      // The same sizes as the original: narrower in a narrow frame; on a phone the source lists drop their scores.
      const phone = w < 400
      const CW = phone ? 68 : w < 460 ? 116 : 136
      const FW = phone ? 128 : w < 460 ? 132 : 156
      const gap = clamp((w - 48 - 2 * CW - FW) / 2, phone ? 12 : 16, 140)
      const x1 = Math.round((w - (2 * CW + FW + 2 * gap)) / 2)
      const xf = x1 + CW + gap
      const x2 = xf + FW + gap
      const top = Math.round((h - (HEAD + TOP * ROW + 8 + 28)) / 2)
      const rowY = (r: number) => top + HEAD + 4 + ROW * r + ROW / 2

      const merged = 1.9 + TOP * 0.28
      const kept = new Set(fused.map((f) => f.id))
      const dim = step(e, merged, 0.4)
      const rows = (entries: { id: string; score: number }[], start: number, digits: number) =>
        entries.map((entry, r) => ({
          id: entry.id,
          score: phone ? "" : entry.score.toFixed(digits),
          on: step(e, start + r * 0.1, 0.25) * fade * (kept.has(entry.id) ? 1 : 1 - 0.6 * dim),
        }))

      list(ctx, p, s, x1, CW, top, phone ? "SPARSE" : "SPARSE  BM25", rows(sparse, 0.2, 2), { opacity: fade })
      list(ctx, p, s, x2, CW, top, phone ? "DENSE" : "DENSE  COS", rows(dense, 0.5, 3), { opacity: fade })

      // The fusion: from each result's source ranks to its fused rank, the top one the path that matters.
      fused.forEach((f, r) => {
        const k = step(e, 1.9 + r * 0.28, 0.5)
        if (k <= 0) return
        const emphasis = r === 0 ? "path" : "line"
        const o = { progress: k, emphasis, opacity: fade * (r === 0 ? 1 : 0.8), t, head: false } as const
        if (f.sparse >= 0) {
          const a = { x: x1 + CW, y: rowY(f.sparse) }
          connector(ctx, p, s, a, { x: xf, y: rowY(r) }, o)
          port(ctx, p, s, a.x, a.y, r === 0 ? k : 0)
        }
        if (f.dense >= 0) {
          const a = { x: x2, y: rowY(f.dense) }
          connector(ctx, p, s, a, { x: xf + FW, y: rowY(r) }, o)
          port(ctx, p, s, a.x, a.y, r === 0 ? k : 0)
        }
      })

      list(
        ctx,
        p,
        s,
        xf,
        FW,
        top,
        `RRF  K ${RRF_K}`,
        fused.map((f, r) => ({
          id: f.id,
          score: f.score.toFixed(3),
          on: step(e, 1.9 + r * 0.28 + 0.35, 0.25) * fade,
          key: r === 0,
        })),
        { lit: step(e, 1.9, 0.5) * fade, opacity: fade }
      )

      // The top result's sum, spelled out under the fused list.
      const best = fused[0]
      if (!best) return
      const terms = [best.sparse, best.dense].filter((r) => r >= 0).map((r) => `1/${RRF_K + r}`)
      const on = step(e, merged + 0.2, 0.4) * fade
      text(ctx, p, s, `${terms.join(" + ")}  = ${best.score.toFixed(3)}`, xf + FW / 2, top + HEAD + TOP * ROW + 28, {
        align: "center",
        opacity: on,
      })
    },
  }
}

export default function StyledHybrid({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
