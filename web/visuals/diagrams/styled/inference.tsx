"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import {
  brace,
  chip,
  connector,
  container,
  cycle,
  heatmap,
  measure,
  point,
  port,
  ring,
  text,
  vectorBars,
  SIZE,
  type DiagramStyle,
} from "@qdrant/diagrams/kit"
import { CYCLE, MODELS, QUERY, TOP, make, type Run } from "../inference"
import type { Box, Pt } from "@qdrant/diagrams/lib"
import { clamp, ease } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Native Cloud Inference in the kit (2026-12-01): the same round trip as ../inference.tsx (raw text or an image in,
// embedded in the cluster by a hosted model, then searched, in one request; text and an image take turns), drawn in
// the page's style. Qdrant Cloud is a container in the style's material, lit while it works; the input, the steps
// inside and the results are joined by the style's connectors, with ports on the container's edge; the text is a
// chip, the image a heatmap of its pixels, the vector the kit's bars, the search the style's points and rings, and
// the round trip a brace. The top result is the key mark.

type State = { w: number; h: number; p: Palette; still: boolean; n: number; run: Run }

// A chip's width before it's drawn, for the layout (the same sum as the kit's chip()).
function chipWidth(ctx: CanvasRenderingContext2D, p: Palette, s: DiagramStyle, value: string) {
  const pad = s.chip === "ink" || s.chip === "underline" ? 0 : s.chip === "bracket" ? 12 : SIZE.chipPad
  return Math.ceil(measure(ctx, p, s, value)) + pad * 2 + (s.chip === "tab" ? 4 : 0)
}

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
  text(ctx, p, s, value, x, y, { align: "right", color: o.color, opacity: o.opacity })
}

