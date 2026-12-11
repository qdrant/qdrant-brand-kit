"use client"

import * as React from "react"

import {
  chip,
  connector,
  container,
  cycle,
  decor,
  field,
  point,
  port,
  query,
  ring,
  shard,
  step,
  text,
  vectorBars,
  zone,
  type DiagramStyle,
  type Tone,
} from "@qdrant/diagrams/kit"
import {
  gauss,
  ids,
  nearest,
  prefersStill,
  type Box,
  type Pt,
} from "@qdrant/diagrams/lib"
import { rng, spread } from "@qdrant/diagrams/rand"
import {
  SceneCanvas,
  clear,
  type CanvasScene,
  type Palette,
} from "@qdrant/diagrams/canvas"

// The specimens every diagram style is shown on (studio, Diagrams, Kit; 2026-11-30): the same four
// diagrams, drawn only with the kit (diagrams/kit), so a style changes all of them at once.
// - Search: a query and its 5 nearest points in a collection, computed for real, the top one the key mark.
// - Pipeline: a document embedded by a model into a vector, stored as a point (id, vector, payload) in a collection
//   (docs: concepts/points, checked 2026-11-30).
// - Cluster: a collection in 3 shards with replication factor 2 on 3 nodes; a search reaches one replica of each
//   shard and the results are merged (docs: distributed deployment, checked 2026-11-30).
// - Parts: every mark, connector and chip.
// Ids and scores are illustrative.

export type SpecimenId = "search" | "pipeline" | "cluster" | "parts"

export const specimens: { id: SpecimenId; name: string; caption: string }[] = [
  { id: "search", name: "Search", caption: "FIG. 01  NEAREST NEIGHBORS" },
  {
    id: "pipeline",
    name: "Pipeline",
    caption: "FIG. 02  FROM A DOCUMENT TO A POINT",
  },
  { id: "cluster", name: "Cluster", caption: "FIG. 03  A DISTRIBUTED SEARCH" },
  { id: "parts", name: "Parts", caption: "FIG. 04  THE KIT" },
]

type Base = { w: number; h: number; p: Palette; still: boolean }

// ---- Search ------------------------------------------------------------------------------------------------------

