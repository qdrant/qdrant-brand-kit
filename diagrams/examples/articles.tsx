"use client"

import * as React from "react"

import { Switch } from "@qdrant/design-system/components/ui/switch"

import {
  SceneCanvas,
  alpha,
  clear,
  type CanvasScene,
  type Palette,
} from "../canvas"
import {
  cells,
  chip,
  connector,
  container,
  cycle,
  diagramStyles,
  field,
  glyph,
  graph,
  measure,
  note,
  packet,
  point,
  query,
  region,
  resultRows,
  ring,
  segment,
  sequence,
  series,
  status,
  step,
  text,
  type DiagramStyle,
  type PointBar,
} from "../kit"
import { DiagramFigure } from "../figure"
import { nearest, prefersStill, type Pt } from "../lib"
import { neighborGraph, rng, spread } from "../rand"

// Reference figures (2026-11-30, the design lead's request): seven of qdrant.tech's article and docs figures (the
// "island" figures in qdrant/landing_page), one per family, rebuilt with the diagram kit so the team has a model for
// each when they move the site's figures onto the system. Same content and behavior as the originals (each says
// which), in our look: neutrals, the family, series colors for groups, amaranth only for the key mark. Nothing on the
// website changes; the dev team migrates later.

type Draw = (
  ctx: CanvasRenderingContext2D,
  p: Palette,
  w: number,
  h: number,
  t: number
) => void

function Drawing({
  draw,
  height,
  style,
  tone,
  animate = true,
}: {
  draw: Draw
  height: number
  style: DiagramStyle
  tone?: string
  animate?: boolean
}) {
  const scene = React.useMemo<
    CanvasScene<{ w: number; h: number; p: Palette }>
  >(
    () => ({
      animate,
      setup: ({ width: w, height: h }, p) => ({ w, h, p }),
      draw(ctx, st, t) {
        clear(ctx, st.p, st.w, st.h)
        field(ctx, st.p, style, st.w, st.h, t)
        draw(ctx, st.p, st.w, st.h, t)
      },
    }),
    // The scene is rebuilt when the drawing changes: on a control, not every frame.
    [style, animate, draw]
  )
  return (
    <div
      data-diagram-tone={tone ?? style.tone}
      className="relative w-[720px] max-w-full"
      style={{ height }}
    >
      <SceneCanvas scene={scene} />
    </div>
  )
}

type FigureProps = { style?: DiagramStyle; tone?: string }

// A chip's width, for placing a mark beside it.
const measureChip = (
  ctx: CanvasRenderingContext2D,
  p: Palette,
  style: DiagramStyle,
  value: string
) => measure(ctx, p, style, value) + 16
const sig = diagramStyles[0]!

// ---- 1. Serverless search, a sequence ----------------------------------------------------------------------------
// From documentation/headless/serverless/search-flow: one request to the serverless search function, six calls.

const SERVERLESS = [
  {
    from: 0,
    to: 1,
    label: "SEARCH REQUEST",
    text: "The visitor calls the function URL with the search text in the q query parameter.",
  },
  {
    from: 1,
    to: 2,
    label: "EMBED THE QUERY",
    text: "The function sends the text to Cohere's embed endpoint with the input type search_query.",
  },
  {
    from: 2,
    to: 1,
    label: "QUERY VECTOR",
    reply: true,
    text: "Cohere returns one 1024-dimensional vector for the query.",
  },
  {
    from: 1,
    to: 3,
    label: "QUERY THE COLLECTION",
    text: "The function queries the Qdrant collection with that vector and asks for the payload.",
  },
  {
    from: 3,
    to: 1,
    label: "POINTS + PAYLOAD",
    reply: true,
    text: "Qdrant returns the five closest points, each with its stored text.",
  },
  {
    from: 1,
    to: 0,
    label: "JSON RESULTS",
    reply: true,
    text: "The function returns the texts and their scores as JSON.",
  },
]

