"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { CYCLE, DOCS, ND, NQ, ROW, SCAN, makeDocs, type Doc } from "../late-interaction"
import { chip, connector, container, heatmap, measure, point, port, setGlow, text, type DiagramStyle } from "@qdrant/diagrams/kit"
import { clamp } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Late interaction in the kit (2026-12-01): the same documents and scoring as ../late-interaction.tsx (8 query token
// vectors against a document's 20, their cosine similarities, each row's maximum summed to the MaxSim score), drawn in
// the page's style. The similarity matrix is the kit's heatmap in a container; each row is scanned left to right with
// its running maximum boxed, then a dashed connector leaves the panel through a port to the row's maximum. The three
// documents are ranked below, the top one the key mark.

// The panel's padding around the cells, and the room above them for the document tokens' labels.
const PAD = 4
const TOP = 28

type State = { w: number; h: number; p: Palette; still: boolean; set: number; docs: Doc[] }

// Labels in a row, two spaces apart, each in its own color, in the style's type.
function row(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  parts: [string, string][],
  x: number,
  y: number,
  opacity: number
) {
  const gap = measure(ctx, p, s, "  ")
  let cursor = x
  for (const [value, color] of parts) {
    text(ctx, p, s, value, cursor, y, { color, opacity })
    cursor += measure(ctx, p, s, value) + gap
  }
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. LATE INTERACTION, MAXSIM",
    setup: (w, h, p, still) => ({ w, h, p, still, set: 0, docs: makeDocs(0) }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      // The original's timing: three documents of 8s each, then a new set; reduced motion shows the second one scored.
      const time = st.still ? CYCLE * 2 + 6 : t
      const set = Math.floor(time / (CYCLE * DOCS))
      if (set !== st.set) {
        st.set = set
        st.docs = makeDocs(set)
      }
      const index = Math.floor((time % (CYCLE * DOCS)) / CYCLE)
      const e = time % CYCLE
      const doc = st.docs[index]
      if (!doc) return
      const fade = 1 - clamp((e - (CYCLE - 0.7)) / 0.6)
      const done = 0.3 + NQ * ROW + 0.2

      // The same sizes as the original: square cells from 14 to 22px; on a phone (under 400px) 9px wide and 16px tall.
      const phone = w < 400
      const cw = Math.max(phone ? 9 : 14, Math.min(22, Math.floor((w - (phone ? 128 : 220)) / ND)))
      const ch = phone ? 16 : cw
      const gw = ND * cw
      const gh = NQ * ch
      const x0 = Math.round((w - (gw + 128)) / 2) + 28
      const y0 = phone ? Math.round((h - (gh + 168)) / 2) + 48 : Math.round(h * 0.42 - gh / 2)
      const mx = x0 + gw + 28
      // Each cell's square: the heatmap's cell, 2px apart, centered in its row.
      const c = Math.min(cw, ch) - 2
      const cellX = x0 + (cw - c) / 2
      const cellY = (i: number) => y0 + i * ch + (ch - c) / 2
      const edge = x0 + gw + PAD - 0.5

      // The matrix panel, with its cells faint until they're scanned, and the token labels.
      container(ctx, p, s, { x: x0 - PAD, y: y0 - TOP, w: gw + 2 * PAD, h: gh + TOP + PAD })
      const empty = Array.from({ length: ND }, () => 0)
      for (let i = 0; i < NQ; i++) heatmap(ctx, p, s, cellX, cellY(i), [empty], { cell: c, gap: cw - c })
      for (let i = 0; i < NQ; i++) text(ctx, p, s, `Q${i}`, x0 - PAD - 8, y0 + i * ch + ch / 2, { align: "right" })
      for (let j = 0; j < ND; j += 5) text(ctx, p, s, `D${j}`, x0 + j * cw + cw / 2, y0 - 14, { align: "center" })
      text(ctx, p, s, "MAX", mx, y0 - 14)
      text(ctx, p, s, `DOC ${doc.id}`, Math.max(16, x0 - 34), y0 - 40, { color: p.star, opacity: fade })

      // Rows, scanned left to right, with the running maximum boxed; a finished row's maximum leaves the panel.
      let sum = 0
      for (let i = 0; i < NQ; i++) {
        const start = 0.3 + i * ROW
        const scanned = Math.floor((e - start) / SCAN)
        if (scanned < 0) continue
        const sims = doc.sim[i]!
        const seen = sims.slice(0, Math.min(ND, scanned + 1))
        let best = 0
        seen.forEach((v, j) => {
          if (v > sims[best]!) best = j
        })
        heatmap(ctx, p, s, cellX, cellY(i), [seen.map((v) => Math.max(0, v))], { cell: c, gap: cw - c, opacity: fade })
        const final = scanned >= ND
        const bx = x0 + best * cw
        const by = y0 + i * ch
        // The box: the style's corners, the family while it scans, a neutral once it's the row's maximum.
        ctx.save()
        ctx.globalAlpha = fade
        ctx.strokeStyle = final ? p.star : p.glow
        ctx.lineWidth = 1
        if (!final) setGlow(ctx, p, s, p.glow, 0.6)
        ctx.beginPath()
        ctx.roundRect(bx + 1.5, by + 1.5, cw - 2, ch - 2, s.radius === 0 ? 0 : 2)
        ctx.stroke()
        ctx.restore()
        if (!final) continue
        sum += doc.max[i]!
        const y = by + ch / 2
        connector(
          ctx,
          p,
          s,
          { x: bx + cw, y },
          { x: mx - 6, y },
          {
            emphasis: "quiet",
            dashed: true,
            head: false,
            opacity: 0.8 * fade,
          }
        )
        ctx.save()
        ctx.globalAlpha = fade
        port(ctx, p, s, edge, y)
        ctx.restore()
        text(ctx, p, s, doc.max[i]!.toFixed(3), mx, y, { color: p.star, opacity: fade })
      }

      // The running sum, then the score.
      connector(
        ctx,
        p,
        s,
        { x: mx, y: y0 + gh + 8.5 },
        { x: mx + 52, y: y0 + gh + 8.5 },
        {
          emphasis: "quiet",
          head: false,
          opacity: fade,
        }
      )
      text(ctx, p, s, `Σ ${sum.toFixed(3)}`, mx, y0 + gh + 24, { color: p.star, opacity: fade })

      // The ranking of the documents scored so far, the top one the key mark.
      const scored = st.docs.filter((_, d) => d < index || (d === index && e >= done))
      const ranked = [...scored].sort((a, b) => b.score - a.score)
      const ly = y0 + gh + 56
      text(ctx, p, s, "RANK  DOC    MAXSIM", x0, ly)
      ranked.forEach((d, r) => {
        const fresh = d === doc ? clamp((e - done) / 0.3) : 1
        const y = ly + 20 + r * 18
        const color = r === 0 ? p.star : p.label
        row(
          ctx,
          p,
          s,
          [
            [`${r + 1}`.padEnd(4, " "), p.label],
            [d.id, color],
            [d.score.toFixed(3), color],
          ],
          x0,
          y,
          fresh
        )
        if (r === 0) point(ctx, p, s, x0 - 11.5, y, "key", { opacity: fresh })
      })
      if (e >= done)
        chip(
          ctx,
          p,
          s,
          phone ? [`MAXSIM ${doc.score.toFixed(3)}`] : [`MAXSIM ${doc.score.toFixed(3)}`, [`${NQ} × ${ND}`, p.label]],
          mx + 60,
          ly + 20,
          { align: "right", opacity: clamp((e - done) / 0.3) * fade }
        )
    },
  }
}

export default function StyledLateInteraction({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
