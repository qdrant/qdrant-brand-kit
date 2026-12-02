"use client"

import * as React from "react"

import { alpha, type Palette } from "../../scene"
import { ARRIVALS, AR, CENTERS, CYCLE, EVERY, FIRST, K, THRESHOLD, arrive, type Arrival } from "../anomaly"
import {
  axis,
  chip,
  cycle,
  measure,
  point,
  query,
  ring,
  setGlow,
  step,
  text,
  threshold,
  type DiagramStyle,
} from "@qdrant/diagrams/kit"
import { gauss, type Box, type Pt } from "@qdrant/diagrams/lib"
import { rng } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Anomaly detection in the kit (2026-12-01): the same arrivals as ../anomaly.tsx (each new item searches its 3 nearest
// neighbors in the baseline; past the threshold on their mean distance it's flagged, otherwise it joins the
// baseline; distances computed for real), drawn in the page's style. Each arrival is the query while it's measured,
// lines to its neighbors, a readout chip, then a quiet point, or the key mark in a ring when it's the anomaly; the
// chart below has an axis, the kit's threshold and a bar per arrival.

type State = {
  w: number
  h: number
  p: Palette
  still: boolean
  baseline: Pt[]
  n: number
  arrivals: Arrival[]
}

// The baseline, as in the original's setup: three clusters of normal data.
function baseline() {
  const rand = rng(64)
  const out: Pt[] = []
  CENTERS.forEach((c) => {
    for (let i = 0; i < 40; i++) out.push({ x: c.x + gauss(rand) * 0.14, y: c.y + gauss(rand) * 0.11 })
  })
  return out
}

// A row of labels in their own colors, two spaces apart, aligned as a whole.
function labels(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  parts: [string, string][],
  x: number,
  y: number,
  align: "left" | "right" = "left"
) {
  const gap = measure(ctx, p, s, "  ")
  const widths = parts.map(([value]) => measure(ctx, p, s, value))
  let cursor = align === "right" ? x - widths.reduce((a, b) => a + b, 0) - gap * (parts.length - 1) : x
  parts.forEach(([value, color], i) => {
    text(ctx, p, s, value, cursor, y, { color })
    cursor += widths[i]! + gap
  })
}

// A line from an arrival toward a neighbor, drawn in up to k: the style's line width, dash and glow, in the family,
// or amaranth once the arrival is flagged (the kit's connectors have no key color, and these must run straight).
function reach(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  a: Pt,
  b: Pt,
  k: number,
  color: string,
  opacity: number
) {
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.strokeStyle = color
  ctx.lineWidth = s.connector.width
  ctx.lineCap = "round"
  if (s.connector.dash) ctx.setLineDash(s.connector.dash)
  setGlow(ctx, p, s, color, 0.5)
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k)
  ctx.stroke()
  ctx.restore()
}