function search(
  s: DiagramStyle,
  caption: string,
  forceStill: boolean
): CanvasScene<Base & { pts: Pt[]; names: string[]; box: Box }> {
  const LENGTH = 11
  return {
    setup({ width: w, height: h }, p) {
      const box = { x: 24, y: 44, w: Math.round(w * 0.56), h: h - 92 }
      // Four clusters of 16, like embeddings of four topics.
      const rand = rng(41)
      const centers = spread(4, box.w - 120, box.h - 130, rand).map((c) => ({
        x: box.x + 60 + c.x,
        y: box.y + 70 + c.y,
      }))
      const pts = centers.flatMap((c) =>
        Array.from({ length: 16 }, () => ({
          x: Math.min(
            box.x + box.w - 14,
            Math.max(box.x + 14, c.x + gauss(rand) * 26)
          ),
          y: Math.min(
            box.y + box.h - 14,
            Math.max(box.y + 30, c.y + gauss(rand) * 22)
          ),
        }))
      )
      return {
        w,
        h,
        p,
        still: forceStill || prefersStill(),
        pts,
        names: ids(64, rng(43)),
        box,
      }
    },
    draw(ctx, st, t) {
      const { w, h, p, pts, box } = st
      clear(ctx, p, w, h)
      field(ctx, p, s, w, h, t)
      const c = cycle(t, LENGTH, st.still)
      const rand = rng(300 + c.n * 7)
      // The query lands near one of the clusters, a new one each cycle.
      const near = pts[Math.floor(rand() * 4) * 16]!
      const q = {
        x: Math.min(
          box.x + box.w - 24,
          Math.max(box.x + 24, near.x + (rand() - 0.5) * 50)
        ),
        y: Math.min(
          box.y + box.h - 24,
          Math.max(box.y + 40, near.y + (rand() - 0.5) * 40)
        ),
      }
      const hits = nearest(pts, (a) => Math.hypot(a.x - q.x, a.y - q.y), 5)
      container(ctx, p, s, box, { title: "COLLECTION" })
      text(ctx, p, s, `${pts.length} POINTS`, box.x + box.w - 10, box.y + 14, {
        align: "right",
      })
      const shown = step(c.e, 0.2, 0.8)
      const hitSet = new Set(hits.map((x) => x.i))
      pts.forEach((a, i) => {
        if (hitSet.has(i)) return
        point(ctx, p, s, a.x, a.y, "quiet", { opacity: shown * c.fade })
      })
      const qa = step(c.e, 1.2, 0.5) * c.fade
      hits.forEach((hit, rank) => {
        const a = pts[hit.i]!
        const k = step(c.e, 2 + rank * 0.25, 0.6)
        connector(ctx, p, s, q, a, {
          progress: k,
          emphasis: rank === 0 ? "path" : "line",
          opacity: c.fade,
          head: false,
          t: rank === 0 ? t : undefined,
        })
        const on = step(c.e, 2.6 + rank * 0.25, 0.3) * c.fade
        point(ctx, p, s, a.x, a.y, rank === 0 ? "key" : "match", {
          opacity: Math.max(on, shown * c.fade * 0.7),
        })
        if (on > 0) ring(ctx, p, s, a.x, a.y, rank === 0, on)
      })
      if (qa > 0) query(ctx, p, s, q.x, q.y, t, qa)

      const lx = box.x + box.w + 24
      text(ctx, p, s, "TOP 5", lx, box.y + 14)
      text(ctx, p, s, "SCORE", w - 24, box.y + 14, { align: "right" })
      hits.forEach((hit, rank) => {
        const o = step(c.e, 3.6 + rank * 0.15, 0.4) * c.fade
        const score = (0.94 - hit.d / 900).toFixed(3)
        const y = box.y + 46 + rank * 34
        chip(ctx, p, s, [[`${rank + 1}`, p.label], st.names[hit.i]!], lx, y, {
          opacity: o,
          mark: rank === 0 ? p.accent : undefined,
        })
        text(ctx, p, s, score, w - 24, y + 1, {
          align: "right",
          color: rank === 0 ? p.star : p.label,
          opacity: o,
        })
      })
      decor(ctx, p, s, w, h, t, caption)
    },
  }
}

// ---- Pipeline ----------------------------------------------------------------------------------------------------

