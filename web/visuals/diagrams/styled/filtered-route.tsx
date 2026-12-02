"use client"

import * as React from "react"

import { alpha, type Palette } from "../../scene"
import { CHECK, FADE, FILTER, HOLD, MATCH, MOVE, N, plan, type Search } from "../filtered-route"
import { chip, connector, graph, measure, point, query, reject, ring, text, SIZE, type DiagramStyle } from "@qdrant/diagrams/kit"
import { TAU, hexCorners, ids, poly } from "@qdrant/diagrams/lib"
import { clamp, ease, neighborGraph, rng, spread, type Point } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// One-stage filtering in the kit (2026-12-01): the same graph and search as ../filtered-route.tsx (a greedy search on
// a proximity graph that checks the payload filter as it goes, with extra edges between matching points, the way
// Qdrant's filterable HNSW index works), drawn in the page's style. The graph is the kit's graph, its hops the path;
// each step's checks are dashed connectors, family for a neighbor that matches and quiet for one skipped (crossed out
// with the kit's reject); matching points are the style's points, the rest hollow outlines of the same shape. The
// query is the kit's query, the result ringed with its readout chip.

type State = {
  w: number
  h: number
  p: Palette
  still: boolean
  box: { x: number; y: number; size: number }
  nodes: Point[]
  match: boolean[]
  adjacency: number[][]
  edges: [number, number][]
  extra: [number, number][]
  names: string[]
  entry: number
  cycle: number
  since: number
  search: Search
}

// The original's graph, built the same way: its own neighbor edges, plus payload edges between the matching points.
function build(w: number, h: number, p: Palette, still: boolean): State {
  const left = 28
  const box = { x: left, y: 52, size: h - 52 - 44 }
  const aspect = (w - left - 28) / box.size
  const rand = rng(23)
  const nodes = spread(N, aspect, 1, rand)
  const match = nodes.map(() => rand() < MATCH)
  const { adjacency: base, edges } = neighborGraph(nodes, 3)
  const members = nodes.map((_, i) => i).filter((i) => match[i])
  const sub = neighborGraph(
    members.map((i) => nodes[i]!),
    2
  )
  const have = new Set(edges.map(([a, b]) => `${a}-${b}`))
  const extra: [number, number][] = []
  const adjacency = base.map((list) => [...list])
  for (const [a, b] of sub.edges) {
    const i = members[a]!
    const j = members[b]!
    const key = i < j ? `${i}-${j}` : `${j}-${i}`
    if (have.has(key)) continue
    extra.push([i, j])
    adjacency[i]!.push(j)
    adjacency[j]!.push(i)
  }
  let entry = members[0]!
  for (const i of members) if (nodes[i]!.x + nodes[i]!.y < nodes[entry]!.x + nodes[entry]!.y) entry = i
  const graphOf = { nodes, match, adjacency, entry }
  return {
    w,
    h,
    p,
    still,
    box,
    ...graphOf,
    edges,
    extra,
    names: ids(N, rand),
    cycle: 0,
    since: 0,
    search: plan(graphOf, aspect, 0),
  }
}

// A point that fails the filter: the outline of the style's point shape (the kit's points are filled).
function hollow(ctx: CanvasRenderingContext2D, p: Palette, s: DiagramStyle, x: number, y: number, r: number) {
  ctx.save()
  ctx.strokeStyle = alpha(p.dim, 0.9)
  ctx.lineWidth = 1
  ctx.beginPath()
  if (s.point === "hex") poly(ctx, hexCorners(x, y, r * 1.2))
  else if (s.point === "square") ctx.rect(x - r, y - r, r * 2, r * 2)
  else if (s.point === "diamond")
    poly(ctx, [
      { x, y: y - r * 1.3 },
      { x: x + r * 1.3, y },
      { x, y: y + r * 1.3 },
      { x: x - r * 1.3, y },
    ])
  else ctx.arc(x, y, r, 0, TAU)
  ctx.stroke()
  ctx.restore()
}