// A bar in the chart: 8px wide, its top corners in the style's radius.
function bar(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  bottom: number,
  color: string,
  opacity: number
) {
  const r = Math.min(2, s.radius)
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.fillStyle = color
  setGlow(ctx, p, s, color, 0.5)
  ctx.beginPath()
  ctx.roundRect(Math.round(x - 4), y, 8, bottom - y, [r, r, 0, 0])
  ctx.fill()
  ctx.restore()
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: `FIG. ANOMALY DETECTION, KNN ${K}`,
    setup: (w, h, p, still) => {
      const points = baseline()
      return { w, h, p, still, baseline: points, n: 0, arrivals: arrive(points, 0) }
    },
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.arrivals = arrive(st.baseline, c.n)
      }
      const { e, fade } = c
      const wide = w >= 520

      // The same layout as the original: the space above, the chart of distances below.
      const m = wide ? 24 : 10
      const chartH = wide ? 64 : 34
      const field: Box = { x: m, y: wide ? 52 : 26, w: w - 2 * m, h: 0 }
      const chart: Box = { x: m, y: h - (wide ? 20 : 10) - chartH, w: w - 2 * m, h: chartH }
      field.h = chart.y - (wide ? 20 : 10) - field.y
      const scale = Math.min(field.w / AR, field.h)
      const ox = field.x + (field.w - AR * scale) / 2
      const oy = field.y + (field.h - scale) / 2
      const px = (q: Pt): Pt => ({ x: ox + q.x * scale, y: oy + q.y * scale })

      // Header.
      if (wide) {
        const count = `BASELINE  ${st.baseline.length} POINTS`
        labels(
          ctx,
          p,
          s,
          [
            ["BASELINE", p.star],
            [`${st.baseline.length} POINTS`, p.label],
          ],
          m,
          24
        )
        labels(
          ctx,
          p,
          s,
          [
            [`KNN ${K}`, p.star],
            ["MEAN DISTANCE", p.label],
          ],
          m + measure(ctx, p, s, count) + 32,
          24
        )
      }
      labels(
        ctx,
        p,
        s,
        [
          ["THRESHOLD", p.label],
          [THRESHOLD.toFixed(2), p.star],
        ],
        w - m,
        wide ? 24 : 14,
        "right"
      )
      if (!wide) text(ctx, p, s, `KNN ${K}`, m, 14, { color: p.star })

      // The baseline, with the normal arrivals that have joined it.
      for (const q of st.baseline) {
        const { x, y } = px(q)
        point(ctx, p, s, x, y, "quiet")
      }

      // The chart: its axis, and a bar per arrival (the threshold goes over them, below).
      const slot = Math.min(chart.w / ARRIVALS, wide ? 96 : 48)
      const top = THRESHOLD * 3.4
      const bottom = chart.y + chart.h
      const barY = (v: number) => bottom - (Math.min(v, top) / top) * chart.h
      axis(ctx, p, s, chart.x, chart.x + chart.w, bottom, [])
      if (wide) text(ctx, p, s, "DISTANCE", chart.x, chart.y - 2)

      const joined = st.arrivals.filter((b) => !b.anomaly)
      st.arrivals.forEach((a, n) => {
        const local = e - (FIRST + n * EVERY)
        if (local < 0) return
        const show = step(local, 0, 0.25) * fade
        const k = step(local, 0.2, 0.35)
        const measured = step(local, 0.5, 0.3) * fade
        const settle = step(local, 1.1, 0.3)
        const q = px(a.at)
        const anomaly = a.anomaly

        // Lines to the k nearest neighbors, which fade once a normal item has joined.
        const lines = k * fade * (anomaly ? 1 - 0.5 * settle : 1 - settle)
        if (lines > 0)
          a.hits.forEach(({ i }) => {
            const to = i < st.baseline.length ? st.baseline[i]! : joined[i - st.baseline.length]?.at
            if (!to) return
            const color = anomaly && settle > 0.5 ? p.accent : alpha(p.glow, 0.85)
            reach(ctx, p, s, q, px(to), k, color, 0.85 * lines)
          })

        // The item: the query while it's measured, then a point in the baseline, or the flagged anomaly.
        query(ctx, p, s, q.x, q.y, t, show * (1 - settle))
        if (anomaly) {
          point(ctx, p, s, q.x, q.y, "key", { opacity: settle * fade })
          ring(ctx, p, s, q.x, q.y, true, settle * fade)
        } else point(ctx, p, s, q.x, q.y, "quiet", { opacity: settle * fade })

        // The measured distance next to it, kept for an anomaly.
        const label = measured * (anomaly ? 1 : 1 - settle)
        if (label > 0) {
          const right = q.x < w - 150
          const value = a.score.toFixed(3)
          const parts: (string | [string, string])[] =
            anomaly && settle > 0.5 && wide ? [["ANOMALY", p.accent], value] : [value]
          chip(ctx, p, s, parts, right ? q.x + 14 : q.x - 14, q.y - 18, {
            opacity: label,
            align: right ? "left" : "right",
            mark: anomaly && settle > 0 ? p.accent : undefined,
          })
        }

        // Its bar in the chart.
        if (measured > 0)
          bar(
            ctx,
            p,
            s,
            chart.x + n * slot + slot / 2,
            barY(a.score * measured),
            bottom,
            anomaly ? p.accent : alpha(p.glow, 0.9),
            measured
          )
      })

      threshold(ctx, p, s, chart, Math.min(THRESHOLD, top) / top, wide ? "THRESHOLD" : "")
    },
  }
}

export default function StyledAnomaly({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
