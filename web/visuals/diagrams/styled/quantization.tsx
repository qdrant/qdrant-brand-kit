"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { CYCLE, D, PITCH, make, type Vector } from "../quantization"
import { axis, cells, chip, connector, cycle, measure, meter, point, text, SIZE, type DiagramStyle } from "@qdrant/diagrams/kit"
import { clamp, ease } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Quantization in the kit (2026-12-01): the same vector and steps as ../quantization.tsx (32 float32 values, scalar
// quantization to int8, round(v / max * 127), then binary quantization, the sign packed into four bytes), drawn in
// the page's style. Float32 values are hairline bars capped with the style's point, int8 values stacks of matched
// points, binary values the kit's cells over an axis with a tick between bytes. Each step's size is a chip and a
// meter; connectors run from one step to the next. The value followed through all three carries the key mark.

type State = { w: number; h: number; p: Palette; still: boolean; n: number; vector: Vector }

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. QUANTIZATION, FLOAT32 TO BINARY",
    setup: (w, h, p, still) => ({ w, h, p, still, n: 0, vector: make(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const c = cycle(t, CYCLE, st.still)
      if (c.n !== st.n) {
        st.n = c.n
        st.vector = make(c.n)
      }
      const { e, fade } = c
      const { v, q, bits, bytes, error, follow } = st.vector

      // The same layout as the original: names and sizes beside the rows from 520px, the rows alone under it.
      const wide = w >= 520
      // The names column 24px narrower than the original's (128), so the style's wider chips fit at 552px.
      const x0 = wide ? 104 : 24
      // The readouts' room on the right, from the widest chip in this style (its letter spacing and padding vary):
      // a 20px gap, the chip and a 12px margin.
      const side = 20 + measure(ctx, p, s, "4 B  32× SMALLER") + 2 * SIZE.chipPad + 12
      const pitch = Math.max(8, Math.min(14, Math.floor((w - x0 - (wide ? side : 24)) / D)))
      const width = pitch * D
      const A = Math.min(36, h * 0.085)
      const rows: [number, number, number] = [h * 0.24, h * 0.53, h * 0.8]
      const col = (j: number) => x0 + j * pitch + pitch / 2
      const xs = x0 + width + 20

      // Guides: an axis per row (the binary one ticked between bytes), and the +1 and -1 lines of the first two.
      rows.forEach((y, r) => {
        axis(ctx, p, s, x0, x0 + width, y, r === 2 ? [0, 1, 2, 3, 4].map((b) => ({ at: b / 4 })) : [])
        if (r === 2) return
        ctx.save()
        ctx.strokeStyle = p.grid
        ctx.lineWidth = 1
        ctx.setLineDash([2, 4])
        ctx.beginPath()
        for (const dy of [-A, A]) {
          ctx.moveTo(x0, Math.round(y + dy) + 0.5)
          ctx.lineTo(x0 + width, Math.round(y + dy) + 0.5)
        }
        ctx.stroke()
        ctx.restore()
      })

      // The value followed through every step: a dashed guide down its column.
      const fx = col(follow)
      const followOn = clamp((e - 1.2) / 0.4) * fade
      for (const [a, b] of [
        [rows[0] - A, rows[0] + A],
        [rows[1] - A, rows[1] + A],
        [rows[2] - 14, rows[2] + 6],
      ] as const)
        connector(
          ctx,
          p,
          s,
          { x: fx, y: a },
          { x: fx, y: b },
          {
            axis: "y",
            emphasis: "quiet",
            dashed: true,
            head: false,
            opacity: followOn,
          }
        )

      // Float32: hairline bars, each capped with the style's point.
      const grow = (j: number) => ease((e - 0.2 - j * 0.025) / 0.5) * fade
      ctx.save()
      ctx.globalAlpha = fade
      ctx.strokeStyle = p.star
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let j = 0; j < D; j++) {
        const k = grow(j)
        if (k <= 0) continue
        ctx.moveTo(col(j), rows[0])
        ctx.lineTo(col(j), rows[0] - v[j]! * A * k)
      }
      ctx.stroke()
      ctx.restore()
      for (let j = 0; j < D; j++) {
        const k = grow(j)
        if (k > 0) point(ctx, p, s, col(j), rows[0] - v[j]! * A * k, "quiet", { opacity: fade })
      }

      // Int8: a stack of matched points per value, one for every 4px of the bar.
      for (let j = 0; j < D; j++) {
        const k = clamp((e - 1.6 - j * 0.03) / 0.3) * fade
        if (k <= 0) continue
        const n = Math.round(((Math.abs(q[j]!) / 127) * A) / PITCH)
        const sign = Math.sign(q[j]!)
        for (let m = 1; m <= n; m++)
          point(ctx, p, s, col(j), rows[1] - sign * m * PITCH, "match", { opacity: k, size: 1.3 / SIZE.match })
      }

      // Binary: one cell per value, lit for 1, empty for 0, and the bytes under them.
      for (let j = 0; j < D; j++) {
        const k = clamp((e - 3 - j * 0.03) / 0.3) * fade
        if (k > 0) cells(ctx, p, s, col(j) - 3, rows[2] - 9, [bits[j] ? "lit" : "empty"], { cell: 6, opacity: k })
      }
      bytes.forEach((byte, b) => {
        const on = clamp((e - 3.3 - b * 0.24) / 0.3) * fade
        text(ctx, p, s, byte, x0 + (b + 0.5) * 8 * pitch, rows[2] + 18, { align: "center", opacity: on })
      })

      // The followed value at each step, with the key mark over it.
      const values = [v[follow]!.toFixed(4), String(q[follow]), String(bits[follow])]
      const starts = [1.2, 2.4, 3.8]
      rows.forEach((y, r) => {
        const on = clamp((e - starts[r]!) / 0.3) * fade
        text(ctx, p, s, values[r]!, fx, r === 2 ? y - 22 : y - A - 12, { align: "center", color: p.star, opacity: on })
      })
      point(ctx, p, s, fx, rows[0] - A - 23, "key", { opacity: followOn, size: 1.5 })

      // Each step: its name and layout on the left, its size in a chip and a meter on the right.
      const steps = [
        { name: "FLOAT32", each: "32 × 4 B", bytes: 128, note: "" },
        { name: "INT8", each: "32 × 1 B", bytes: 32, note: `ERR ${error.toFixed(4)}` },
        { name: "BINARY", each: "32 × 1 BIT", bytes: 4, note: "SIGN" },
      ]
      const appear = [0.6, 2, 3.4]
      if (wide)
        steps.forEach((item, r) => {
          const on = clamp((e - appear[r]!) / 0.4) * fade
          const y = rows[r]!
          text(ctx, p, s, item.name, 24, y - 9, { color: p.star, opacity: on })
          text(ctx, p, s, item.each, 24, y + 9, { opacity: on })
          const size = `${item.bytes} B`
          chip(ctx, p, s, item.bytes === 128 ? [size] : [size, [`${128 / item.bytes}× SMALLER`, p.label]], xs, y - 18, {
            opacity: on,
          })
          meter(ctx, p, s, xs, y - 2, 96, item.bytes / 128, { opacity: on })
          if (item.note) text(ctx, p, s, item.note, xs, y + 16, { opacity: on })
        })

      // Connectors between the steps.
      if (wide)
        for (const r of [0, 1]) {
          const on = clamp((e - appear[r + 1]! + 0.3) / 0.3) * fade
          if (on <= 0) continue
          connector(
            ctx,
            p,
            s,
            { x: 52, y: rows[r]! + 26 },
            { x: 52, y: rows[r + 1]! - 26 },
            {
              axis: "y",
              opacity: on,
              t,
            }
          )
        }
    },
  }
}

export default function StyledQuantization({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