export function ServerlessSearchFlow({ style = sig, tone }: FigureProps) {
  const [step, setStep] = React.useState("1")
  const n = Number(step)
  return (
    <DiagramFigure
      label="One search request to the serverless search function: the visitor calls Lambda, Lambda embeds the query with Cohere, queries Qdrant, and returns JSON."
      title="One search, six calls"
      choices={SERVERLESS.map((_, i) => ({
        value: String(i + 1),
        label: String(i + 1),
      }))}
      value={step}
      onChange={setStep}
      status={SERVERLESS[n - 1]!.text}
    >
      <Drawing
        style={style}
        tone={tone}
        height={330}
        animate={false}
        draw={(ctx, p, w, h) =>
          sequence(
            ctx,
            p,
            style,
            { x: 8, y: 8, w: w - 16, h: h - 16 },
            ["VISITOR", "LAMBDA", "COHERE", "QDRANT"],
            SERVERLESS,
            { step: n }
          )
        }
      />
    </DiagramFigure>
  )
}

// ---- 2. Write consistency factor, replicas ------------------------------------------------------------------------
// From documentation/headless/consistency-guarantees/write-consistency-factor: a client writes one point to a shard
// with three replicas; the write goes to every replica in parallel, each online replica applies it and acknowledges,
// and the client gets OK once write_consistency_factor replicas have acknowledged, or an error if that many never do.

export function WriteConsistency({ style = sig, tone }: FigureProps) {
  const [factor, setFactor] = React.useState("2")
  const [peer3, setPeer3] = React.useState(true)
  const online = [true, true, peer3]
  const acks = online.filter(Boolean).length
  const ok = acks >= Number(factor)
  const still = typeof window !== "undefined" && prefersStill()
  return (
    <DiagramFigure
      label="A client writes a point to a shard with three replicas and gets OK once write_consistency_factor replicas acknowledge it."
      title="write_consistency_factor"
      choices={["1", "2", "3"].map((v) => ({ value: v, label: `FACTOR ${v}` }))}
      value={factor}
      onChange={setFactor}
      controls={
        <label className="flex items-center gap-2 font-mono text-xs text-muted-foreground uppercase">
          <Switch
            checked={peer3}
            onCheckedChange={setPeer3}
            aria-label="Peer 3 online"
          />
          Peer 3 online
        </label>
      }
      status={
        ok
          ? `${acks} replicas acknowledge; the client gets OK after the ${factor === "1" ? "first" : factor === "2" ? "second" : "third"}.`
          : `Only ${acks} replicas are online, fewer than the factor of ${factor}: the client gets an error.`
      }
    >
      <Drawing
        style={style}
        tone={tone}
        height={320}
        draw={(ctx, p, w, h, t) => {
          const c = cycle(t, 7, still)
          const f = c.fade
          const client = { x: w / 2 - 60, y: 16, w: 120, h: 40 }
          container(ctx, p, style, client, { title: "CLIENT", opacity: f })
          const bw = (w - 64) / 3
          const acked: number[] = []
          online.forEach((on, i) => {
            const b = { x: 16 + i * (bw + 16), y: 120, w: bw, h: 170 }
            const op = (on ? 1 : 0.45) * f
            container(ctx, p, style, b, { title: `PEER ${i + 1}`, opacity: op })
            if (!on)
              status(
                ctx,
                p,
                style,
                "off",
                "OFFLINE",
                b.x + b.w - 80,
                b.y + 14,
                { opacity: f }
              )
            const applied = on ? 1.6 + 0.45 * i : Infinity
            const pts: PointBar[] = Array.from({ length: 12 }, (_, k) =>
              k === 11 ? (c.e > applied ? "new" : "deleted") : "point"
            )
            segment(
              ctx,
              p,
              style,
              { x: b.x + 12, y: b.y + 32, w: b.w - 24, h: 88 },
              pts,
              { title: "SHARD · REPLICA", perRow: 12, opacity: op }
            )
            const top = { x: b.x + b.w / 2, y: b.y }
            const from = { x: client.x + client.w / 2, y: client.y + client.h }
            const path = connector(ctx, p, style, from, top, {
              axis: "y",
              opacity: op,
              head: true,
              emphasis: "line",
            })
            const down = (c.e - 0.6) / 1
            packet(ctx, p, style, path, on || down < 0.6 ? down : -1, {
              opacity: f,
            })
            if (on) {
              const up = (c.e - applied) / 0.8
              packet(ctx, p, style, [...path].reverse(), up, {
                i: 0,
                opacity: f,
              })
              if (c.e > applied + 0.8) acked.push(applied + 0.8)
              if (c.e > applied)
                text(ctx, p, style, "APPLIED", b.x + 12, b.y + b.h - 18, {
                  size: 10,
                  color: p.bright,
                  opacity: f,
                })
            }
          })
          const need = Number(factor)
          if (acked.length >= need)
            chip(
              ctx,
              p,
              style,
              ["OK", [`${acked.length} OF ${need} ACKS`, p.label]],
              w - 16,
              36,
              { align: "right", mark: p.accent, opacity: f }
            )
          else if (c.e > 3.8 && !ok) {
            chip(
              ctx,
              p,
              style,
              [
                ["ERROR", p.star],
                [`${acks} OF ${need} ACKS`, p.label],
              ],
              w - 16,
              36,
              { align: "right", opacity: f }
            )
            glyph(
              ctx,
              p,
              "cross",
              w -
                16 -
                measureChip(ctx, p, style, `ERROR  ${acks} OF ${need} ACKS`) -
                12,
              36,
              { opacity: f }
            )
          } else
            text(ctx, p, style, `ACKS ${acked.length}`, w - 16, 36, {
              align: "right",
              opacity: f,
            })
        }}
      />
    </DiagramFigure>
  )
}

