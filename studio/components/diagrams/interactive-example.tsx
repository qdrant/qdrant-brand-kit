"use client"

import * as React from "react"

import {
  field,
  sequence,
  type DiagramStyle,
} from "@qdrant/web/visuals/diagrams/kit"
import { DiagramFigure } from "@qdrant/web/visuals/diagrams/kit/figure"
import {
  SceneCanvas,
  clear,
  type CanvasScene,
  type Palette,
} from "@qdrant/web/visuals/scene"

// The interactive figure (proposal, 2026-11-30) at work: a step-through sequence diagram, the most common interactive
// pattern in qdrant.tech's figures. FastEmbed computes embeddings on the app's side, then the app queries Qdrant with
// the vector (docs: FastEmbed, checked 2026-11-30).

const MESSAGES = [
  { from: 0, to: 1, label: "TEXT" },
  { from: 1, to: 0, label: "VECTOR", reply: true },
  { from: 0, to: 2, label: "QUERY" },
  { from: 2, to: 0, label: "POINTS", reply: true },
]

const STATUS = [
  "The app gives FastEmbed the text; FastEmbed runs the embedding model locally.",
  "FastEmbed returns the vector.",
  "The app sends the vector to Qdrant in a query.",
  "Qdrant returns the nearest points, with their scores.",
]

export function InteractiveExample({
  style,
  tone,
}: {
  style: DiagramStyle
  tone: string
}) {
  const [step, setStep] = React.useState("1")
  const n = Number(step)
  const scene = React.useMemo<
    CanvasScene<{ w: number; h: number; p: Palette }>
  >(
    () => ({
      animate: false,
      setup: ({ width: w, height: h }, p) => ({ w, h, p }),
      draw(ctx, st, t) {
        clear(ctx, st.p, st.w, st.h)
        field(ctx, st.p, style, st.w, st.h, t)
        sequence(
          ctx,
          st.p,
          style,
          { x: 12, y: 8, w: st.w - 24, h: st.h - 16 },
          ["APP", "FASTEMBED", "QDRANT"],
          MESSAGES,
          { step: n }
        )
      },
    }),
    [style, n]
  )
  return (
    <div
      data-web
      data-context="marketing"
      className="w-fit max-w-full rounded-lg border bg-card p-4 text-foreground"
    >
      <DiagramFigure
        label="A search with FastEmbed and Qdrant, step by step"
        title="Embed, then search"
        choices={MESSAGES.map((m, i) => ({
          value: String(i + 1),
          label: `${i + 1} ${m.label}`,
        }))}
        value={step}
        onChange={setStep}
        status={STATUS[n - 1]}
      >
        <div
          data-diagram-tone={tone}
          className="relative h-[240px] w-[552px] max-w-full"
        >
          <SceneCanvas scene={scene} />
        </div>
      </DiagramFigure>
    </div>
  )
}
