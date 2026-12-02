"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { chip, connector, container, cycle, nodeCard, point, query, ring, step, text, type DiagramStyle } from "@qdrant/diagrams/kit"
import { ids, nearest, type Box, type Pt } from "@qdrant/diagrams/lib"
import { ANSWER, CYCLE, FILTER, LIMIT, QUERY, QUESTION, score } from "../rag"
import { rng, spread, type Point } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// RAG in the kit (2026-12-01): the same pipeline as ../rag.tsx (the question embedded dense and sparse, the top 3
// chunks from query_points with limit=3 and a payload filter, the LLM answering from them and citing them), drawn in
// the page's style. The question, the collection and the answer are containers in the style's material, the LLM a node
// card; the points the filter excludes dim; the hits are rings, their chunks chips (the top one the key mark); the top
// chunk's route the path that matters.

// A container's title sits inside its top 24px (kit/draw.ts, container), so the content starts under it.
const HEAD = 24

type Hit = { i: number; d: number }
type State = {
  w: number
  h: number
  p: Palette
  still: boolean
  points: Point[]
  match: boolean[]
  names: string[]
  hits: Hit[]
}

// The collection, as in the original's setup: the point nearest the question is outside the filter, so the filter
// visibly skips it.
function collection() {
  const rand = rng(52)
  const points = spread(44, 1, 1, rand)
  const match = points.map(() => rand() < 0.55)
  const d = (pt: Point) => Math.hypot(pt.x - QUERY.x, pt.y - QUERY.y)
  const first = nearest(points, d, 1)[0]
  if (first) match[first.i] = false
  const hits = nearest(points, d, LIMIT, (i) => !match[i])
  return { points, match, hits, names: ids(points.length, rand) }
}