// The image input: its pixels as a heatmap in the family, framed by a hairline (drawn here: the kit has no frame).
function picture(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  cell: number,
  values: number[],
  opacity: number
) {
  const grid = Array.from({ length: 4 }, (_, r) => values.slice(r * 6, r * 6 + 6))
  heatmap(ctx, p, s, x + 1, y + 1, grid, { cell: cell - 1, gap: 1, opacity })
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.strokeStyle = p.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(Math.round(x) + 0.5, Math.round(y) + 0.5, cell * 6, cell * 4, Math.min(2, s.radius))
  ctx.stroke()
  ctx.restore()
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. CLOUD INFERENCE, ONE REQUEST",
    setup: (w, h, p, still) => ({ w, h, p, still, n: 0, run: make(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.run = make(c.n)
      }
      const e = c.e
      const fade = clamp(e / 0.5) * c.fade
      const { image, vector, pixels, points, nearest, results } = st.run
      const wide = w >= 700
      const values = wide ? vector : vector.slice(0, 10)

      // The stages, in time.
      const sent = ease((e - 0.6) / 0.6)
      const embedding = clamp((e - 1.2) / 0.3)
      const bars = clamp((e - 1.6) / 1)
      const toSearch = ease((e - 2.6) / 0.4)
      const searched = clamp((e - 3) / 0.5)
      const back = ease((e - 3.6) / 0.4)
      const done = clamp((e - 4.6) / 0.4)

      const pad = Math.round(clamp(w * 0.04, 12, 28))
      const x0 = pad
      const x1 = w - pad
      const chipW = chipWidth(ctx, p, s, QUERY)
      const model = MODELS[image ? 1 : 0]
      const textOn = (image ? 0.4 : 1) * fade
      const imageOn = (image ? 1 : 0.4) * fade
      const flow = { opacity: fade, t, emphasis: "line" } as const

      // ONE REQUEST: a brace over the whole round trip (in a narrow frame, the container's title row says it).
      const by = pad + 6
      if (wide) {
        brace(ctx, p, s, { x: x0, y: by + 8 }, { x: x1, y: by + 8 }, "", { side: -1, depth: 8, opacity: fade })
        text(ctx, p, s, "ONE REQUEST", w / 2, by - 15, {
          align: "center",
          color: done > 0 ? p.bright : p.star,
          opacity: fade,
        })
      }

      // Points in the container: the model, the vector and the search.
      let embedAt: Pt
      let vectorAt: Pt
      let searchAt: Pt
      let resultsAt: Pt
      let cloud: Box
      let cluster: Box
      // The kit's vector bars: 3px wide, 5px apart.
      const vw = values.length * 5
      let input: Pt

      if (wide) {
        const colIn = Math.max(chipW, 6 * 12)
        const colOut = 132
        const gap = clamp((w - 2 * pad - colIn - colOut - 256) / 2, 36, 64)
        const top = by + 30
        cloud = { x: x0 + colIn + gap, y: top, w: 0, h: h - pad - top }
        cloud.w = x1 - colOut - gap - cloud.x
        const ix = cloud.x + 16
        const ey = cloud.y + cloud.h * 0.27
        embedAt = { x: ix, y: ey }
        vectorAt = { x: ix, y: cloud.y + cloud.h * 0.53 }
        searchAt = { x: ix, y: cloud.y + cloud.h * 0.79 }
        resultsAt = { x: x1 - colOut, y: searchAt.y }
        cluster = { x: ix + 76, y: searchAt.y - 22, w: cloud.x + cloud.w - 16 - (ix + 76), h: 44 }
        input = { x: cloud.x, y: ey }

        // The inputs: text, level with the model, and an image below it.
        text(ctx, p, s, "TEXT", x0, ey - 26, { opacity: fade })
        chip(ctx, p, s, [QUERY], x0, ey, { opacity: textOn })
        const iy = ey + 44
        text(ctx, p, s, "IMAGE", x0, iy, { opacity: fade })
        picture(ctx, p, s, x0, iy + 14, 12, pixels, imageOn)
        if (image) {
          // Level past the text input, then up into the container.
          const ax = x0 + 72 + 6
          const bx = x0 + colIn + 6
          if (bx - ax >= 1)
            connector(
              ctx,
              p,
              s,
              { x: ax, y: iy + 38 },
              { x: bx, y: iy + 38 },
              {
                ...flow,
                progress: clamp(sent * 2),
                head: false,
              }
            )
          connector(ctx, p, s, { x: bx, y: iy + 38 }, input, { ...flow, progress: clamp(sent * 2 - 1) })
        } else connector(ctx, p, s, { x: x0 + chipW + 6, y: ey }, input, { ...flow, progress: sent })
      } else {
        const BOX = 84
        const fixed = 24 + 14 + BOX + 14 + 24
        const g = clamp((h - 2 * pad - fixed) / 4, 0, 20)
        const iy = Math.round((h - fixed - 2 * g) / 2) + 12
        const top = iy + 12 + 14 + g
        cloud = { x: x0, y: top, w: x1 - x0, h: BOX }
        const ix = cloud.x + 12
        embedAt = { x: ix, y: top + 44 }
        vectorAt = { x: ix, y: top + 68 }
        searchAt = { x: ix + vw + 30, y: top + 68 }
        const sx = searchAt.x + measure(ctx, p, s, "SEARCH") + 14
        cluster = { x: sx, y: top + 58, w: Math.max(24, cloud.x + cloud.w - 14 - sx), h: 20 }
        resultsAt = { x: x0, y: top + BOX + 14 + g + 12 }

        // The inputs above the container: both when they fit, or the one sent.
        const px = x0 + chipW + 12
        const both = px + 36 + 8 + measure(ctx, p, s, "IMAGE") <= x1
        const ix0 = both ? px : x0
        if (both || !image) chip(ctx, p, s, [QUERY], x0, iy, { opacity: textOn })
        if (both || image) {
          picture(ctx, p, s, ix0, iy - 12, 6, pixels, imageOn)
          text(ctx, p, s, "IMAGE", ix0 + 36 + 8, iy, { opacity: fade })
        }
        const from = image ? ix0 + 18 : x0 + 24
        input = { x: from, y: top }
        connector(ctx, p, s, { x: from, y: iy + 13 }, { x: from, y: top - 2 }, { ...flow, progress: sent, axis: "y" })
      }

      // Qdrant Cloud: embed, then search; lit while the request is inside.
      container(ctx, p, s, cloud, { title: "QDRANT CLOUD", lit: embedding * (1 - back) * fade, opacity: fade })
      if (!wide) aside(ctx, p, s, cloud, "ONE REQUEST", { color: done > 0 ? p.bright : p.label, opacity: fade })
      port(ctx, p, s, input.x, input.y, sent >= 1 ? fade : 0)
      text(ctx, p, s, "EMBED", embedAt.x, embedAt.y, { color: p.star, opacity: fade })
      const mx = embedAt.x + (wide ? 64 : 52)
      chip(ctx, p, s, [[model, embedding > 0 ? p.bright : p.star]], mx, embedAt.y, { opacity: fade })

      // The vector, value by value.
      const vx = wide ? mx : vectorAt.x
      if (wide) text(ctx, p, s, "VECTOR", vectorAt.x, vectorAt.y, { opacity: fade })
      vectorBars(ctx, p, s, vx, vectorAt.y, values, { height: wide ? 28 : 18, progress: bars, opacity: fade })
      if (wide) {
        connector(
          ctx,
          p,
          s,
          { x: mx + 12, y: embedAt.y + 15 },
          { x: mx + 12, y: vectorAt.y - 18 },
          {
            ...flow,
            progress: embedding,
            axis: "y",
          }
        )
        connector(
          ctx,
          p,
          s,
          { x: mx + 12, y: vectorAt.y + 18 },
          { x: mx + 12, y: searchAt.y - 14 },
          {
            ...flow,
            progress: toSearch,
            axis: "y",
          }
        )
      } else {
        const ax = vx + vw + 6
        connector(ctx, p, s, { x: ax, y: vectorAt.y }, { x: ax + 16, y: vectorAt.y }, { ...flow, progress: toSearch })
      }

      // The search: the points nearest the query vector light up.
      text(ctx, p, s, "SEARCH", searchAt.x, searchAt.y, { color: toSearch >= 1 ? p.bright : p.star, opacity: fade })
      points.forEach((pt, i) => {
        const x = cluster.x + pt.x * cluster.w
        const y = cluster.y + pt.y * cluster.h
        const hit = nearest.indexOf(i)
        const on = hit >= 0 ? clamp(searched * TOP - hit) : 0
        if (on > 0) {
          point(ctx, p, s, x, y, "match", { opacity: fade, size: wide ? 1.15 : 1.6 })
          if (wide) ring(ctx, p, s, x, y, false, on * fade)
        } else point(ctx, p, s, x, y, "quiet", { opacity: fade, size: 1.4 })
      })

      // The results, back in the same response; the top one the key mark.
      const digits = wide ? 3 : 2
      if (wide) {
        const a = { x: cloud.x + cloud.w, y: resultsAt.y }
        connector(ctx, p, s, a, { x: resultsAt.x - 8, y: resultsAt.y }, { ...flow, progress: back })
        port(ctx, p, s, a.x, a.y, back >= 1 ? fade : 0)
        text(ctx, p, s, `TOP ${TOP}`, resultsAt.x, resultsAt.y - 56, { color: p.star, opacity: fade })
        results.forEach((r, i) => {
          const on = clamp((e - 4 - i * 0.15) / 0.3) * fade
          chip(ctx, p, s, [r.id, [r.score.toFixed(digits), p.label]], resultsAt.x, resultsAt.y + (i - 1) * 30, {
            opacity: on,
            mark: i === 0 ? p.accent : undefined,
          })
        })
      } else {
        const a = { x: x0 + 24, y: cloud.y + cloud.h }
        connector(ctx, p, s, a, { x: a.x, y: resultsAt.y - 14 }, { ...flow, progress: back, axis: "y" })
        port(ctx, p, s, a.x, a.y, back >= 1 ? fade : 0)
        // Scores when they fit; ids alone in the narrowest frames.
        const scored = x1 - x0 >= 3 * measure(ctx, p, s, "#0000  0.00") + 13 + 3 * 16 + 12
        let cx = x0
        results.forEach((r, i) => {
          const on = clamp((e - 4 - i * 0.15) / 0.3) * fade
          cx +=
            chip(ctx, p, s, scored ? [r.id, [r.score.toFixed(digits), p.label]] : [r.id], cx, resultsAt.y, {
              opacity: on,
              mark: i === 0 ? p.accent : undefined,
            }) + 6
        })
      }
    },
  }
}

export default function StyledInference({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
