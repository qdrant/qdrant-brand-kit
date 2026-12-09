"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { chip, connector, point, query, ring, text, SIZE, type DiagramStyle } from "@qdrant/diagrams/kit"
import { dist3, gauss, ids, nearest, project, turn, type V3 } from "@qdrant/diagrams/lib"
import { CLUSTERS, CYCLE, FLOOR, HALF, K, PER, QUERIES, type Search } from "../projector"
import { clamp, rng } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// The embedding projector in the kit (2026-12-01): the same cloud, turn and searches as ../projector.tsx (280 points
// in five clusters, a query every 6.5s and its 6 nearest neighbors computed in 3D), drawn in the page's style. The
// points are the style's points, the query its query mark, the neighbors ringed; the nearest one is the key mark,
// its line the path that matters. The floor grid and the axes are drawn here in the style's neutrals (the kit has no
// 3D part); the lines to the neighbors and the axes are the style's connectors, kept straight: they are distances.

type State = {
  w: number
  h: number
  p: Palette
  still: boolean
  points: V3[]
  centers: V3[]
  names: string[]
  searches: Search[]
}

// The same data as the original's setup (the same seed and steps).
function make(): Pick<State, "points" | "centers" | "names" | "searches"> {
  const rand = rng(41)
  const centers: V3[] = Array.from({ length: CLUSTERS }, (_, c) => {
    const y = 0.8 - (c / (CLUSTERS - 1)) * 1.6
    const r = Math.sqrt(1 - y * y)
    const a = c * 2.4 + 0.6
    return [Math.cos(a) * r * 0.62, y * 0.55, Math.sin(a) * r * 0.62]
  })
  const points: V3[] = []
  centers.forEach((c, n) => {
    const spread = 0.09 + 0.05 * (n % 2)
    for (let i = 0; i < PER; i++)
      points.push([c[0] + gauss(rand) * spread, c[1] + gauss(rand) * spread, c[2] + gauss(rand) * spread])
  })
  const searches = Array.from({ length: QUERIES }, (_, n) => {
    const c = centers[(n * 2) % CLUSTERS]!
    const q: V3 = [c[0] + gauss(rand) * 0.1, c[1] + gauss(rand) * 0.1, c[2] + gauss(rand) * 0.1]
    return { q, hits: nearest(points, (v) => dist3(v, q), K) }
  })
  return { points, centers, names: ids(points.length, rand), searches }
}