// ---- 3. The merge optimizer, segments -----------------------------------------------------------------------------
// From documentation/headless/optimizer/merge: small segments add up in a shard; once it has more segments than
// default_segment_number a merge is pending; the merge optimizer packs the smallest segments, smallest first, while
// their total stays under max_segment_size, and rebuilds them as one segment. Here they add up to indexing_threshold,
// so the merged segment gets an HNSW index. Writes go on in a new small segment while it runs.

const MERGE_STEPS = [
  "New points go to the appendable segment. Small segments add up, like copy-on-write segments left over from other optimizations.",
  "The shard has more segments than default_segment_number, so a merge is pending.",
  "The merge optimizer packs the smallest segments, smallest first, while their total stays under max_segment_size. Writes go on in a new segment.",
  "The group is rebuilt as one segment. The small segments add up to indexing_threshold, so it gets an HNSW index.",
]

export function MergeOptimizer({ style = sig, tone }: FigureProps) {
  const [stage, setStage] = React.useState("1")
  const s = Number(stage)
  return (
    <DiagramFigure
      label="The merge optimizer packs a shard's small segments into one new segment."
      title="Merge optimizer"
      choices={["WRITES", "PENDING", "MERGING", "MERGED"].map((l, i) => ({
        value: String(i + 1),
        label: `${i + 1} ${l}`,
      }))}
      value={stage}
      onChange={setStage}
      status={MERGE_STEPS[s - 1]}
      statusLines={3}
    >
      <Drawing
        style={style}
        tone={tone}
        height={260}
        draw={(ctx, p, w, h, t) => {
          container(
            ctx,
            p,
            style,
            { x: 8, y: 8, w: w - 16, h: h - 16 },
            { title: "SHARD" }
          )
          const size = 150
          const pitch = (w - 48 - size) / 3
          const y = 60
          const full = (n: number): PointBar[] =>
            Array.from({ length: n }, () => "point")
          segment(ctx, p, style, { x: 24, y, w: size, h: size }, full(20), {
            state: "indexed",
            perRow: 5,
          })
          const x1 = 24 + pitch
          if (s < 4) {
            const half = (size - 10) / 2
            for (let i = 0; i < 4; i++) {
              const last = i === 3
              const b = {
                x: x1 + (i % 2) * (half + 10),
                y: y + Math.floor(i / 2) * (half + 10),
                w: half,
                h: half,
              }
              const state =
                s === 1
                  ? last
                    ? "appendable"
                    : "plain"
                  : s === 2
                    ? "pending"
                    : "optimizing"
              const pts: PointBar[] = Array.from(
                { length: last && s === 1 ? 3 + (Math.floor(t * 1.5) % 3) : 5 },
                (_, k) => (last && s === 1 && k >= 3 ? "new" : "point")
              )
              segment(ctx, p, style, b, pts, { state, perRow: 5, t })
            }
          } else {
            segment(ctx, p, style, { x: x1, y, w: size, h: size }, full(20), {
              state: "indexed",
              perRow: 5,
              title: "MERGED",
            })
          }
          if (s >= 3) {
            const b = {
              x: 24 + pitch * 2,
              y,
              w: (size - 10) / 2,
              h: (size - 10) / 2,
            }
            segment(
              ctx,
              p,
              style,
              b,
              Array.from(
                { length: 2 + (Math.floor(t * 1.5) % 3) },
                (): PointBar => "new"
              ),
              { state: "appendable", perRow: 5 }
            )
          }
          text(ctx, p, style, "INDEXED", 24, y + size + 16, { size: 10 })
          text(
            ctx,
            p,
            style,
            s < 4 ? "SMALL SEGMENTS" : "ONE SEGMENT, INDEXED",
            x1,
            y + size + 16,
            { size: 10 }
          )
          if (s >= 3)
            text(
              ctx,
              p,
              style,
              "NEW WRITES",
              24 + pitch * 2,
              y + size / 2 + 16,
              { size: 10 }
            )
        }}
      />
    </DiagramFigure>
  )
}

