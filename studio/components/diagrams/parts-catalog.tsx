"use client"

import * as React from "react"

import {
  axis,
  badge,
  bars,
  brace,
  callout,
  cells,
  chip,
  connector,
  container,
  edgeLabel,
  field,
  icon,
  graph,
  heatmap,
  kitParts,
  kitPartsMore,
  band,
  curve,
  dotHistogram,
  ghost,
  hyperplane,
  measureLine,
  numberCells,
  numberLine,
  packet,
  pile,
  plot,
  resultRows,
  ringBuffer,
  segment,
  sequence,
  series,
  threshold,
  venn,
  lanes,
  legend,
  marker,
  meter,
  nodeCard,
  note,
  point,
  query,
  region,
  ring,
  shard,
  span,
  sparkline,
  stack,
  status,
  tableCard,
  text,
  tokens,
  vectorBars,
  vectorText,
  type DiagramStyle,
} from "@qdrant/diagrams/kit"
import { gauss } from "@qdrant/diagrams/lib"
import { neighborGraph, rng, spread } from "@qdrant/diagrams/rand"
import {
  SceneCanvas,
  clear,
  type CanvasScene,
  type Palette,
} from "@qdrant/diagrams/canvas"

// The kit's catalog (studio, Diagrams, Kit; 2026-11-30): every composite part (diagrams/kit/parts.ts) on
// a small example, in the chosen style and family. Values are illustrative unless they say otherwise: the quantization
// sizes are real (float32 4 bytes a dimension, int8 1 byte, binary 1 bit; docs: guides/quantization), 384 is
// all-MiniLM-L6-v2's dimension count, and RRF's k = 2 is Qdrant's default (docs: search/hybrid-queries).

type Ctx = CanvasRenderingContext2D
type Draw = (
  ctx: Ctx,
  p: Palette,
  s: DiagramStyle,
  w: number,
  h: number,
  t: number
) => void

const R = rng(11)
const VALUES = Array.from({ length: 22 }, () =>
  Math.max(-1, Math.min(1, gauss(R) * 0.5))
)
const GRAPH = (() => {
  const pts = spread(22, 300, 130, rng(5)).map((q) => ({
    x: q.x + 30,
    y: q.y + 36,
  }))
  return { pts, edges: neighborGraph(pts, 3).edges }
})()
const HEAT = Array.from({ length: 5 }, (_, i) =>
  Array.from(
    { length: 9 },
    (_, j) => Math.abs(Math.sin(i * 1.7 + j * 0.9)) * 0.9
  )
)

type PartId =
  (typeof kitParts)[number]["id"] | (typeof kitPartsMore)[number]["id"]
const allParts = [...kitParts, ...kitPartsMore]