function scene(s: DiagramStyle): StyledDraw<State> {
  // Checks run straight from a point to its neighbor, whatever the style's route: they're a graph's edges.
  const straight: DiagramStyle = { ...s, connector: { ...s.connector, route: "straight" } }
  return {
    caption: "FIG. ONE-STAGE FILTERING",
    setup: build,
    draw(ctx, st, t) {
      const { p, w, h, nodes, match, box } = st
      let elapsed = t - st.since
      if (elapsed > st.search.length + HOLD + FADE) {
        st.cycle += 1
        st.since = t
        st.search = plan(st, (w - box.x - 28) / box.size, st.cycle)
        elapsed = 0
      }
      if (st.still) elapsed = st.search.length + 1
      const { steps, query: target0, target } = st.search
      const fade = 1 - clamp((elapsed - st.search.length - HOLD) / FADE)
      const at = (q: Point) => ({ x: box.x + q.x * box.size, y: box.y + q.y * box.size })
      const d = (i: number) => Math.hypot(nodes[i]!.x - target0.x, nodes[i]!.y - target0.y)
      const pts = nodes.map(at)

      // The filter, top left.
      chip(ctx, p, s, [[FILTER[0], p.label], FILTER[1]], 28, 24)

      // The graph's own edges, then the payload edges between matching points, in the family.
      graph(ctx, p, s, pts, st.edges)
      ctx.save()
      ctx.strokeStyle = alpha(p.glow, 0.32)
      ctx.lineWidth = s.connector.width
      if (s.connector.dash) ctx.setLineDash(s.connector.dash)
      ctx.beginPath()
      for (const [i, j] of st.extra) {
        ctx.moveTo(pts[i]!.x, pts[i]!.y)
        ctx.lineTo(pts[j]!.x, pts[j]!.y)
      }
      ctx.stroke()
      ctx.restore()

      // Checks: bright while a step makes them, then faint. Neighbors that fail the filter are skipped.
      const visited = new Set([st.entry])
      const checked = new Set<number>()
      for (const item of steps) {
        const k = (elapsed - item.start) / CHECK
        if (k <= 0) continue
        const live = k < 1
        const from = pts[item.from]!
        for (const n of item.candidates) {
          connector(ctx, p, straight, from, pts[n]!, {
            progress: live ? ease(k * 1.4) : 1,
            emphasis: match[n] ? "line" : "quiet",
            dashed: true,
            head: false,
            opacity: (match[n] ? (live ? 1 : 0.3) : live ? 0.67 : 0.2) * fade,
          })
          checked.add(n)
        }
        if (item.to !== item.from && elapsed >= item.start + CHECK + MOVE) visited.add(item.to)
      }

      // Hops: the graph's path, one hop at a time as the search makes it.
      const moves = steps.filter((item) => item.to !== item.from)
      const path = [st.entry, ...moves.map((item) => item.to)]
      const hops = moves.reduce((sum, item) => sum + ease((elapsed - item.start - CHECK) / MOVE), 0)
      if (moves.length > 0) graph(ctx, p, s, pts, [], { path, progress: hops / moves.length, opacity: fade })

      // Points: matching ones in the style's shape, the rest hollow; visited ones matched; a checked neighbor that
      // matches is ringed, a skipped one crossed out.
      pts.forEach(({ x, y }, i) => {
        const on = visited.has(i)
        if (match[i])
          point(ctx, p, s, x, y, on ? "match" : "quiet", {
            size: on ? 3.2 / SIZE.match : 2.2 / SIZE.point,
            opacity: on ? Math.max(0.35, fade) : 1,
          })
        else hollow(ctx, p, s, x, y, 2.4)
        if (!checked.has(i) || on) return
        if (match[i]) ring(ctx, p, s, x, y, false, 0.5 * fade)
        else reject(ctx, p, { x, y }, { opacity: 0.8 * fade })
      })
      const entry = pts[st.entry]!
      text(ctx, p, s, "ENTRY", entry.x + 8, entry.y - 10)

      const q = at(target0)
      query(ctx, p, s, q.x, q.y, t)

      // The result, then its readout: it already matches the filter.
      const done = clamp((elapsed - st.search.length) / 0.3) * fade
      if (done > 0) {
        const { x, y } = pts[target]!
        ring(ctx, p, s, x, y, false, done)
        const parts: (string | [string, string])[] = [st.names[target]!, [d(target).toFixed(3), p.label], "MATCHES"]
        const width =
          measure(ctx, p, s, parts.map((part) => (typeof part === "string" ? part : part[0])).join("  ")) + 28
        const left = x + 14 + width < w - 8 ? x + 14 : x - 14 - width
        chip(ctx, p, s, parts, clamp(left, 8, w - width - 8), Math.min(Math.max(y + 22, 60), h - 56), {
          opacity: done,
        })
      }

      // The legend and the count, along the bottom, each label on its mark's line.
      const y = h - 20
      let cursor = 32
      const item = (mark: (x: number) => number, value: string) => {
        const lx = cursor + mark(cursor)
        text(ctx, p, s, value, lx, y)
        cursor = lx + measure(ctx, p, s, value) + 26
      }
      item((x) => {
        point(ctx, p, s, x, y, "quiet", { size: 2.2 / SIZE.point })
        return 10
      }, "MATCHES")
      item((x) => {
        hollow(ctx, p, s, x, y, 2.4)
        return 10
      }, "NO MATCH")
      item((x) => {
        ctx.save()
        ctx.strokeStyle = alpha(p.glow, 0.6)
        ctx.lineWidth = s.connector.width
        if (s.connector.dash) ctx.setLineDash(s.connector.dash)
        ctx.beginPath()
        ctx.moveTo(x - 4, y)
        ctx.lineTo(x + 14, y)
        ctx.stroke()
        ctx.restore()
        return 22
      }, "PAYLOAD EDGE")
      const count = `${st.search.evals} CHECKED  ${st.search.skipped} SKIPPED`
      const countX = w - 28 - measure(ctx, p, s, count)
      if (w >= 520 && done > 0 && countX > cursor - 10) text(ctx, p, s, count, countX, y, { opacity: done })
    },
  }
}

export default function StyledFilteredRoute({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
