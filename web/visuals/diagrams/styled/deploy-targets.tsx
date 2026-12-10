"use client"

import * as React from "react"

import type { Palette } from "../../scene"
import { chip, connector, cycle, nodeCard, step, type DiagramStyle } from "@qdrant/diagrams/kit"
import { StyledCanvas, type StyledDraw } from "./canvas"
import type { StyledProps } from "./index"

// One open source engine, three places to run it, in the kit (PMM, 2026-12-10, for the Open Source paid page).
// Checked 2026-12-10 against documentation/quickstart/ (the qdrant/qdrant Docker image), guides/installation (the
// Helm chart) and cloud-quickstart (Qdrant Cloud): the same engine, Apache 2.0, and the same client code with a
// different URL. Each cycle the client points at the next target, its line the path that matters.

const CYCLE = 4
type State = { w: number; h: number; p: Palette; still: boolean }

function scene(s: DiagramStyle): StyledDraw<State> {
  return {
    caption: "FIG. ONE ENGINE, THREE TARGETS",
    setup: (w, h, p, still) => ({ w, h, p, still }),
    draw(ctx, { p, w, h, still }, t) {
      const c = cycle(t, CYCLE, still)
      const active = c.n % 3
      const targets = [
        { kind: "SELF-HOSTED", title: "DOCKER", sub: "qdrant/qdrant" },
        { kind: "SELF-HOSTED", title: "KUBERNETES", sub: "Helm chart" },
        { kind: "MANAGED", title: "QDRANT CLOUD", sub: "cloud.qdrant.io" },
      ]
      const narrow = w < 460
      const CW = narrow ? Math.min(w - 48, 240) : 160
      const CH = 72
      const gap = narrow ? 16 : Math.round((w - 3 * CW - 32) / 2)
      const top = narrow ? 120 : Math.round(h / 2) - 8
      const boxes = targets.map((_, i) =>
        narrow
          ? { x: Math.round((w - CW) / 2), y: top + i * (CH + gap), w: CW, h: CH }
          : { x: 16 + i * (CW + gap), y: top, w: CW, h: CH }
      )
      const src = { x: Math.round(w / 2), y: 64 }
      chip(ctx, p, s, [["CLIENT", p.label], "QdrantClient(url=QDRANT_URL)"], src.x, src.y - 16, { align: "center" })
      boxes.forEach((b, i) => {
        const on = i === active
        const to = narrow ? { x: b.x, y: b.y + b.h / 2 } : { x: b.x + b.w / 2, y: b.y }
        const from = narrow ? { x: b.x - 16, y: src.y + 8 } : { x: src.x, y: src.y + 8 }
        connector(ctx, p, s, from, to, { emphasis: on ? "path" : "quiet", progress: on ? step(c.e, 0, 0.6) : 1, axis: "y", t })
        nodeCard(ctx, p, s, b, { ...targets[i]!, lit: on ? 1 : 0 })
      })
      const below = narrow ? boxes[2]!.y + CH + 32 : top + CH + 48
      chip(ctx, p, s, [["SAME ENGINE", p.label], "open source, Apache 2.0"], Math.round(w / 2), below, { align: "center", brand: "qdrant" })
    },
  }
}

export default function StyledDeployTargets({ style, tone }: StyledProps) {
  const drawing = React.useMemo(() => scene(style), [style])
  return <StyledCanvas style={style} tone={tone} scene={drawing} />
}