// ---- 4. Memory tiers ----------------------------------------------------------------------------------------------
// From documentation/headless/memory-tiers/tiers: any structure picks one of three tiers, independently. Cold lives
// on disk (low RAM, slowest), Cached in the OS page cache in RAM (high RAM, evictable), Pinned on the heap in RAM
// (fixed RAM, fastest).

const TIERS = [
  { name: "COLD", place: "DISK", tags: ["LOW RAM", "SLOWEST"] },
  { name: "CACHED", place: "OS PAGE CACHE", tags: ["HIGH RAM", "EVICTABLE"] },
  { name: "PINNED", place: "HEAP", tags: ["FIXED RAM", "FASTEST"] },
]

export function MemoryTiers({ style = sig, tone }: FigureProps) {
  return (
    <DiagramFigure
      label="Qdrant's three memory tiers: cold on disk, cached in the OS page cache in RAM, pinned on the heap in RAM. Any structure picks one, independently."
      title="Memory tiers"
    >
      <Drawing
        style={style}
        tone={tone}
        height={330}
        animate={false}
        draw={(ctx, p, w) => {
          const top = { x: w / 2 - 170, y: 12, w: 340, h: 40 }
          ctx.save()
          ctx.setLineDash([4, 4])
          ctx.strokeStyle = p.line
          ctx.strokeRect(top.x + 0.5, top.y + 0.5, top.w, top.h)
          ctx.restore()
          text(
            ctx,
            p,
            style,
            "ANY STRUCTURE PICKS A TIER, INDEPENDENTLY",
            w / 2,
            top.y + 20,
            { align: "center", color: p.star }
          )
          const bw = (w - 48) / 3
          TIERS.forEach((tier, i) => {
            const b = { x: 16 + i * (bw + 8), y: 92, w: bw, h: 180 }
            connector(
              ctx,
              p,
              style,
              { x: w / 2, y: top.y + top.h },
              { x: b.x + b.w / 2, y: b.y },
              { axis: "y", head: true, emphasis: "quiet" }
            )
            region(ctx, p, style, b, tier.name)
            const c = series(p, i)
            const inner = { x: b.x + 14, y: b.y + 34, w: b.w - 28, h: 72 }
            ctx.save()
            ctx.strokeStyle = c
            ctx.lineWidth = 1.25
            ctx.beginPath()
            ctx.roundRect(
              inner.x + 0.5,
              inner.y + 0.5,
              inner.w,
              inner.h,
              Math.min(style.radius, 8)
            )
            ctx.stroke()
            ctx.restore()
            text(
              ctx,
              p,
              style,
              tier.place,
              inner.x + inner.w / 2,
              inner.y + 16,
              { align: "center", color: p.star }
            )
            for (let k = 0; k < 5; k++) {
              ctx.fillStyle = c
              ctx.beginPath()
              ctx.arc(
                inner.x + inner.w / 2 - 40 + k * 20,
                inner.y + 46 + (k % 2 ? -5 : 5),
                5,
                0,
                Math.PI * 2
              )
              ctx.fill()
            }
            tier.tags.forEach((tag, k) =>
              chip(
                ctx,
                p,
                style,
                [[tag, p.star]],
                b.x + 14 + k * ((b.w - 28) / 2),
                b.y + 140,
                { mark: c }
              )
            )
          })
          const railY = 300
          ctx.save()
          ctx.fillStyle = alpha(p.line, 0.6)
          ctx.fillRect(16, railY, bw, 4)
          ctx.fillStyle = alpha(p.glow, 0.7)
          ctx.fillRect(16 + bw + 8, railY, bw * 2 + 8, 4)
          ctx.restore()
          text(ctx, p, style, "DISK", 16 + bw / 2, railY + 16, {
            size: 10,
            align: "center",
          })
          text(ctx, p, style, "RAM", 16 + bw + 8 + bw + 4, railY + 16, {
            size: 10,
            align: "center",
          })
        }}
      />
    </DiagramFigure>
  )
}