function pipeline(
  s: DiagramStyle,
  caption: string,
  forceStill: boolean
): CanvasScene<Base & { values: number[]; dots: Pt[] }> {
  const LENGTH = 10
  return {
    setup({ width: w, height: h }, p) {
      const rand = rng(57)
      const values = Array.from({ length: 22 }, () =>
        Math.max(-1, Math.min(1, gauss(rand) * 0.45))
      )
      const dots = spread(26, 1, 1, rng(59))
      return { w, h, p, still: forceStill || prefersStill(), values, dots }
    },
    draw(ctx, st, t) {
      const { w, h, p } = st
      clear(ctx, p, w, h)
      field(ctx, p, s, w, h, t)
      const c = cycle(t, LENGTH, st.still)
      const f = c.fade
      const col = (w - 48 - 2 * 36) / 3
      const A: Box = { x: 24, y: 40, w: col, h: 92 }
      const B: Box = { x: 24 + col + 36, y: 40, w: col, h: 92 }
      const C: Box = { x: 24 + 2 * (col + 36), y: 40, w: col, h: 92 }
      const D: Box = { x: C.x, y: 196, w: col, h: 140 }
      const E: Box = { x: 24, y: 196, w: col * 2 + 36, h: 140 }
      const right = (b: Box): Pt => ({ x: b.x + b.w, y: b.y + b.h / 2 })
      const left = (b: Box): Pt => ({ x: b.x, y: b.y + b.h / 2 })

      container(ctx, p, s, A, {
        title: "DOCUMENT",
        opacity: step(c.e, 0.1) * f,
      })
      for (let i = 0; i < 3; i++) {
        const lw = [0.78, 0.9, 0.55][i]! * (A.w - 24)
        ctx.save()
        ctx.globalAlpha = step(c.e, 0.3 + i * 0.1) * f * 0.55
        ctx.fillStyle = p.label
        ctx.fillRect(A.x + 12, A.y + 40 + i * 13, lw, 3)
        ctx.restore()
      }
      const ab = step(c.e, 0.8)
      connector(ctx, p, s, right(A), left(B), { progress: ab, opacity: f, t })
      container(ctx, p, s, B, {
        title: "MODEL",
        lit: step(c.e, 1.4, 0.3) * (1 - step(c.e, 2.4, 0.5)),
        opacity: step(c.e, 0.1) * f,
      })
      text(ctx, p, s, "EMBEDDING", B.x + 10, B.y + B.h - 18, {
        opacity: step(c.e, 0.1) * f,
      })
      const bc = step(c.e, 2)
      connector(ctx, p, s, right(B), left(C), { progress: bc, opacity: f, t })
      container(ctx, p, s, C, { title: "VECTOR", opacity: step(c.e, 0.1) * f })
      vectorBars(
        ctx,
        p,
        s,
        C.x + 12,
        C.y + 58,
        st.values.slice(0, Math.floor((C.w - 20) / 5)),
        {
          progress: step(c.e, 2.4, 0.8),
          opacity: f,
        }
      )
      const cd = step(c.e, 3.4)
      connector(
        ctx,
        p,
        s,
        { x: C.x + C.w / 2, y: C.y + C.h },
        { x: D.x + D.w / 2, y: D.y },
        { progress: cd, opacity: f, t, axis: "y" }
      )
      container(ctx, p, s, D, { title: "POINT", opacity: step(c.e, 0.1) * f })
      ;(["ID", "VECTOR", "PAYLOAD"] as const).forEach((label, i) => {
        const o = step(c.e, 3.8 + i * 0.2) * f
        chip(ctx, p, s, [label], D.x + 10, D.y + 44 + i * 30, {
          opacity: o,
          mark: i === 1 ? p.glow : undefined,
        })
      })
      const de = step(c.e, 4.6)
      connector(ctx, p, s, left(D), right(E), {
        progress: de,
        opacity: f,
        emphasis: "path",
        t,
      })
      container(ctx, p, s, E, {
        title: "COLLECTION",
        opacity: step(c.e, 0.1) * f,
      })
      st.dots.forEach((d) =>
        point(
          ctx,
          p,
          s,
          E.x + 20 + d.x * (E.w - 40),
          E.y + 34 + d.y * (E.h - 50),
          "quiet",
          { opacity: f }
        )
      )
      const land = step(c.e, 5.2, 0.4) * f
      if (land > 0) {
        const nx = E.x + E.w - 60
        const ny = E.y + E.h / 2 + 8
        point(ctx, p, s, nx, ny, "match", { opacity: land })
        ring(ctx, p, s, nx, ny, false, land)
        chip(ctx, p, s, ["#4821"], nx - 14, ny + 26, {
          align: "right",
          opacity: land,
        })
      }
      for (const [a, on] of [
        [right(A), ab],
        [left(B), ab],
        [right(B), bc],
        [left(C), bc],
        [left(D), de],
        [right(E), de],
      ] as const)
        if (on > 0) port(ctx, p, s, a.x, a.y)
      decor(ctx, p, s, w, h, t, caption)
    },
  }
}

// ---- Cluster -----------------------------------------------------------------------------------------------------

// Shards 1 to 3, two replicas each, spread so no node holds both replicas of a shard.
const NODES = [
  [1, 3],
  [2, 1],
  [3, 2],
]

