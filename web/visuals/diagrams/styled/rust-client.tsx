"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { chip, connector, cycle, edgeLabel, nodeCard, step, type DiagramStyle } from "@qdrant/diagrams/kit"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// A Rust service on Qdrant, in the kit (PMM, 2026-12-10, for the Rust paid page). Checked 2026-12-10 against
// documentation/interfaces/ (cargo add qdrant-client; gRPC on port 6334) and the qdrant/rust-client README (the
// crate talks to Qdrant over gRPC); the Qdrant engine is written in Rust. Your service, the crate and the engine, left to right (stacked
// on a narrow frame), the gRPC hop labeled where it runs.

const CYCLE = 10
type State = { w: number; h: number; p: Palette; still: boolean }

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. RUST CLIENT, GRPC",
    setup: (w, h, p, still) => ({ w, h, p, still }),
    draw(ctx, { p, w, h, still }, t) {
      const { e, fade } = cycle(t, CYCLE, still)
      const at = (start: number) => step(e, start, 0.4) * fade
      const cards = [
        { kind: "YOUR SERVICE", title: "RUST", sub: "your code" },
        { kind: "CRATE", title: "QDRANT-CLIENT", sub: "cargo add qdrant-client" },
        { kind: "ENGINE", title: "QDRANT", sub: "written in Rust" },
      ]
      const stacked = w < 460
      const CW = stacked ? Math.min(w - 48, 260) : 156
      const CH = 72
      const gap = stacked ? 56 : Math.round((w - 3 * CW - 32) / 2)
      const boxes = cards.map((_, i) =>
        stacked
          ? { x: Math.round((w - CW) / 2), y: 40 + i * (CH + gap), w: CW, h: CH }
          : { x: 16 + i * (CW + gap), y: Math.round(h / 2 - CH / 2) - 24, w: CW, h: CH }
      )
      cards.forEach((c, i) => nodeCard(ctx, p, s, boxes[i]!, { ...c, opacity: at(0.2 + i * 0.5), qdrant: i > 0 }))
      for (let i = 0; i < 2; i++) {
        const a = boxes[i]!
        const b = boxes[i + 1]!
        const from = stacked ? { x: a.x + a.w / 2, y: a.y + a.h } : { x: a.x + a.w, y: a.y + a.h / 2 }
        const to = stacked ? { x: b.x + b.w / 2, y: b.y } : { x: b.x, y: b.y + b.h / 2 }
        const k = step(e, 1.6 + i * 0.6, 0.5)
        const pts = connector(ctx, p, s, from, to, { progress: k, emphasis: i === 1 ? "path" : "line", axis: stacked ? "y" : "x", opacity: fade, t })
        if (i === 1 && pts) edgeLabel(ctx, p, s, pts, "gRPC  6334", { opacity: at(2.4) })
      }
      const last = boxes[2]!
      chip(ctx, p, s, [["IN RUST", p.label], "service, client, engine"], Math.round(w / 2), stacked ? last.y + CH + 32 : last.y + CH + 56, { align: "center", opacity: at(3), brand: "rust" })
    },
  }
}

export default function StyledRustClient({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