// ---- 5. Fusion, RRF and DBSF --------------------------------------------------------------------------------------
// From documentation/headless/search/fusion: dense (cosine) and sparse (BM25) results fused with the method picked,
// computed with the page's formulas: RRF, the sum of 1 / (k + rank) with k = 2 and zero-based ranks; DBSF, each list
// normalized with its mean and sample standard deviation, (s - (mu - 3 sigma)) / (6 sigma), then summed. The sample
// data makes the methods disagree: A wins under RRF, D under DBSF.

const DENSE: [string, number][] = [
  ["A", 0.83],
  ["B", 0.81],
  ["C", 0.79],
  ["D", 0.62],
  ["E", 0.6],
]
const SPARSE: [string, number][] = [
  ["D", 18.4],
  ["F", 7.2],
  ["A", 6.9],
  ["B", 6.1],
  ["C", 5.5],
]
const DOC = (id: string) => "ABCDEF".indexOf(id)

function fuse(method: "rrf" | "dbsf") {
  const out = new Map<string, number>()
  const add = (id: string, v: number) => out.set(id, (out.get(id) ?? 0) + v)
  for (const list of [DENSE, SPARSE]) {
    if (method === "rrf") list.forEach(([id], rank) => add(id, 1 / (2 + rank)))
    else {
      const xs = list.map(([, s]) => s)
      const mu = xs.reduce((a, b) => a + b, 0) / xs.length
      const sd = Math.sqrt(
        xs.reduce((a, b) => a + (b - mu) ** 2, 0) / (xs.length - 1)
      )
      list.forEach(([id, s]) => add(id, (s - (mu - 3 * sd)) / (6 * sd)))
    }
  }
  return [...out.entries()].sort((a, b) => b[1] - a[1])
}

export function Fusion({ style = sig, tone }: FigureProps) {
  const [method, setMethod] = React.useState<"rrf" | "dbsf">("rrf")
  const fused = fuse(method)
  return (
    <DiagramFigure
      label="Dense and sparse results, each ranked on its own scale, fused into one list with RRF or DBSF."
      title="Fusion"
      choices={[
        { value: "rrf", label: "RRF" },
        { value: "dbsf", label: "DBSF" },
      ]}
      value={method}
      onChange={(v) => setMethod(v as "rrf" | "dbsf")}
      status={
        method === "rrf"
          ? "RRF adds 1 / (k + rank) from each list, with k = 2: A ranks near the top of both lists and wins."
          : "DBSF normalizes each list by its mean and standard deviation, then adds the scores: D's BM25 score stands far above the rest and wins."
      }
    >
      <Drawing
        style={style}
        tone={tone}
        height={250}
        animate={false}
        draw={(ctx, p, w) => {
          const col = (w - 48) / 3
          const lists: [string, [string, number][], number][] = [
            ["DENSE · COSINE", DENSE, 2],
            ["SPARSE · BM25", SPARSE, 1],
            [`FUSED · ${method.toUpperCase()}`, fused.slice(0, 5), 3],
          ]
          lists.forEach(([title, list, digits], i) => {
            const x = 12 + i * (col + 12)
            text(ctx, p, style, title, x, 20, {
              size: 10,
              color: i === 2 ? p.star : p.label,
            })
            resultRows(
              ctx,
              p,
              style,
              { x, y: 32, w: col, h: 200 },
              list.map(([id, s]) => ({
                id,
                score: s,
                shown: s.toFixed(digits),
                group: DOC(id),
              })),
              { keyTop: i === 2, row: 40 }
            )
          })
        }}
      />
    </DiagramFigure>
  )
}