function cluster(
  s: DiagramStyle,
  caption: string,
  forceStill: boolean
): CanvasScene<Base> {
  const LENGTH = 11
  return {
    setup({ width: w, height: h }, p) {
      return { w, h, p, still: forceStill || prefersStill() }
    },
    draw(ctx, st, t) {
      const { w, h, p } = st
      clear(ctx, p, w, h)
      field(ctx, p, s, w, h, t)
      const c = cycle(t, LENGTH, st.still)
      const f = c.fade
      const Z: Box = { x: 16, y: 112, w: w - 32, h: h - 152 }
      zone(ctx, p, s, Z, "CLUSTER", f)
      const nw = (Z.w - 24 * 2 - 16 * 2) / 3
      const q = { x: Z.x + 24 + (Z.w - 48) / 2, y: 52 }
      const merged = step(c.e, 5.2, 0.5) * f
      // Which replica answers: the first node holding each shard.
      const answering = new Map<number, number>()
      NODES.forEach((shards, n) =>
        shards.forEach((sh) => !answering.has(sh) && answering.set(sh, n))
      )
      NODES.forEach((shards, n) => {
        const b: Box = {
          x: Z.x + 24 + n * (nw + 16),
          y: Z.y + 40,
          w: nw,
          h: Z.h - 64,
        }
        const active = [...answering.entries()].some(([, node]) => node === n)
        const k = step(c.e, 1.4 + n * 0.2)
        container(ctx, p, s, b, {
          title: `NODE ${n + 1}`,
          lit: active ? step(c.e, 2.2, 0.3) * (1 - step(c.e, 4.6, 0.6)) : 0,
          opacity: f,
        })
        const top = { x: b.x + b.w / 2, y: b.y }
        connector(ctx, p, s, { x: q.x, y: q.y + 14 }, top, {
          progress: k,
          opacity: f,
          axis: "y",
          t,
        })
        port(ctx, p, s, top.x, top.y)
        shards.forEach((sh, i) => {
          const lit =
            answering.get(sh) === n
              ? step(c.e, 2.4 + n * 0.2, 0.4) * (1 - step(c.e, 4.8, 0.6))
              : 0
          shard(ctx, p, s, b.x + 12 + i * 26, b.y + 38, {
            lit,
            label: String(sh),
            opacity: f,
          })
        })
        text(ctx, p, s, "REPLICAS", b.x + 12, b.y + 76, {
          size: 10,
          opacity: f,
        })
        const back = step(c.e, 3.4 + n * 0.15, 0.4) * f
        chip(ctx, p, s, [["TOP 3", p.label]], b.x + 12, b.y + b.h - 22, {
          opacity: back,
        })
      })
      query(ctx, p, s, q.x, q.y, t, step(c.e, 0.4) * f)
      text(ctx, p, s, "QUERY", q.x + 18, q.y, { opacity: step(c.e, 0.4) * f })
      chip(
        ctx,
        p,
        s,
        [["MERGED", p.label], "#4821", ["0.912", p.label]],
        24,
        q.y,
        {
          opacity: merged,
          mark: p.accent,
        }
      )
      text(ctx, p, s, "3 SHARDS  ×  2 REPLICAS", Z.x + Z.w - 12, Z.y + 14.5, {
        align: "right",
        opacity: step(c.e, 0.2) * f,
      })
      decor(ctx, p, s, w, h, t, caption)
    },
  }
}

// ---- Parts -------------------------------------------------------------------------------------------------------