function scene(s: DiagramStyle): StyledDraw<State> {
  // Lines inside the space (the search) run straight in every style, with the style's width, dash and glow.
  const straight: DiagramStyle = { ...s, connector: { ...s.connector, route: "straight" } }
  return {
    caption: `FIG. RAG, LIMIT ${LIMIT}`,
    setup: (w, h, p, still) => ({ w, h, p, still, ...collection() }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const { e, fade } = cycle(t, CYCLE, st.still)
      const go = (start: number, length = 0.4) => step(e, start, length)
      const at = (start: number, length = 0.4) => go(start, length) * fade
      const wide = w >= 520
      const cy = Math.round(h / 2) + (wide ? 0 : 10)

      // The same layout as the original: question, Qdrant, context and answer, left to right.
      const m = wide ? 24 : 12
      const AW = 160
      const CW = wide ? 112 : 68
      const DW = wide ? 160 : Math.max(64, Math.round(w * 0.2))
      const FW = wide ? Math.max(140, w - 2 * m - AW - CW - DW - 3 * 28) : Math.round(w * 0.34)
      const g = wide ? (w - 2 * m - AW - CW - DW - FW) / 3 : (w - 2 * m - CW - DW - FW) / 2
      const ax = m
      const bx = wide ? ax + AW + g : m
      const cx = bx + FW + g
      const dx = cx + CW + g
      const field: Box = wide ? { x: bx, y: cy - 110, w: FW, h: 220 } : { x: bx, y: 34, w: FW, h: h - 34 - 12 }
      const rows = wide ? [-40, 0, 40] : [-30, 0, 30]
      const chipY = rows.map((r) => Math.round(field.y + field.h / 2) + r)

      // The collection: a container titled on wide frames, the points under its title; the filter dims the ones it
      // excludes.
      container(ctx, p, s, field, { title: wide ? `QDRANT  LIMIT ${LIMIT}` : undefined })
      const area: Box = wide ? { ...field, y: field.y + HEAD - 6, h: field.h - HEAD + 6 } : field
      const pad = 12
      const px = (pt: Point): Pt => ({
        x: area.x + pad + pt.x * (area.w - 2 * pad),
        y: area.y + pad + pt.y * (area.h - 2 * pad),
      })
      const filtered = at(2.4, 0.5)
      const hitOn = st.hits.map((_, r) => at(2.9 + r * 0.3, 0.35))
      const rankOf = new Map(st.hits.map(({ i }, r) => [i, r]))
      st.points.forEach((pt, i) => {
        const { x, y } = px(pt)
        const r = rankOf.get(i)
        const lit = r === undefined ? 0 : hitOn[r]!
        const base = st.match[i] ? 1 : 0.8 - 0.55 * filtered
        if (lit < 1) point(ctx, p, s, x, y, "quiet", { opacity: base * (1 - lit) })
        if (lit > 0) point(ctx, p, s, x, y, "match", { opacity: lit })
      })
      if (wide) chip(ctx, p, s, [["FILTER", p.label], FILTER], field.x, field.y + field.h + 20, { opacity: filtered })

      // The question and its embedding.
      const q = px(QUERY)
      const qOn = at(0.2)
      if (wide) {
        const card: Box = { x: ax, y: field.y, w: AW, h: HEAD + 42 }
        container(ctx, p, s, card, { title: "QUESTION", opacity: qOn })
        QUESTION.forEach((line, i) =>
          text(ctx, p, s, line, ax + 10, card.y + HEAD + 9 + i * 18, { color: p.star, opacity: qOn })
        )
        const below = card.y + card.h
        const embed = go(0.8)
        connector(
          ctx,
          p,
          s,
          { x: ax + 16, y: below + 6 },
          { x: ax + 16, y: below + 30 },
          {
            progress: embed,
            emphasis: "path",
            axis: "y",
            opacity: fade,
          }
        )
        text(ctx, p, s, "EMBED", ax + 28, below + 18, { opacity: embed * fade })
        const vectors = at(1.3)
        chip(ctx, p, s, [["DENSE", p.label], "0.12 -0.48 …"], ax, below + 52, { opacity: vectors })
        chip(ctx, p, s, [["SPARSE", p.label], "17:0.81 …"], ax, below + 82, { opacity: vectors })
        connector(ctx, p, s, { x: ax + AW, y: below + 67 }, q, {
          progress: go(1.8, 0.5),
          emphasis: "path",
          opacity: fade,
          head: false,
          t,
        })
      } else {
        text(ctx, p, s, QUESTION.join(" "), m, 16, { color: p.star, opacity: qOn })
      }

      // The search: the query, then lines to its nearest matching points in rank order, each ringed.
      st.hits.forEach(({ i }, r) => {
        const k = go(2.9 + r * 0.3, 0.35)
        if (k <= 0) return
        const hit = px(st.points[i]!)
        connector(ctx, p, straight, q, hit, {
          progress: k,
          emphasis: r === 0 ? "path" : "line",
          opacity: fade * (r === 0 ? 1 : 0.85),
          head: false,
        })
        ring(ctx, p, s, hit.x, hit.y, false, hitOn[r]!)
      })
      query(ctx, p, s, q.x, q.y, t, at(wide ? 2.2 : 1.6, 0.3))

      // The context: the hits' chunks, carried to the prompt.
      if (wide) text(ctx, p, s, "CONTEXT", cx, field.y + 14, { color: p.star })
      st.hits.forEach(({ i }, r) => {
        const k = go(3.9 + r * 0.2, 0.5)
        if (k <= 0) return
        connector(
          ctx,
          p,
          s,
          px(st.points[i]!),
          { x: cx, y: chipY[r]! },
          {
            progress: k,
            emphasis: r === 0 ? "path" : "line",
            opacity: fade * (r === 0 ? 1 : 0.8),
            head: false,
            t,
          }
        )
      })
      const chipW = st.hits.map(({ i, d }, r) =>
        chip(ctx, p, s, wide ? [st.names[i]!, [score(d), p.label]] : [st.names[i]!], cx, chipY[r]!, {
          opacity: at(4.3 + r * 0.2, 0.3),
          mark: r === 0 ? p.accent : undefined,
        })
      )

      // The LLM reads the question and the context, and answers from the context, citing it.
      const llmOn = at(5.2, 0.4)
      const llm: Box = { x: dx, y: field.y, w: DW, h: wide ? 46 : 28 }
      nodeCard(ctx, p, s, llm, {
        title: "LLM",
        sub: wide ? "QUESTION + CONTEXT" : undefined,
        lit: llmOn,
        ports: ["l"],
      })
      st.hits.forEach((_, r) => {
        const k = go(4.9 + r * 0.1, 0.5)
        if (k <= 0) return
        connector(
          ctx,
          p,
          s,
          { x: cx + chipW[r]!, y: chipY[r]! },
          { x: dx, y: llm.y + llm.h / 2 },
          {
            progress: k,
            emphasis: r === 0 ? "path" : "line",
            opacity: fade * (r === 0 ? 1 : 0.8),
            head: false,
            t,
          }
        )
      })
      const below = llm.y + llm.h
      const answerOn = at(5.9, 0.4)
      connector(
        ctx,
        p,
        s,
        { x: dx + 16, y: below + 4 },
        { x: dx + 16, y: below + 28 },
        {
          progress: go(5.9, 0.4),
          emphasis: "path",
          axis: "y",
          opacity: fade,
        }
      )
      const cited = st.hits.slice(0, 2).map(({ i }) => st.names[i]!)
      const lines: [string, string][] = wide
        ? [
            [ANSWER[0]!, p.star],
            [ANSWER[1]!, p.star],
            [cited.map((id) => `[${id}]`).join(" "), p.bright],
          ]
        : cited.map((id) => [id, p.bright])
      const reveal = wide ? [at(6, 0.3), at(6.3, 0.3), at(6.7, 0.3)] : [at(6, 0.3), at(6.3, 0.3)]
      const head = wide ? HEAD : 0
      const answer: Box = { x: dx, y: below + 34, w: DW, h: head + lines.length * 18 + (wide ? 4 : 10) }
      container(ctx, p, s, answer, { title: wide ? "ANSWER" : undefined, opacity: answerOn })
      lines.forEach(([line, color], i) =>
        text(ctx, p, s, line, dx + 10, answer.y + head + (wide ? 9 : 15) + i * 18, {
          color,
          opacity: answerOn * reveal[i]!,
        })
      )
    },
  }
}

export default function StyledRag({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