// ---- 6. Scalar quantization, float32 to int8 ----------------------------------------------------------------------
// From articles/headless/scalar-quantization/float32-to-int8-conversion: the float32 range kept by quantile 0.99,
// [-2.0, +5.0], maps linearly onto the 256 values of an 8-bit integer: [-128, +127] for int8 or [0, 255] for uint8.
// Cells are illustrative.

export function Float32ToInt8({ style = sig, tone }: FigureProps) {
  return (
    <DiagramFigure
      label="The float32 range from -2.0 to +5.0, which quantile 0.99 keeps, maps linearly onto int8 from -128 to +127, or onto uint8 from 0 to +255."
      title="float32 to int8"
    >
      <Drawing
        style={style}
        tone={tone}
        height={260}
        animate={false}
        draw={(ctx, p, w) => {
          const x0 = 60
          const n = 16
          const cell = Math.floor((w - x0 - 230) / n) - 3
          const rows = [
            {
              y: 36,
              caption: "FLOAT32 · RANGE KEPT BY QUANTILE 0.99",
              tag: "F32",
              lo: "-2.0",
              hi: "+5.0",
              float: true,
            },
            {
              y: 126,
              caption: "INT8 · 256 VALUES",
              tag: "I8",
              lo: "-128",
              hi: "+127",
            },
            {
              y: 206,
              caption: "OR UINT8 · 256 VALUES",
              tag: "U8",
              lo: "0",
              hi: "+255",
            },
          ]
          rows.forEach((r) => {
            text(ctx, p, style, r.caption, x0, r.y - 12, { size: 10 })
            text(ctx, p, style, r.tag, 12, r.y + cell / 2, { color: p.star })
            if (r.float) {
              for (let i = 0; i < n; i++) {
                ctx.fillStyle = alpha(p.bright, 0.15 + (0.85 * i) / (n - 1))
                ctx.fillRect(x0 + i * (cell + 3), r.y, cell, cell)
              }
            } else
              cells(
                ctx,
                p,
                style,
                x0,
                r.y,
                Array.from({ length: n }, () => "used"),
                { cell, gap: 3 }
              )
            text(ctx, p, style, r.lo, x0, r.y + cell + 12, {
              size: 10,
              color: p.star,
            })
            text(
              ctx,
              p,
              style,
              r.hi,
              x0 + n * (cell + 3) - 3,
              r.y + cell + 12,
              { size: 10, align: "right", color: p.star }
            )
          })
          ctx.save()
          ctx.strokeStyle = alpha(p.label, 0.7)
          ctx.setLineDash([3, 3])
          ctx.beginPath()
          for (const x of [x0, x0 + n * (cell + 3) - 3]) {
            ctx.moveTo(x + 0.5, rows[0]!.y + cell + 20)
            ctx.lineTo(x + 0.5, rows[1]!.y - 20)
          }
          ctx.stroke()
          ctx.restore()
          note(ctx, p, style, w - 196, 100, [
            "LINEAR MAP",
            "-2.0 → -128 (OR 0)",
            "+5.0 → +127 (OR 255)",
          ])
        }}
      />
    </DiagramFigure>
  )
}

// ---- 7. HNSW search, a graph ----------------------------------------------------------------------------------------
// From documentation/headless/vector-search/hnsw-graph: on one graph layer, a search walks from the entry point toward
// the query, computing the distance only to the vectors it visits, and stops at the vector closest to the query. The
// walk is computed (a greedy search, HNSW's search_layer with ef = 1), not scripted.

const GRAPH = (() => {
  const nodes = spread(34, 640, 210, rng(23)).map((q) => ({
    x: q.x + 40,
    y: q.y + 30,
  }))
  const { adjacency, edges } = neighborGraph(nodes, 3)
  return { nodes, adjacency, edges }
})()