const demos: Record<PartId, Draw> = {
  "node-card": (ctx, p, s, w, h, t) => {
    const a = nodeCard(
      ctx,
      p,
      s,
      { x: 16, y: 30, w: 124, h: 120 },
      {
        kind: "NODE",
        title: "PEER 1",
        sub: "3 SHARDS",
        status: ["on", "ACTIVE"],
        metrics: [["RAM", "62%"]],
        ports: ["r"],
        // A node in a color (its group's): the shard it sends carries it (design lead, 2026-12-11).
        tint: series(p, 0),
        t,
      }
    )
    const b = nodeCard(
      ctx,
      p,
      s,
      { x: w - 140, y: 30, w: 124, h: 120 },
      {
        kind: "NODE",
        title: "PEER 2",
        sub: "3 SHARDS",
        status: ["busy", "TRANSFER"],
        metrics: [["RAM", "48%"]],
        accent: "top",
        lit: 1,
        ports: ["l"],
        t,
      }
    )
    const pts = connector(ctx, p, s, a.r, b.l, { t, head: true, tint: series(p, 0) })
    edgeLabel(ctx, p, s, pts, "SHARD 3", { tint: series(p, 0) })
  },
  "table-card": (ctx, p, s, w) => {
    const { rows } = tableCard(
      ctx,
      p,
      s,
      { x: 16, y: 18, w: 178 },
      {
        title: "POINT",
        rows: [
          { key: "id", value: "4821", mark: "key" },
          { key: "vector", value: "384 dims", mark: "vector" },
          { key: "city", value: "London", mark: "filter", lit: 1 },
          { key: "color", value: "red" },
        ],
      }
    )
    tableCard(
      ctx,
      p,
      s,
      { x: w - 150, y: 46, w: 134 },
      {
        title: "PAYLOAD INDEX",
        rows: [{ key: "city", value: "keyword", mark: "index", lit: 1 }],
      }
    )
    connector(
      ctx,
      p,
      s,
      rows[2]!.r,
      { x: w - 150, y: 46 + 28 + 2 + 11 },
      { emphasis: "path", head: true }
    )
  },
  note: (ctx, p, s) => {
    note(ctx, p, s, 24, 40, [
      "RECIPROCAL RANK FUSION",
      "SCORE = SUM 1 / (k + RANK)",
      "QDRANT'S DEFAULT k = 2",
    ])
  },
  "edge-label": (ctx, p, s, w, h, t) => {
    const a = { x: 16, y: 80, w: 96, h: 40 }
    container(ctx, p, s, a, { title: "QUERY" })
    const b1 = { x: w - 112, y: 24, w: 96, h: 40 }
    const b2 = { x: w - 112, y: 136, w: 96, h: 40 }
    container(ctx, p, s, b1, { title: "MATCH" })
    container(ctx, p, s, b2, { title: "SKIP" })
    const from = { x: a.x + a.w, y: a.y + a.h / 2 }
    const p1 = connector(
      ctx,
      p,
      s,
      from,
      { x: b1.x, y: b1.y + 20 },
      { emphasis: "path", t }
    )
    const p2 = connector(
      ctx,
      p,
      s,
      from,
      { x: b2.x, y: b2.y + 20 },
      { emphasis: "quiet", dashed: true }
    )
    edgeLabel(ctx, p, s, p1, "TRUE")
    edgeLabel(ctx, p, s, p2, "FALSE")
  },
  callout: (ctx, p, s, w, h, t) => {
    const pts = spread(30, w - 60, h - 60, rng(8)).map((q) => ({
      x: q.x + 30,
      y: q.y + 30,
    }))
    pts.forEach((q, i) => point(ctx, p, s, q.x, q.y, i === 4 ? "key" : "quiet"))
    ring(ctx, p, s, pts[4]!.x, pts[4]!.y, true)
    query(ctx, p, s, w / 2, h / 2, t)
    callout(
      ctx,
      p,
      s,
      { x: w / 2 + 12, y: h / 2 },
      { x: w - 40, y: h / 2 - 50 },
      "QUERY"
    )
    const k = pts[4]!
    callout(
      ctx,
      p,
      s,
      k,
      { x: k.x + (k.x < w / 2 ? 50 : -50), y: k.y + (k.y < h / 2 ? 30 : -30) },
      "NEAREST"
    )
  },
  brace: (ctx, p, s, w) => {
    vectorBars(ctx, p, s, 24, 70, VALUES, { height: 40 })
    brace(
      ctx,
      p,
      s,
      { x: 24, y: 100 },
      { x: 24 + VALUES.length * 5 - 2, y: 100 },
      "384 DIMENSIONS"
    )
    cells(
      ctx,
      p,
      s,
      w - 150,
      60,
      ["used", "used", "used", "lit", "empty", "empty"],
      { cell: 16 }
    )
    brace(
      ctx,
      p,
      s,
      { x: w - 150, y: 84 },
      { x: w - 150 + 4 * 19 - 3, y: 84 },
      "FULL"
    )
  },
  legend: (ctx, p, s) => {
    legend(
      ctx,
      p,
      s,
      [
        ["family", "INDEXED"],
        ["bright", "VISITED"],
        ["key", "RESULT"],
      ],
      20,
      70
    )
    legend(
      ctx,
      p,
      s,
      [
        ["quiet", "FILTERED OUT"],
        ["line", "EDGE"],
        ["dashed", "REPLICA"],
      ],
      20,
      110
    )
  },
  lanes: (ctx, p, s, w, h) => {
    const ls = lanes(ctx, p, s, { x: 12, y: 16, w: w - 24, h: h - 28 }, [
      "INGEST",
      "INDEX",
      "SEARCH",
    ])
    const items = [
      ["EMBED", "UPSERT"],
      ["HNSW", "PAYLOAD"],
      ["QUERY", "RERANK"],
    ]
    ls.forEach((l, i) =>
      items[i]!.forEach((it, j) =>
        // Each lane's steps in its series color: they're categories (design lead, 2026-12-11).
        chip(ctx, p, s, [it], l.x + l.w / 2, l.y + 64 + j * 40, {
          align: "center",
          tint: series(p, i),
        })
      )
    )
  },
  region: (ctx, p, s, w, h) => {
    const half = (w - 40) / 2
    for (let i = 0; i < 2; i++) {
      const b = { x: 16 + i * (half + 8), y: 20, w: half, h: h - 40 }
      region(ctx, p, s, b, `ZONE ${String.fromCharCode(65 + i)}`, {
        aside: "1 NODE",
      })
      container(
        ctx,
        p,
        s,
        { x: b.x + 14, y: b.y + 34, w: b.w - 28, h: 70 },
        { title: `NODE ${i + 1}` }
      )
      shard(ctx, p, s, b.x + 26, b.y + 70, { label: "1", lit: i === 0 ? 1 : 0 })
      shard(ctx, p, s, b.x + 50, b.y + 70, { label: "2", lit: i === 1 ? 1 : 0 })
    }
  },
  axis: (ctx, p, s, w, h) => {
    axis(
      ctx,
      p,
      s,
      24,
      w - 24,
      h - 40,
      [0, 0.25, 0.5, 0.75, 1].map((at) => ({ at, label: `${at * 200}MS` })),
      { grid: h - 70 }
    )
  },
  span: (ctx, p, s, w, h, t) => {
    const x0 = 120
    const x1 = w - 52
    const at = (ms: number) => x0 + ((x1 - x0) * ms) / 200
    axis(
      ctx,
      p,
      s,
      x0,
      x1,
      26,
      [0, 0.5, 1].map((a) => ({ at: a, label: `${a * 200}MS` })),
      { above: true }
    )
    const rows: [string, number, number, number, string, number][] = [
      ["QUERY", 0, 0, 180, "180MS", 0],
      ["EMBED", 1, 0, 40, "40MS", 0],
      ["SEARCH", 1, 40, 150, "110MS", 1],
      ["RERANK", 1, 150, 180, "30MS", 0],
    ]
    const k = ((t * 0.5) % 1.6) / 1.2
    rows.forEach(([label, depth, a, b, dur, lit], i) =>
      span(
        ctx,
        p,
        s,
        { y: 50 + i * 30, label, labelX: 16, depth },
        at(a),
        at(b),
        // The stages under the query, each in its series color (design lead, 2026-12-11).
        { duration: dur, lit, progress: k * 1.2 - i * 0.1, tint: depth ? series(p, i - 1) : undefined }
      )
    )
  },
  marker: (ctx, p, s, w, h) => {
    axis(
      ctx,
      p,
      s,
      24,
      w - 24,
      h - 30,
      [0, 0.5, 1].map((at) => ({ at }))
    )
    sparkline(
      ctx,
      p,
      s,
      { x: 24, y: 50, w: w - 48, h: h - 100 },
      [0.2, 0.3, 0.25, 0.5, 0.45, 0.7, 0.6, 0.8, 0.75]
    )
    marker(ctx, p, s, w * 0.6, 40, h - 30, "THRESHOLD")
  },
  bars: (ctx, p, s, w) => {
    bars(
      ctx,
      p,
      s,
      { x: 16, y: 30, w: w - 32, h: 120 },
      [
        { label: "FLOAT32", value: 1, shown: "4 B" },
        { label: "INT8", value: 0.25, shown: "1 B" },
        { label: "BINARY", value: 1 / 32, shown: "1 BIT" },
      ],
      { highlight: 1 }
    )
    chip(ctx, p, s, [["PER DIMENSION", p.label]], 16, 170)
  },
  stack: (ctx, p, s, w) => {
    stack(ctx, p, s, { x: 20, y: 70, w: w - 40, h: 16 }, [
      { label: "VECTORS", value: 6 },
      { label: "HNSW", value: 2 },
      { label: "PAYLOAD", value: 1.5 },
    ])
  },
  sparkline: (ctx, p, s, w) => {
    container(ctx, p, s, { x: 20, y: 40, w: w - 40, h: 110 }, { title: "QPS" })
    sparkline(
      ctx,
      p,
      s,
      { x: 36, y: 74, w: w - 72, h: 56 },
      [0.3, 0.35, 0.5, 0.42, 0.6, 0.55, 0.72, 0.68, 0.8, 0.76]
    )
  },
  meter: (ctx, p, s, w) => {
    meter(ctx, p, s, 20, 70, w - 110, 0.62, { label: "RAM", shown: "62%" })
    meter(ctx, p, s, 20, 130, w - 110, 0.98, {
      label: "RECALL@10",
      shown: "0.98",
    })
  },
  heatmap: (ctx, p, s) => {
    heatmap(ctx, p, s, 70, 44, HEAT, { cell: 14, key: [2, 5] })
    ;["Q1", "Q2", "Q3", "Q4", "Q5"].forEach((q, i) =>
      text(ctx, p, s, q, 60, 51 + i * 16, { size: 10, align: "right" })
    )
    text(ctx, p, s, "DOCUMENT TOKENS", 70, 32, { size: 10 })
    text(ctx, p, s, "MAXSIM", 70 + 9 * 16 + 8, 51 + 2 * 16, {
      size: 10,
      color: p.star,
    })
  },
  cells: (ctx, p, s) => {
    cells(
      ctx,
      p,
      s,
      24,
      50,
      [
        "used",
        "used",
        "used",
        "lit",
        "used",
        "removed",
        "used",
        "empty",
        "empty",
        "key",
      ],
      {
        cell: 18,
        gap: 4,
        labels: ["", "", "", "NEW", "", "DELETED", "", "", "", ""],
      }
    )
    cells(
      ctx,
      p,
      s,
      24,
      120,
      Array.from({ length: 24 }, (_, i) =>
        i < 15 ? "used" : i < 17 ? "lit" : "empty"
      ),
      { cell: 10, gap: 2, cols: 24 }
    )
  },
  tokens: (ctx, p, s) => {
    tokens(ctx, p, s, ["vector", "search", "in", "qdrant"], 20, 70, {
      lit: [0, 1],
    })
    tokens(ctx, p, s, ["dense", "sparse", "hybrid"], 20, 120, { key: 2 })
  },
  "vector-text": (ctx, p, s) => {
    vectorText(ctx, p, s, VALUES, 20, 80, { shown: 5, size: 12 })
    vectorBars(ctx, p, s, 20, 130, VALUES)
  },
  graph: (ctx, p, s, w, h, t) => {
    const path = [
      0,
      ...GRAPH.edges
        .filter(([a]) => a === 0)
        .map(([, b]) => b)
        .slice(0, 1),
    ]
    let cur = path[path.length - 1]!
    for (let i = 0; i < 4; i++) {
      const next = GRAPH.edges.find(
        ([a, b]) =>
          (a === cur && !path.includes(b)) || (b === cur && !path.includes(a))
      )
      if (!next) break
      cur = next[0] === cur ? next[1] : next[0]
      path.push(cur)
    }
    const k = ((t * 0.4) % 1.5) / 1.2
    const { reached } = graph(ctx, p, s, GRAPH.pts, GRAPH.edges, {
      path,
      progress: k,
    })
    GRAPH.pts.forEach((q, i) =>
      point(ctx, p, s, q.x, q.y, path.includes(i) ? "match" : "quiet")
    )
    if (reached)
      ring(
        ctx,
        p,
        s,
        GRAPH.pts[path[path.length - 1]!]!.x,
        GRAPH.pts[path[path.length - 1]!]!.y,
        true
      )
  },
  badge: (ctx, p, s, w) => {
    ;[1, 2, 3, 4].forEach((n, i) => {
      const x = 40 + i * ((w - 80) / 3)
      badge(ctx, p, s, n, x, 90, { key: n === 4, lit: n <= 3 ? 1 : 1 })
      if (i < 3)
        connector(
          ctx,
          p,
          s,
          { x: x + 14, y: 90 },
          { x: x + (w - 80) / 3 - 14, y: 90 },
          { head: true }
        )
    })
  },
  status: (ctx, p, s, w, h, t) => {
    ;(["on", "off", "busy", "done", "failed"] as const).forEach((st, i) =>
      status(ctx, p, s, st, st.toUpperCase(), 24, 36 + i * 28, { t })
    )
  },
  icon: (ctx, p, s, w) => {
    const names = [
      "document",
      "image",
      "person",
      "agent",
      "model",
      "server",
      "database",
      "search",
      "filter",
      "alert",
    ] as const
    names.forEach((n, i) => {
      const x = 40 + (i % 5) * ((w - 80) / 4)
      const y = 60 + Math.floor(i / 5) * 76
      icon(ctx, p, n, x, y, { size: 24, color: p.star })
      text(ctx, p, s, n.toUpperCase(), x, y + 26, { size: 10, align: "center" })
    })
  },
  sequence: (ctx, p, s, w, h, t) => {
    const step = 1 + (Math.floor(t / 1.2) % 4)
    sequence(
      ctx,
      p,
      s,
      { x: 8, y: 6, w: w - 16, h: h - 12 },
      ["APP", "FASTEMBED", "QDRANT"],
      [
        { from: 0, to: 1, label: "TEXT" },
        { from: 1, to: 0, label: "VECTOR", reply: true },
        { from: 0, to: 2, label: "QUERY" },
        { from: 2, to: 0, label: "POINTS", reply: true },
      ],
      { step }
    )
  },
  "result-rows": (ctx, p, s, w) => {
    resultRows(ctx, p, s, { x: 16, y: 20, w: w - 32, h: 160 }, [
      { id: "#4821", score: 0.912 },
      { id: "#1532", score: 0.874, group: 1 },
      { id: "#7733", score: 0.851, group: 1 },
      { id: "#3366", score: 0.802, group: 2 },
      { id: "#5921", score: 0.77, lost: true },
    ])
  },
  "number-cells": (ctx, p, s) => {
    numberCells(ctx, p, s, VALUES, 16, 70, { cell: 40, shown: 6 })
    numberCells(ctx, p, s, VALUES, 16, 130, {
      cell: 36,
      shown: 6,
      chunk: 2,
      lit: [2, 3],
    })
    text(ctx, p, s, "CHUNKS OF 2", 16, 166, { size: 10 })
  },
  segment: (ctx, p, s, w, h, t) => {
    const pts = (
      n: number,
      f: (i: number) => "point" | "new" | "deleted" | number
    ) => Array.from({ length: n }, (_, i) => f(i))
    segment(
      ctx,
      p,
      s,
      { x: 12, y: 24, w: 106, h: 100 },
      pts(14, (i) => (i > 11 ? "new" : "point")),
      { state: "appendable", title: "APPEND", perRow: 6 }
    )
    segment(
      ctx,
      p,
      s,
      { x: 127, y: 24, w: 106, h: 100 },
      pts(18, (i) => (i % 5 === 2 ? "deleted" : "point")),
      { state: "optimizing", title: "OPTIMIZE", perRow: 6, t }
    )
    segment(
      ctx,
      p,
      s,
      { x: 242, y: 24, w: 106, h: 100 },
      pts(18, (i) => i % 3),
      { state: "indexed", title: "TENANTS", perRow: 6 }
    )
    text(ctx, p, s, "POINTS AS BARS · GROUPS IN SERIES COLORS", 12, 150, {
      size: 10,
    })
  },
  "ring-buffer": (ctx, p, s, w, h) => {
    ringBuffer(
      ctx,
      p,
      s,
      w * 0.28,
      h / 2,
      56,
      [true, true, true, false, false, false, false, false],
      { head: 0, tail: 3, title: "SQ" }
    )
    ringBuffer(
      ctx,
      p,
      s,
      w * 0.72,
      h / 2,
      56,
      [false, false, true, true, false, false, false, false],
      { head: 2, tail: 4, title: "CQ" }
    )
  },
  pile: (ctx, p, s) => {
    const b = { x: 60, y: 70, w: 150, h: 60 }
    const badgeAfter = pile(ctx, p, s, b, 10)
    container(ctx, p, s, b, { title: "EMBED BATCH" })
    badgeAfter()
  },
  ghost: (ctx, p, s, w) => {
    container(ctx, p, s, { x: 24, y: 60, w: 120, h: 70 }, { title: "NODE 1" })
    ghost(ctx, p, s, { x: w - 144, y: 60, w: 120, h: 70 })
    text(ctx, p, s, "NODE 2", w - 132, 74, { color: p.dim })
    connector(
      ctx,
      p,
      s,
      { x: 144, y: 95 },
      { x: w - 144, y: 95 },
      { dashed: true, emphasis: "quiet" }
    )
  },
  plot: (ctx, p, s, w, h) => {
    const b = plot(
      ctx,
      p,
      s,
      { x: 12, y: 16, w: w - 28, h: h - 30 },
      { x: "RAM", y: "LATENCY", illustrative: true }
    )
    band(ctx, p, s, b, 0.75, 1, { label: "OVER BUDGET", key: true })
    threshold(ctx, p, s, b, 0.75, "RAM LIMIT")
    curve(ctx, p, s, b, [0.1, 0.15, 0.22, 0.35, 0.5, 0.7, 0.92])
  },
  curve: (ctx, p, s, w, h, t) => {
    const b = plot(
      ctx,
      p,
      s,
      { x: 12, y: 16, w: w - 28, h: h - 30 },
      { x: "EF", y: "RECALL", illustrative: true }
    )
    const k = ((t * 0.4) % 1.4) / 1.1
    curve(ctx, p, s, b, [0.3, 0.55, 0.7, 0.8, 0.86, 0.9, 0.92], {
      area: true,
      progress: k,
      label: "HNSW",
    })
    curve(ctx, p, s, b, [0.2, 0.4, 0.55, 0.65, 0.72, 0.76, 0.78], {
      i: 2,
      dashed: true,
      progress: k,
      label: "QUANTIZED",
    })
  },
  venn: (ctx, p, s, w, h) => {
    venn(ctx, p, s, w / 2, h / 2 + 10, 62, ["FULL-TEXT", "VECTOR"], {
      overlap: "HYBRID",
    })
  },
  hyperplane: (ctx, p, s, w, h) => {
    const b = { x: 12, y: 12, w: w - 24, h: h - 24 }
    const pts = spread(30, b.w - 20, b.h - 20, rng(19)).map((q) => ({
      x: q.x + 22,
      y: q.y + 22,
    }))
    hyperplane(ctx, p, s, b, { x: w / 2, y: h / 2 }, -0.5, {
      tint: 0,
      label: "+ CONTEXT",
    })
    // The tinted side is the normal's: (-sin a, cos a) for the plane's angle a.
    pts.forEach((q) =>
      point(
        ctx,
        p,
        s,
        q.x,
        q.y,
        (q.x - w / 2) * -Math.sin(-0.5) + (q.y - h / 2) * Math.cos(-0.5) > 0
          ? "match"
          : "quiet"
      )
    )
  },
  "number-line": (ctx, p, s, w) => {
    numberLine(
      ctx,
      p,
      s,
      24,
      w - 24,
      70,
      [
        { value: 0.2, label: "A", i: 0 },
        { value: 0.55, label: "B", i: 1 },
        { value: 0.9, label: "C", key: true },
      ],
      { title: "NORMALIZED SCORE" }
    )
    numberLine(
      ctx,
      p,
      s,
      24,
      w - 24,
      150,
      [
        { value: 4, label: "A", i: 0 },
        { value: 12.5, label: "B", i: 1 },
      ],
      { lo: 0, hi: 15, title: "BM25" }
    )
  },
  "dot-histogram": (ctx, p, s, w, h) => {
    const counts = [1, 1, 2, 3, 5, 7, 9, 10, 9, 7, 5, 3, 2, 1, 1, 1]
    dotHistogram(ctx, p, s, 24, h - 30, counts, { band: [2, 13] })
    text(ctx, p, s, "0.99 QUANTILE", 24, 24, { size: 10 })
  },
  "measure-line": (ctx, p, s, w, h) => {
    point(ctx, p, s, 60, h / 2, "match", { size: 2 })
    point(ctx, p, s, w - 60, h / 2, "key", { size: 2 })
    measureLine(
      ctx,
      p,
      s,
      { x: 60, y: h / 2 + 24 },
      { x: w - 60, y: h / 2 + 24 },
      "MARGIN"
    )
  },
  series: (ctx, p, s, w) => {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = series(p, i)
      ctx.fillRect(24 + i * ((w - 48) / 5), 70, (w - 48) / 5 - 6, 40)
      text(ctx, p, s, String(i + 1), 24 + i * ((w - 48) / 5) + 4, 124, {
        size: 10,
      })
    }
    text(ctx, p, s, "TEAL  BLUE  ORANGE  PURPLE  GREEN", 24, 150, {
      size: 10,
    })
  },
  packet: (ctx, p, s, w, h, t) => {
    const a = { x: 30, y: h / 2 }
    const b = { x: w - 30, y: h / 2 - 40 }
    const pts = connector(ctx, p, s, a, b, { head: true })
    for (let i = 0; i < 3; i++)
      packet(ctx, p, s, pts, (t * 0.35 + i / 3) % 1, { i })
  },
  brandmark: (ctx, p, s, w) => {
    chip(ctx, p, s, ["KUBERNETES OPERATOR"], 20, 40)
    chip(ctx, p, s, ["QDRANT CLOUD"], 20, 80)
    chip(ctx, p, s, ["PYTHON", ["SDK", p.label]], 20, 120)
    chip(ctx, p, s, ["LANGCHAIN"], 20, 160)
    container(ctx, p, s, { x: w - 160, y: 30, w: 140, h: 60 }, { title: "AWS" })
    container(
      ctx,
      p,
      s,
      { x: w - 160, y: 110, w: 140, h: 60 },
      { title: "DOCKER" }
    )
  },
}