function scene(s: DiagramStyle): StyledDraw<State> {
  // The style's connectors, straight: a line in a vector space is a distance, not a route.
  const straight: DiagramStyle = { ...s, connector: { ...s.connector, route: "straight" } }
  return {
    caption: "FIG. EMBEDDING PROJECTOR, KNN",
    setup: (w, h, p, still) => ({ w, h, p, still, ...make() }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const time = st.still ? CYCLE * 0.62 : t
      const yaw = time * 0.16 + 0.4
      const pitch = 0.42
      const scale = Math.min(w * 0.26, h * 0.3)
      const cx = w >= 560 ? w * 0.58 : w * 0.5
      const cy = h * 0.46
      const at = (v: V3) => project(turn(v, yaw, pitch), cx, cy, scale, 4.5)

      // The floor: a grid under the cloud in the faintest neutral, and its edge (the family's in a blueprint field).
      ctx.save()
      ctx.lineWidth = 1
      ctx.strokeStyle = p.grid
      ctx.beginPath()
      for (let i = 1; i < 6; i++) {
        const f = -HALF + (i / 6) * HALF * 2
        for (const [a, b] of [
          [at([f, FLOOR, -HALF]), at([f, FLOOR, HALF])],
          [at([-HALF, FLOOR, f]), at([HALF, FLOOR, f])],
        ]) {
          if (!a || !b) continue
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        }
      }
      ctx.stroke()
      ctx.strokeStyle = s.field === "blueprint" ? p.glow : p.line
      ctx.globalAlpha = s.field === "blueprint" ? 0.55 : 1
      ctx.beginPath()
      ;(
        [
          [-HALF, -HALF],
          [HALF, -HALF],
          [HALF, HALF],
          [-HALF, HALF],
        ] as const
      ).forEach(([vx, vz], i) => {
        const { x, y } = at([vx, FLOOR, vz])
        if (i) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      })
      ctx.closePath()
      ctx.stroke()
      ctx.restore()

      // Axes from the origin: quiet guides.
      const origin = at([0, 0, 0])
      for (const [v, name] of [
        [[0.7, 0, 0], "X"],
        [[0, 0.7, 0], "Y"],
        [[0, 0, 0.7], "Z"],
      ] as const) {
        const end = at(v as V3)
        connector(ctx, p, straight, origin, end, { emphasis: "quiet", head: false, opacity: 0.8 })
        text(ctx, p, s, name, end.x + 6, end.y - 6, { opacity: 0.8 })
      }

      // The search on this cycle.
      const n = Math.floor(time / CYCLE)
      const u = (time % CYCLE) / CYCLE
      const search = st.searches[n % QUERIES]!
      const out = clamp((1 - u) / 0.08)
      const show = clamp(u / 0.06) * out
      const on = search.hits.map((_, rank) => clamp((u - 0.1 - rank * 0.05) / 0.04) * out)
      const rankOf = new Map(search.hits.map(({ i }, rank) => [i, rank]))

      // Points, back to front: nearer ones larger and brighter; the neighbors matched as they're found.
      const projected = st.points.map((v, i) => ({ ...at(v), i })).sort((a, b) => a.z - b.z)
      for (const { x, y, z, k, i } of projected) {
        const rank = rankOf.get(i)
        const lit = rank === undefined ? 0 : on[rank]!
        const opacity = Math.min(1, 0.25 + 0.75 * clamp((z + 1) / 2) + lit)
        if (lit > 0) point(ctx, p, s, x, y, "match", { opacity, size: (1.1 * k + lit * 0.9) / SIZE.match })
        else point(ctx, p, s, x, y, "quiet", { opacity: opacity / 0.7, size: (1.1 * k) / SIZE.point })
      }

      // Cluster labels, above each cluster.
      st.centers.forEach((c, i) => {
        const { x, y } = at(c)
        text(ctx, p, s, `C${i + 1}`, x, y - scale * 0.32, { align: "center", opacity: 0.55 })
      })

      // The query: a stem to the floor, lines to its neighbors (the nearest the path that matters), and its mark.
      if (show > 0) {
        const q = at(search.q)
        const foot = at([search.q[0], FLOOR, search.q[2]])
        connector(ctx, p, straight, q, foot, { emphasis: "quiet", dashed: true, head: false, opacity: show })
        ctx.save()
        ctx.globalAlpha = show
        ctx.strokeStyle = p.line
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(foot.x - 4, foot.y)
        ctx.lineTo(foot.x + 4, foot.y)
        ctx.stroke()
        ctx.restore()
        search.hits.forEach(({ i }, rank) => {
          const k = on[rank]!
          if (k <= 0) return
          const hit = at(st.points[i]!)
          connector(ctx, p, straight, q, hit, {
            emphasis: rank === 0 ? "path" : "line",
            head: false,
            opacity: k,
            t,
          })
          ring(ctx, p, s, hit.x, hit.y, rank === 0, k)
          text(ctx, p, s, String(rank + 1), hit.x + 9, hit.y - 9, { opacity: k * 0.9, halo: true })
        })
        query(ctx, p, s, q.x, q.y, t, show)
      }

      // The ranked list, top left.
      if (w >= 560) {
        const [qx, qy, qz] = search.q
        text(ctx, p, s, `QUERY  ${qx.toFixed(2)}  ${qy.toFixed(2)}  ${qz.toFixed(2)}`, 24, 32, {
          color: p.star,
          opacity: show,
        })
        search.hits.forEach(({ i, d }, rank) =>
          text(ctx, p, s, `${rank + 1}  ${st.names[i]}  ${d.toFixed(3)}`, 24, 58 + rank * 18, {
            color: rank === 0 ? p.star : p.label,
            opacity: on[rank],
          })
        )
      }
      chip(ctx, p, s, [`KNN ${K} / ${st.points.length}`, ["L2  DIM 3", p.label]], 24, h - 28)
    },
  }
}

export default function StyledProjector({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
