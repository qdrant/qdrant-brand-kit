"use client"

import * as React from "react"

import { alpha, type Palette } from "../../scene"
import { CYCLE, FOUND, MEMORIES, QUERY, STEP, STORED, found, ranked } from "../agent-memory"
import {
  badge,
  connector,
  container,
  cycle,
  measure,
  point,
  port,
  setGlow,
  step,
  text,
  type DiagramStyle,
} from "@qdrant/diagrams/kit"
import { clamp } from "@qdrant/diagrams/rand"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// Agent memory in the kit (2026-12-01): the same three steps as ../agent-memory.tsx (mcp-server-qdrant's two tools:
// qdrant-store writes a memory with its metadata, qdrant-find returns the most similar ones), drawn in the page's
// style. The steps, the agent and Qdrant's memory are containers in the style's material, the steps numbered with
// badges; the two tools are lanes between ports, their calls connectors; the best match is the key mark.

// A container's title sits inside its top 24px (kit/draw.ts, container), so the content starts under it.
const HEAD = 24

type State = { w: number; h: number; p: Palette; still: boolean }

// The other matches join the find lane's return: a bracket just left of the memory, in the family, with the style's
// line width, dash and corners (the kit's connectors route between two sides, not back to the same one).
function bracket(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  s: DiagramStyle,
  x: number,
  from: number,
  to: number,
  opacity: number
) {
  const r = Math.min(s.radius, 4)
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.strokeStyle = alpha(p.glow, 0.7)
  ctx.lineWidth = s.connector.width
  if (s.connector.dash) ctx.setLineDash(s.connector.dash)
  setGlow(ctx, p, s, p.glow, 0.5)
  ctx.beginPath()
  ctx.moveTo(x - 0.5, from)
  ctx.arcTo(x - 8, from, x - 8, to, r)
  ctx.arcTo(x - 8, to, x - 2, to, r)
  ctx.lineTo(x - 2, to)
  ctx.stroke()
  ctx.restore()
}

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. AGENT MEMORY, MCP",
    setup: (w, h, p, still) => ({ w, h, p, still }),
    draw(ctx, st, t) {
      const { p, w, h } = st
      const { e, fade } = cycle(t, CYCLE, st.still)
      const at = (start: number, length = 0.4) => step(e, start, length) * fade
      const wide = w >= 520
      const stage = e >= STEP[2]! ? 2 : e >= STEP[1]! ? 1 : 0
      const local = e - STEP[stage]!

      // The same layout as the original: the steps, the agent, the two lanes and the memory, left to right.
      const m = wide ? 24 : 10
      const cy = Math.round(h / 2) + (wide ? 0 : 10)
      const SW = wide ? 108 : 0
      const AW = wide ? 96 : 52
      const MW = wide ? 256 : Math.max(120, w - 2 * m - AW - 100)
      const ax = m + (wide ? SW + 24 : 0)
      const mx = w - m - MW
      const laneA = ax + AW
      const laneB = mx
      const gap = wide ? 32 : 26
      const rowY = MEMORIES.map((_, i) => Math.round(cy - 2 * gap + i * gap))
      const top = rowY[0]! - 12 - HEAD - 4

      // The steps, numbered, the current one the key mark.
      if (wide) {
        container(ctx, p, s, { x: m, y: top, w: SW, h: rowY[0]! + 84 - top }, { title: "STEPS" })
        const tools = ["STORE", "STORE", "FIND"]
        tools.forEach((tool, i) => {
          const current = i === stage && fade > 0.5
          const y = rowY[0]! + 8 + i * 30
          const opacity = i <= stage || fade < 1 ? 1 : 0.45
          badge(ctx, p, s, i + 1, m + 20, y, { key: current, lit: current ? 1 : 0, opacity })
          text(ctx, p, s, tool, m + 38, y + 0.5, { color: current ? p.bright : p.label, opacity })
        })
      }

      // The agent, lit once it has the memories it found.
      const used = stage === 2 ? at(STEP[2]! + 3, 0.4) : 0
      container(ctx, p, s, { x: ax, y: cy - 46, w: AW, h: 92 }, { lit: used })
      text(ctx, p, s, "AGENT", ax + AW / 2, cy - 10, { align: "center", color: p.star })
      text(ctx, p, s, `STEP ${stage + 1}`, ax + AW / 2, cy + 10, { align: "center", opacity: 1 - used })
      text(ctx, p, s, wide ? `+${FOUND} MEMORIES` : `+${FOUND}`, ax + AW / 2, cy + 10, {
        align: "center",
        color: p.bright,
        opacity: used,
      })

      // Qdrant's memory.
      container(
        ctx,
        p,
        s,
        { x: mx, y: top, w: MW, h: rowY[MEMORIES.length - 1]! + 16 - top },
        { title: "QDRANT  MEMORY" }
      )

      // The lanes: qdrant-store above, qdrant-find below, each between two ports.
      const upper = cy - 22
      const lower = rowY[ranked[0]!.i]!
      const laneW = laneB - laneA
      for (const y of [upper, lower])
        connector(ctx, p, s, { x: laneA, y: y + 0.5 }, { x: laneB, y: y + 0.5 }, { emphasis: "quiet", head: false })
      text(ctx, p, s, "qdrant-store", laneA + 10, upper - 10, { color: stage < 2 ? p.star : p.label })
      text(ctx, p, s, "qdrant-find", laneA + 10, lower + 14, { color: stage === 2 ? p.star : p.label })
      const storing = stage < 2 ? fade : 0
      const finding = stage === 2 ? fade : 0
      for (const x of [laneA, laneB]) {
        port(ctx, p, s, x, upper + 0.5, storing)
        port(ctx, p, s, x, lower + 0.5, finding)
      }

      // A card of two lines in the lane, above or below it.
      const card = (y: number, lines: [string, string][], opacity: number) => {
        if (!wide || laneW <= 140 || opacity <= 0) return
        container(ctx, p, s, { x: laneA + 10, y, w: Math.min(laneW - 20, 148), h: 46 }, { opacity })
        lines.forEach(([value, color], i) => text(ctx, p, s, value, laneA + 18, y + 15 + i * 18, { color, opacity }))
      }

      if (stage < 2) {
        // Store: the memory and its metadata go to Qdrant, then show up in it.
        const memory = MEMORIES[STORED + stage]!
        const shown = clamp(local / 0.4) * (1 - clamp((local - 2.9) / 0.3)) * fade
        card(
          upper - 74,
          [
            [memory.text, p.star],
            [memory.meta, p.label],
          ],
          shown
        )
        connector(
          ctx,
          p,
          s,
          { x: laneA, y: upper + 0.5 },
          { x: laneB - 2, y: upper + 0.5 },
          {
            progress: step(local, 0.6, 0.6),
            emphasis: "path",
            opacity: fade,
            t,
          }
        )
      } else {
        // Find: the query goes to Qdrant, the most similar memories come back.
        card(
          lower + 28,
          [
            ["query", p.label],
            [QUERY, p.star],
          ],
          clamp(local / 0.4) * fade
        )
        connector(
          ctx,
          p,
          s,
          { x: laneA, y: lower - 3.5 },
          { x: laneB - 2, y: lower - 3.5 },
          {
            progress: step(local, 0.6, 0.6),
            emphasis: "line",
            opacity: fade,
            t,
          }
        )
        connector(
          ctx,
          p,
          s,
          { x: laneB, y: lower + 4.5 },
          { x: laneA + 2, y: lower + 4.5 },
          {
            progress: step(local, 2.1, 0.6),
            emphasis: "path",
            opacity: fade,
            t,
          }
        )
      }

      // The memories: what's there, the new ones as they're stored, and the matches once found.
      const scored = stage === 2 ? at(STEP[2]! + 1.3, 0.5) : 0
      MEMORIES.forEach((memory, i) => {
        const stored = i < STORED ? 1 : i - STORED < stage ? fade : at(STEP[i - STORED]! + 1.2, 0.4)
        const r = found.get(i)
        const on = stored * (r === undefined ? 1 - 0.55 * scored : 1)
        if (on <= 0) return
        const y = rowY[i]!
        let left = mx + 10
        if (r === 0 && scored > 0) {
          point(ctx, p, s, left + 2, y, "key", { opacity: on })
          left += 12
        }
        if (wide) {
          text(ctx, p, s, memory.id, left, y, { opacity: on })
          left += measure(ctx, p, s, `${memory.id}  `)
        }
        text(ctx, p, s, memory.text, left, y, { color: p.star, opacity: on })
        if (r !== undefined && wide)
          text(ctx, p, s, memory.score.toFixed(2), mx + MW - 10, y, { align: "right", opacity: on * scored })
      })
      if (scored > 0) ranked.slice(1).forEach((memory) => bracket(ctx, p, s, mx, rowY[memory.i]!, lower + 4.5, scored))
    },
  }
}

export default function StyledAgentMemory({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