const W = 360
const H = 200

function partScene(
  style: DiagramStyle,
  draw: Draw
): CanvasScene<{ w: number; h: number; p: Palette }> {
  return {
    setup: ({ width: w, height: h }, p) => ({ w, h, p }),
    draw(ctx, st, t) {
      clear(ctx, st.p, st.w, st.h)
      field(ctx, st.p, style, st.w, st.h, t)
      draw(ctx, st.p, style, st.w, st.h, t)
    },
  }
}

function PartCanvas({ style, id }: { style: DiagramStyle; id: PartId }) {
  const scene = React.useMemo(() => partScene(style, demos[id]), [style, id])
  return (
    <div className="relative" style={{ width: W, height: H }}>
      <SceneCanvas scene={scene} />
    </div>
  )
}

// Every part, each on its example, in one style and family, in the studio's theme.
export function PartsCatalog({
  style,
  tone,
}: {
  style: DiagramStyle
  tone?: string
}) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(360px,1fr))] gap-6">
      {allParts.map((part) => (
        <li key={part.id} className="flex flex-col gap-2">
          <div
            data-web
            data-context="marketing"
            className="w-fit overflow-hidden rounded-lg border bg-(--card) text-foreground"
          >
            <div data-diagram-tone={tone ?? style.tone}>
              <PartCanvas style={style} id={part.id} />
            </div>
          </div>
          <p className="text-sm">
            {part.name}{" "}
            <span className="font-mono text-xs text-muted-foreground">
              {part.id}
            </span>
          </p>
          <p className="max-w-[360px] text-xs text-muted-foreground">
            {part.for}
          </p>
        </li>
      ))}
    </ul>
  )
}
