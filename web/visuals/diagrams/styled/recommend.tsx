"use client"

import * as React from "react"

import { alpha, type Palette } from "../../scene"
import { connector, container, cycle, icon, measure, point, query, ring, step, text, type DiagramStyle } from "@qdrant/diagrams/kit"
import { gauss, hexCorners, ids, markBox, placeLabel, poly, type Box, type Pt } from "@qdrant/diagrams/lib"
import { rng } from "@qdrant/diagrams/rand"
import { AR, CLUSTERS, CYCLE, TOP, plan, type Plan } from "../recommend"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Recommendations in the kit (2026-12-01): the same recommend query as ../recommend.tsx (the average_vector strategy:
// target = avg(positive) + (avg(positive) - avg(negative)), then a nearest-neighbor search from it that leaves out the
// examples, computed for real), drawn in the page's style. The examples are plus and minus icons (Lucide), the averages
// outlined marks, the push a connector to the query at the target, the top 5 matched points in rings; the list is a
// container, its top result the key mark.

type State = {
  w: number
  h: number
  p: Palette
  still: boolean
  points: Pt[]
  cluster: number[]
  names: string[]
  n: number
  plan: Plan
}

// The items, as in the original's setup: five clusters and a scatter.
function items() {
  const rand = rng(77)
  const points: Pt[] = []
  const cluster: number[] = []
  CLUSTERS.forEach((c, n) => {
    for (let i = 0; i < 15; i++) {
      points.push({ x: c.x + gauss(rand) * 0.07, y: c.y + gauss(rand) * 0.07 })
      cluster.push(n)
    }
  })
  for (let i = 0; i < 34; i++) {
    points.push({ x: 0.04 + rand() * (AR - 0.08), y: 0.04 + rand() * 0.92 })
    cluster.push(-1)
  }
  return { points, cluster, names: ids(points.length, rand) }
}

// Fields that already draw lines over the frame; the space's own grid would fight them.
const LINED = new Set(["grid", "blueprint", "iso", "polar", "hex"])

// An average: an outlined mark (a hexagon in hexagon styles, a square otherwise), so it reads apart from the items.
function average(ctx: CanvasRenderingContext2D, p: Palette, s: DiagramStyle, at: Pt, color: string, opacity: number) {
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  if (s.point === "hex") {
    poly(ctx, hexCorners(at.x, at.y, 4.5))
    ctx.stroke()
  } else ctx.strokeRect(Math.round(at.x) - 3.5, Math.round(at.y) - 3.5, 7, 7)
  ctx.restore()
}

// A row of labels in their own colors, two spaces apart.
function labels(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  parts: [string, string][],
  x: number,
  y: number,
  opacity = 1
) {
  const gap = measure(ctx, p, s, "  ")
  let cursor = x
  for (const [value, color] of parts) {
    text(ctx, p, s, value, cursor, y, { color, opacity })
    cursor += measure(ctx, p, s, value) + gap
  }
}

function scene(s: DiagramStyle): StyledDraw<State> {
  // Lines inside the space run straight in every style, with the style's width, dash and glow.
  const straight: DiagramStyle = { ...s, connector: { ...s.connector, route: "straight" } }
  return {
    caption: "FIG. RECOMMEND, AVERAGE_VECTOR",
    setup: (w, h, p, still) => {
      const data = items()
      return { w, h, p, still, ...data, n: 0, plan: plan(data.points, data.cluster, 0) }
    },
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.plan = plan(st.points, st.cluster, c.n)
      }
      const { e, fade } = c
      const go = (start: number, length = 0.4) => step(e, start, length)
      const at = (start: number, length = 0.4) => go(start, length) * fade
      const { positive, negative, avgP, avgN, target, hits } = st.plan
      const wide = w >= 520

      // The space, right of the list on wide frames: the same frame and scale as the original.
      const m = wide ? 24 : 10
      const LW = 176
      const space: Box = wide
        ? { x: m + LW + 24, y: 24, w: w - 2 * m - LW - 24, h: h - 48 }
        : { x: m, y: 24, w: w - 2 * m, h: h - 28 }
      const inset = wide ? 24 : 8
      const scale = Math.min((space.w - inset) / AR, space.h - inset)
      const ox = space.x + (space.w - AR * scale) / 2
      const oy = space.y + (space.h - scale) / 2
      const px = (q: Pt): Pt => ({ x: ox + q.x * scale, y: oy + q.y * scale })

      if (!LINED.has(s.field)) {
        ctx.save()
        ctx.strokeStyle = p.grid
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let gx = 0; gx <= AR + 1e-6; gx += 0.25) {
          ctx.moveTo(Math.round(ox + gx * scale) + 0.5, oy)
          ctx.lineTo(Math.round(ox + gx * scale) + 0.5, oy + scale)
        }
        for (let gy = 0; gy <= 1 + 1e-6; gy += 0.25) {
          ctx.moveTo(ox, Math.round(oy + gy * scale) + 0.5)
          ctx.lineTo(ox + AR * scale, Math.round(oy + gy * scale) + 0.5)
        }
        ctx.stroke()
        ctx.restore()
      }

      const posOn = positive.map((_, r) => at(0.3 + r * 0.3, 0.3))
      const negOn = negative.map((_, r) => at(1.3 + r * 0.3, 0.3))
      const hitOn = hits.map((_, r) => at(4.1 + r * 0.3, 0.3))
      const examples = new Set([...positive, ...negative])
      const rankOf = new Map(hits.map(({ i }, r) => [i, r]))

      // Items: the recommendations light up; the examples give way to their signs.
      st.points.forEach((q, i) => {
        const { x, y } = px(q)
        if (examples.has(i)) {
          const r = positive.indexOf(i)
          const k = r >= 0 ? posOn[r]! : negOn[negative.indexOf(i)]!
          point(ctx, p, s, x, y, "quiet", { opacity: 1 - k })
          return
        }
        const r = rankOf.get(i)
        const lit = r === undefined ? 0 : hitOn[r]!
        if (lit < 1) point(ctx, p, s, x, y, "quiet", { opacity: 1 - lit })
        if (lit > 0) point(ctx, p, s, x, y, "match", { opacity: lit })
      })

      // The averages: dashed guides from the examples to each.
      const P = px(avgP)
      const N = px(avgN)
      const T = px(target)
      const avg = at(2.1, 0.5)
      if (avg > 0) {
        for (const [list, to] of [
          [positive, P],
          [negative, N],
        ] as const)
          for (const i of list)
            connector(ctx, p, straight, px(st.points[i]!), to, {
              emphasis: "quiet",
              dashed: true,
              head: false,
              opacity: avg,
            })
        average(ctx, p, s, P, p.star, avg)
        average(ctx, p, s, N, p.label, avg)
      }

      // The push: from avg(-) through avg(+), the same length again, to the target.
      const push = go(2.9, 0.7)
      if (push > 0) {
        connector(ctx, p, straight, N, P, {
          progress: Math.min(1, push * 2),
          dashed: true,
          head: false,
          opacity: fade,
        })
        connector(ctx, p, straight, P, T, { progress: Math.max(0, push * 2 - 1), emphasis: "path", opacity: fade, t })
      }

      // The search from the target: its nearest items that aren't examples.
      hits.forEach(({ i }, r) => {
        const k = go(4.1 + r * 0.3, 0.3)
        if (k <= 0) return
        const q = px(st.points[i]!)
        connector(ctx, p, straight, T, q, {
          progress: k,
          emphasis: r === 0 ? "path" : "line",
          head: false,
          opacity: fade * (r === 0 ? 1 : 0.85),
        })
        ring(ctx, p, s, q.x, q.y, false, hitOn[r]!)
      })
      query(ctx, p, s, T.x, T.y, t, at(3.7, 0.3))

      // The examples' signs, over the lines.
      positive.forEach((i, r) => {
        const q = px(st.points[i]!)
        icon(ctx, p, "plus", q.x, q.y, { size: 16, color: p.star, opacity: posOn[r] })
      })
      negative.forEach((i, r) => {
        const q = px(st.points[i]!)
        icon(ctx, p, "minus", q.x, q.y, { size: 16, color: p.label, opacity: negOn[r] })
      })

      // Labels, kept clear of the marks and of each other.
      const taken: Box[] = [
        ...[...positive, ...negative, ...hits.map(({ i }) => i)].map((i) => {
          const q = px(st.points[i]!)
          return markBox(q.x, q.y, 7)
        }),
        markBox(T.x, T.y, 12),
        markBox(P.x, P.y, 5),
        markBox(N.x, N.y, 5),
      ]
      const tag = (value: string, mark: Pt, away: Pt, color: string, opacity: number) => {
        if (opacity <= 0) return
        const spot = placeLabel(taken, mark.x, mark.y, measure(ctx, p, s, value), { w, h }, away)
        if (spot) text(ctx, p, s, value, spot.x, spot.y, { align: spot.align, color, opacity })
      }
      const awayFrom = (a: Pt, b: Pt) => ({ x: a.x - b.x || 1, y: a.y - b.y || -1 })
      hits.forEach(({ i }, r) => {
        const q = px(st.points[i]!)
        tag(String(r + 1), q, awayFrom(q, T), r === 0 ? p.star : p.label, hitOn[r]!)
      })
      tag("AVG +", P, awayFrom(P, N), p.star, posOn[positive.length - 1]!)
      tag("AVG −", N, awayFrom(N, P), p.label, negOn[negative.length - 1]!)

      if (!wide) {
        labels(
          ctx,
          p,
          s,
          [
            ["RECOMMEND", p.star],
            ["AVERAGE_VECTOR", p.label],
          ],
          m,
          14
        )
        return
      }

      // The list: the query's strategy and examples, then the top 5, in one container (rows where the original had
      // them).
      const x0 = m + 12
      const right = m + LW - 12
      container(ctx, p, s, { x: m, y: 26, w: LW, h: 336 }, { title: "RECOMMEND" })
      let y = 70
      text(ctx, p, s, "STRATEGY", x0, y)
      y += 20
      text(ctx, p, s, "AVERAGE_VECTOR", x0, y, { color: p.star })
      y += 30
      positive.forEach((i, r) => {
        labels(
          ctx,
          p,
          s,
          [
            ["+", p.star],
            [st.names[i]!, p.star],
            ["LIKED", p.label],
          ],
          x0,
          y,
          posOn[r]
        )
        y += 20
      })
      negative.forEach((i, r) => {
        labels(
          ctx,
          p,
          s,
          [
            ["-", p.label],
            [st.names[i]!, p.label],
            ["DISLIKED", p.label],
          ],
          x0,
          y,
          negOn[r]
        )
        y += 20
      })
      y += 18
      ctx.save()
      ctx.strokeStyle = alpha(p.line, 0.9)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(m + 1, y - 15.5)
      ctx.lineTo(m + LW - 1, y - 15.5)
      ctx.stroke()
      ctx.restore()
      labels(
        ctx,
        p,
        s,
        [
          [`TOP ${TOP}`, p.star],
          ["EUCLID", p.label],
        ],
        x0,
        y
      )
      y += 30
      hits.forEach(({ i, d }, r) => {
        const on = hitOn[r]!
        if (on > 0) {
          text(ctx, p, s, String(r + 1), x0, y, { opacity: on })
          if (r === 0) point(ctx, p, s, x0 + 18, y, "key", { opacity: on })
          text(ctx, p, s, st.names[i]!, x0 + 29, y, { color: r === 0 ? p.star : p.label, opacity: on })
          text(ctx, p, s, d.toFixed(3), right, y, { align: "right", opacity: on })
        }
        y += 20
      })
    },
  }
}

export default function StyledRecommend({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
