"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { CYCLE, make, type Run } from "../storage"
import { bars, chip, connector, container, cycle, measure, port, query, span, text, type DiagramStyle } from "@qdrant/diagrams/kit"
import { clamp, ease } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Memory-efficient storage in the kit (2026-12-01): the same tiers and timing as ../storage.tsx
// (manage-data/storage), drawn in the page's style. RAM and disk are containers in the style's material, lit while
// they're read; the query and its two steps down (rescore, then the results) are connectors leaving through ports; the
// structures are chips; the two vector bars stay to scale (binary is 1/32 of float32), the originals read on disk as
// spans; the top result carries the key mark.

type State = { w: number; h: number; p: Palette; still: boolean; n: number; run: Run }

// Labels in a row, two spaces apart, in their own colors (lib's labelRow, in the style's tracking).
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
}

// A port drawn at an opacity (the kit's port has none).
function portAt(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  y: number,
  lit: number,
  o: number
) {
  if (o <= 0) return
  ctx.save()
  ctx.globalAlpha = o
  port(ctx, p, s, x, y, lit)
  ctx.restore()
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. STORAGE, MEMORY TIERS",
    setup: (w, h, p, still) => ({ w, h, p, still, n: 0, run: make(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.run = make(c.n)
      }
      // The original's timing: a fade in and out, and its finished frame (6s) for reduced motion.
      const e = st.still ? 6 : c.e
      const fade = clamp(e / 0.5) * (1 - clamp((e - (CYCLE - 1.2)) / 1))
      const { slivers, results } = st.run

      // The same layout as the original: boxes and gaps grow with the frame, rows at fixed fractions of a box.
      const pad = Math.round(clamp(w * 0.045, 12, 28))
      const x0 = pad
      const x1 = w - pad
      const W = x1 - x0
      const BOX = Math.round(clamp(h * 0.2, 80, 112))
      const MID = Math.round(clamp(h * 0.12, 40, 66))
      const fixed = 32 + BOX + MID + BOX + 52
      const g = clamp((h - 2 * pad - fixed) / 4, 0, 40)
      const top = Math.round((h - fixed - 3 * g) / 2)
      const qy = top + 12
      const ramTop = qy + 20 + g
      const diskTop = ramTop + BOX + MID + g
      const resY = diskTop + BOX + 28 + g + 12
      const at = (k: number) => Math.round(BOX * k)
      const bx = x0 + 14
      const barW = W - 28
      const qx = x0 + 14

      // The query, into RAM.
      const q = clamp((e - 0.6) / 0.3) * fade
      query(ctx, p, s, qx, qy, t, q)
      row(
        ctx,
        p,
        s,
        [
          ["QUERY", p.star],
          ["SEARCH IN RAM", p.label],
        ],
        qx + 20,
        qy,
        { opacity: q }
      )
      const into = ease((e - 0.8) / 0.4)
      if (into > 0 && ramTop - qy > 30)
        connector(
          ctx,
          p,
          s,
          { x: qx, y: qy + 14 },
          { x: qx, y: ramTop - 2 },
          { progress: into, axis: "y", opacity: q, t }
        )

      // RAM: the HNSW graph, the payload index and the quantized vectors, lit while the search runs.
      const searching = e >= 1.2 && e < 2.6
      const lit = clamp((e - 1.2) / 0.3) * (1 - clamp((e - 2.4) / 0.4))
      container(ctx, p, s, { x: x0, y: ramTop, w: W, h: BOX }, { lit: lit * fade, opacity: fade })
      const r1 = ramTop + at(0.25)
      text(ctx, p, s, "RAM", bx, r1, { color: p.star, opacity: fade })
      const chipW = chip(ctx, p, s, [["PAYLOAD INDEX", p.star]], x1 - 10, r1, { opacity: fade, align: "right" })
      chip(ctx, p, s, [["HNSW GRAPH", searching ? p.bright : p.star]], x1 - 10 - chipW - 6, r1, {
        opacity: fade,
        align: "right",
      })
      const r2 = ramTop + at(0.59)
      row(
        ctx,
        p,
        s,
        [
          ["QUANTIZED VECTORS", p.star],
          ["PINNED", p.bright],
        ],
        bx,
        r2,
        { opacity: fade }
      )
      text(ctx, p, s, "BINARY", x1 - 14, r2, { align: "right", opacity: fade })
      // To scale: 1 bit of each 32-bit float.
      const r3 = ramTop + at(0.82)
      const qw = Math.max(2, barW / 32)
      span(ctx, p, s, { y: r3 }, bx, bx + qw, { height: 8, lit, opacity: fade })
      row(
        ctx,
        p,
        s,
        [
          ["1/32", p.bright],
          ["OF FLOAT32", p.label],
        ],
        bx + qw + 10,
        r3,
        { opacity: fade }
      )

      // Rescore: read a few originals from disk.
      const gy = ramTop + BOX + (MID + g) / 2
      const down = ease((e - 2.4) / 0.5)
      const rescoring = e >= 2.4 && e < 3.9
      connector(
        ctx,
        p,
        s,
        { x: qx, y: ramTop + BOX + 3 },
        { x: qx, y: diskTop - 3 },
        { axis: "y", emphasis: down > 0 ? "line" : "quiet", opacity: (0.55 + 0.45 * down) * fade, t }
      )
      portAt(ctx, p, s, qx, ramTop + BOX, down, fade)
      row(
        ctx,
        p,
        s,
        [
          ["RESCORE", rescoring ? p.bright : p.star],
          ["READ ORIGINALS", p.label],
        ],
        qx + 20,
        gy,
        { opacity: (0.55 + 0.45 * down) * fade }
      )

      // Disk, memory-mapped: Gridstore for payloads and the original vectors, lit while the originals are read.
      const read = clamp((e - 2.9) / 0.3) * (1 - clamp((e - 3.7) / 0.4))
      container(ctx, p, s, { x: x0, y: diskTop, w: W, h: BOX }, { lit: read * fade, opacity: fade })
      const d1 = diskTop + at(0.25)
      row(
        ctx,
        p,
        s,
        [
          ["DISK", p.star],
          ["MMAP", p.label],
        ],
        bx,
        d1,
        { opacity: fade }
      )
      chip(
        ctx,
        p,
        s,
        [
          ["GRIDSTORE", p.star],
          ["PAYLOADS", p.label],
        ],
        x1 - 10,
        d1,
        { opacity: fade, align: "right" }
      )
      const d2 = diskTop + at(0.59)
      row(
        ctx,
        p,
        s,
        [
          ["ORIGINAL VECTORS", p.star],
          ["COLD", p.label],
        ],
        bx,
        d2,
        { opacity: fade }
      )
      text(ctx, p, s, "FLOAT32", x1 - 14, d2, { align: "right", opacity: fade })
      // The float32 vectors, full width and neutral (the kit's bars, one plain row 8px tall), and the reads.
      const d3 = diskTop + at(0.82)
      const box = 8 / 0.45
      bars(ctx, p, s, { x: bx, y: d3 - box / 2, w: barW + 52, h: box }, [{ label: "", value: 1 }], {
        labelWidth: 0,
        opacity: fade,
      })
      slivers.forEach((k, i) => {
        const on = clamp((e - 2.9 - i * 0.18) / 0.2) * fade
        if (on <= 0) return
        const sx = Math.round(bx + k * barW)
        span(ctx, p, s, { y: d3 }, sx, sx + 3, { height: 14, lit: 1, opacity: on })
      })

      // The top results, scored on the originals.
      const out = ease((e - 3.8) / 0.4)
      const ay = diskTop + BOX
      connector(
        ctx,
        p,
        s,
        { x: qx, y: ay + 3 },
        { x: qx, y: resY - 14 },
        { axis: "y", emphasis: out > 0 ? "line" : "quiet", opacity: (0.55 + 0.45 * out) * fade, t }
      )
      portAt(ctx, p, s, qx, ay, out, fade)
      // Scores when they fit (the widest chip the styles draw); ids alone in a narrow frame.
      const scored = W >= 3 * (measure(ctx, p, s, "#0000  0.000") + 13 + 28) + 12
      let cx = x0
      results.forEach((r, i) => {
        const on = clamp((e - 4.1 - i * 0.15) / 0.3) * fade
        const parts: (string | [string, string])[] = scored ? [r.id, [r.score.toFixed(3), p.label]] : [r.id]
        cx += chip(ctx, p, s, parts, cx, resY, { opacity: on, mark: i === 0 ? p.accent : undefined }) + 6
      })
    },
  }
}

export default function StyledStorage({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
