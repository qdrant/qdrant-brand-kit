"use client"

import * as React from "react"

import { benchmark } from "../../../content/platform"
import type { Palette } from "../../scene"
import { ENGINES, MAX, MOVE, STEP, STOPS, byStop, rps, summary } from "../benchmark"
import { bars, container, measure, point, span, text, type DiagramStyle } from "@qdrant/diagrams/kit"
import { clamp, ease } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// The single node benchmark in the kit (2026-12-01): the same published figures and motion as ../benchmark.tsx
// (qdrant.tech/benchmarks, June 2024, dbpedia-openai-1M, 100 threads), drawn in the page's style. The source above, the
// chart in a container in the style's material: the precision stops along its top, the current one marked by a span
// that slides between them, then one bar per engine (the kit's bars), the fastest first, sliding to their new rank.
// Qdrant's bar is the highlighted one, its rank marked with the key point. Reduced motion shows the 0.99 stop, still.

type State = { w: number; h: number; p: Palette; still: boolean }

// Labels in a row, two spaces apart, in their own colors (lib's labelRow, in the style's tracking). Returns its width.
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
  return total
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. SINGLE NODE BENCHMARK",
    setup: (w, h, p, still) => ({ w, h, p, still }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const pad = w < 420 ? 16 : 28

      // Where in the cycle: the current stop, the one before, and how far the move between them is.
      const last = STOPS.length - 1
      const stop = st.still ? last : Math.floor(t / STEP) % STOPS.length
      const prev = st.still || t < STEP ? stop : (stop + last) % STOPS.length
      const k = st.still ? 1 : ease(((t % STEP) - 0.15) / MOVE)
      const now = byStop[stop] ?? []
      const before = byStop[prev] ?? []

      // The source and date.
      row(
        ctx,
        p,
        s,
        [
          ["SINGLE NODE", p.star],
          ["DBPEDIA-OPENAI-1M", p.label],
        ],
        pad,
        pad + 6
      )
      row(
        ctx,
        p,
        s,
        [
          ["JUNE 2024", p.label],
          ["QDRANT.TECH/BENCHMARKS", p.label],
        ],
        pad,
        pad + 26
      )

      // The chart: a container where the original's rule was, down to just under the last bar.
      const top = pad + 100
      const bottom = h - pad - 32
      const cy = pad + 44
      container(ctx, p, s, { x: pad, y: cy, w: w - pad * 2, h: bottom + 10 - cy })
      const x0 = pad + 14
      const x1 = w - pad - 14
      const width = x1 - x0

      // The precision stops along its top, the current one marked.
      const py = cy + 20
      const gap = measure(ctx, p, s, "  ")
      const lead = "PRECISION ≥"
      text(ctx, p, s, lead, x0, py)
      let x = x0 + measure(ctx, p, s, lead) + gap
      const marks = STOPS.map((value, i) => {
        const wide = measure(ctx, p, s, value)
        text(ctx, p, s, value, x, py, { color: i === stop ? p.star : p.label, opacity: i === stop ? 1 : 0.7 })
        const mark = { x, wide }
        x += wide + gap
        return mark
      })
      const from = marks[prev]
      const to = marks[stop]
      if (from && to) {
        const left = from.x + (to.x - from.x) * k
        span(ctx, p, s, { y: py + 11 }, left, left + from.wide + (to.wide - from.wide) * k, { height: 2, lit: 1 })
      }
      text(ctx, p, s, "RPS", x1, py, { align: "right" })

      // The bars: one row per engine, the fastest first. Rows slide to their new rank as the stop changes.
      const barH = clamp((bottom - top) / ENGINES.length - 30, 8, 20)
      const rowH = (bottom - top - 20 - barH) / (ENGINES.length - 1)
      for (const engine of ENGINES) {
        const a = before.find((r) => r.engine === engine)
        const b = now.find((r) => r.engine === engine)
        if (!a || !b) continue
        const at = a.rank + (b.rank - a.rank) * k
        const value = a.value + (b.value - a.value) * k
        const y = top + at * rowH
        const qdrant = engine === "qdrant"
        // A row that changes rank dims its labels while it passes another, so they never read over each other.
        const on = a.rank === b.rank ? 1 : 1 - 0.9 * Math.sin(Math.PI * k)

        // Rank and name, the value at the right: always a published figure, never an in-between one.
        const name = benchmark.data.engines[engine].toUpperCase()
        const place = String(b.rank + 1).padStart(2, "0")
        row(
          ctx,
          p,
          s,
          [
            [place, p.label],
            [name, qdrant ? p.star : p.label],
          ],
          x0,
          y + 9,
          { opacity: on }
        )
        // The key mark, in the gap between the rank and the name.
        if (qdrant) point(ctx, p, s, x0 + measure(ctx, p, s, place) + gap / 2, y + 9, "key", { opacity: on })
        text(ctx, p, s, rps(b.value), x1, y + 9, { align: "right", color: qdrant ? p.star : p.label, opacity: on })

        // The track and the bar (the kit's bars, one row each so it can slide; its value column left out).
        const box = barH / 0.45
        bars(
          ctx,
          p,
          s,
          { x: x0, y: Math.round(y + 20) + barH / 2 - box / 2, w: width + 52, h: box },
          [{ label: "", value: value / MAX }],
          { highlight: qdrant ? 0 : undefined, labelWidth: 0 }
        )
      }

      row(
        ctx,
        p,
        s,
        [
          ["100 THREADS", p.label],
          ["HIGHER IS BETTER", p.label],
        ],
        pad,
        h - pad - 6
      )
    },
  }
}

export default function StyledBenchmark({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return (
    <>
      <StyledCanvas style={style} tone={tone} scene={drawing} />
      <p className="sr-only">
        Single node benchmark, dbpedia-openai-1M, June 2024 (qdrant.tech/benchmarks): requests per second with 100
        threads. {summary}
      </p>
    </>
  )
}