function greedy(q: Pt) {
  const d = (i: number) =>
    Math.hypot(GRAPH.nodes[i]!.x - q.x, GRAPH.nodes[i]!.y - q.y)
  // The entry point: the vector farthest from the query, so the walk is long enough to see.
  let cur = nearest(
    GRAPH.nodes,
    (n) => -Math.hypot(n.x - q.x, n.y - q.y),
    1
  )[0]!.i
  const path = [cur]
  const checked: number[][] = []
  for (;;) {
    const around = GRAPH.adjacency[cur]!
    checked.push(around)
    let best = cur
    for (const j of around) if (d(j) < d(best)) best = j
    if (best === cur) break
    cur = best
    path.push(cur)
  }
  return { path, checked }
}

export function HnswSearch({ style = sig, tone }: FigureProps) {
  const still = typeof window !== "undefined" && prefersStill()
  return (
    <DiagramFigure
      label="An HNSW graph layer: a search walks from the entry point toward the query, computing the distance only to the vectors it visits."
      title="HNSW search"
      status="The search starts at the entry point and follows links to the neighbors closest to the query. It computes the distance only to the vectors it visits."
    >
      <Drawing
        style={style}
        tone={tone}
        height={270}
        draw={(ctx, p, w, h, t) => {
          const c = cycle(t, 9, still)
          const rand = rng(77 + c.n)
          const q = { x: 80 + rand() * (w - 160), y: 50 + rand() * (h - 100) }
          const { path, checked } = greedy(q)
          const k = step(c.e, 0.8, Math.max(1, path.length * 0.6))
          const { reached } = graph(ctx, p, style, GRAPH.nodes, GRAPH.edges, {
            path,
            progress: k,
            opacity: c.fade,
          })
          const hops = Math.floor((path.length - 1) * k)
          // The vectors whose distance the search has computed so far: the neighbors of every node it has stood on.
          const seen = new Set(checked.slice(0, hops + 1).flat())
          GRAPH.nodes.forEach((n, i) =>
            point(ctx, p, style, n.x, n.y, seen.has(i) ? "match" : "quiet", {
              opacity: c.fade,
            })
          )
          const entry = GRAPH.nodes[path[0]!]!
          ring(ctx, p, style, entry.x, entry.y, false, c.fade)
          text(ctx, p, style, "ENTRY POINT", entry.x + 12, entry.y - 12, {
            size: 10,
            opacity: c.fade,
            halo: true,
          })
          query(ctx, p, style, q.x, q.y, t, step(c.e, 0.2) * c.fade)
          if (reached) {
            const end = GRAPH.nodes[path[path.length - 1]!]!
            ring(ctx, p, style, end.x, end.y, true, c.fade)
            text(ctx, p, style, "CLOSEST", end.x + 12, end.y + 14, {
              size: 10,
              color: p.star,
              opacity: c.fade,
              halo: true,
            })
          }
        }}
      />
    </DiagramFigure>
  )
}

// The reference figures, with where each comes from in qdrant/landing_page.
export const articleFigures = [
  {
    id: "serverless-search-flow",
    name: "Serverless search",
    family: "Sequence",
    source: "documentation/headless/serverless/search-flow",
    Figure: ServerlessSearchFlow,
  },
  {
    id: "write-consistency",
    name: "Write consistency factor",
    family: "Replicas",
    source:
      "documentation/headless/consistency-guarantees/write-consistency-factor",
    Figure: WriteConsistency,
  },
  {
    id: "merge-optimizer",
    name: "Merge optimizer",
    family: "Segments",
    source: "documentation/headless/optimizer/merge",
    Figure: MergeOptimizer,
  },
  {
    id: "memory-tiers",
    name: "Memory tiers",
    family: "Memory",
    source: "documentation/headless/memory-tiers/tiers",
    Figure: MemoryTiers,
  },
  {
    id: "fusion",
    name: "Fusion",
    family: "Search results",
    source: "documentation/headless/search/fusion",
    Figure: Fusion,
  },
  {
    id: "float32-to-int8",
    name: "float32 to int8",
    family: "Quantization",
    source: "articles/headless/scalar-quantization/float32-to-int8-conversion",
    Figure: Float32ToInt8,
  },
  {
    id: "hnsw-search",
    name: "HNSW search",
    family: "Graphs",
    source: "documentation/headless/vector-search/hnsw-graph",
    Figure: HnswSearch,
  },
]