function parts(
  s: DiagramStyle,
  caption: string,
  forceStill: boolean
): CanvasScene<Base & { values: number[] }> {
  return {
    setup({ width: w, height: h }, p) {
      const rand = rng(71)
      return {
        w,
        h,
        p,
        still: forceStill || prefersStill(),
        values: Array.from({ length: 18 }, () =>
          Math.max(-1, Math.min(1, gauss(rand) * 0.5))
        ),
      }
    },
    draw(ctx, st, t) {
      const { w, h, p } = st
      clear(ctx, p, w, h)
      field(ctx, p, s, w, h, t)
      const time = st.still ? 4 : t
      const cols = 4
      const rows = 3
      const cw = (w - 32) / cols
      const ch = (h - 56) / rows
      const cell = (i: number) => ({
        x: 16 + (i % cols) * cw,
        y: 20 + Math.floor(i / cols) * ch,
        cx: 16 + (i % cols) * cw + cw / 2,
        cy: 20 + Math.floor(i / cols) * ch + ch / 2 - 8,
      })
      const name = (i: number, label: string) => {
        const c = cell(i)
        text(ctx, p, s, label, c.x + cw / 2, c.y + ch - 14, {
          size: 10,
          align: "center",
        })
      }
      let c = cell(0)
      point(ctx, p, s, c.cx - 22, c.cy, "quiet")
      point(ctx, p, s, c.cx, c.cy, "match")
      point(ctx, p, s, c.cx + 22, c.cy, "key")
      name(0, "POINT  MATCH  KEY")
      c = cell(1)
      query(ctx, p, s, c.cx, c.cy, time)
      name(1, "QUERY")
      c = cell(2)
      ring(ctx, p, s, c.cx - 16, c.cy, false)
      point(ctx, p, s, c.cx - 16, c.cy, "match")
      ring(ctx, p, s, c.cx + 16, c.cy, true)
      point(ctx, p, s, c.cx + 16, c.cy, "key")
      name(2, "RESULT  KEY")
      c = cell(3)
      vectorBars(ctx, p, s, c.cx - 44, c.cy, st.values)
      name(3, "VECTOR")
      c = cell(4)
      shard(ctx, p, s, c.cx - 22, c.cy - 9, { label: "1" })
      shard(ctx, p, s, c.cx + 4, c.cy - 9, { lit: 1, label: "2" })
      name(4, "SHARD  LIT")
      c = cell(5)
      container(
        ctx,
        p,
        s,
        { x: c.cx - 46, y: c.cy - 24, w: 92, h: 50 },
        { title: "NODE" }
      )
      name(5, "NODE")
      c = cell(6)
      container(
        ctx,
        p,
        s,
        { x: c.cx - 52, y: c.cy - 26, w: 104, h: 56 },
        { lit: 1, title: "ACTIVE" }
      )
      name(6, "LIT")
      c = cell(7)
      zone(ctx, p, s, { x: c.cx - 54, y: c.cy - 28, w: 108, h: 60 }, "ZONE")
      name(7, "ZONE")
      c = cell(8)
      {
        const a = { x: c.cx - 50, y: c.cy + 12 }
        const b = { x: c.cx + 50, y: c.cy - 12 }
        connector(ctx, p, s, a, b, { t: time })
        port(ctx, p, s, a.x, a.y)
      }
      name(8, "CONNECTOR")
      c = cell(9)
      connector(
        ctx,
        p,
        s,
        { x: c.cx - 50, y: c.cy - 12 },
        { x: c.cx + 50, y: c.cy + 12 },
        { emphasis: "path", t: time }
      )
      name(9, "PATH")
      c = cell(10)
      connector(
        ctx,
        p,
        s,
        { x: c.cx - 50, y: c.cy - 8 },
        { x: c.cx + 50, y: c.cy - 8 },
        { dashed: true, emphasis: "quiet", head: false }
      )
      connector(
        ctx,
        p,
        s,
        { x: c.cx - 50, y: c.cy + 10 },
        { x: c.cx + 50, y: c.cy + 10 },
        { dashed: true, head: false }
      )
      name(10, "LINK  REPLICA")
      c = cell(11)
      chip(ctx, p, s, ["#4821", ["0.912", p.label]], c.cx, c.cy, {
        align: "center",
        mark: p.accent,
      })
      name(11, "CHIP")
      decor(ctx, p, s, w, h, time, caption)
    },
  }
}

const factories = { search, pipeline, cluster, parts }

// One specimen in a style, at 552 x 400. still: draw the finished frame once (the overview's thumbnails).
export function Specimen({
  style,
  specimen,
  still = false,
}: {
  style: DiagramStyle
  specimen: SpecimenId
  still?: boolean
}) {
  const scene = React.useMemo(() => {
    const def = specimens.find((x) => x.id === specimen)!
    const s = factories[specimen](
      style,
      def.caption,
      still
    ) as CanvasScene<unknown>
    return { ...s, animate: !still }
  }, [style, specimen, still])
  return (
    <div className="relative aspect-[552/400] w-[552px] max-w-full">
      <SceneCanvas scene={scene} />
    </div>
  )
}

// A specimen on the website's card surface, in one theme, in the style's family (or the one picked).
export function SpecimenPlate({
  style,
  specimen,
  theme,
  tone,
  still,
}: {
  style: DiagramStyle
  specimen: (typeof specimens)[number]["id"]
  theme?: "dark" | "light"
  tone?: Tone
  still?: boolean
}) {
  return (
    <div
      data-web
      data-context="marketing"
      data-theme={theme}
      className="w-fit max-w-full overflow-hidden rounded-lg border bg-(--card) text-foreground"
    >
      <div
        data-theme={theme}
        data-diagram-tone={tone ?? style.tone}
        className="bg-(--card)"
      >
        <Specimen style={style} specimen={specimen} still={still} />
      </div>
    </div>
  )
}
