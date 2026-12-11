"use client"

import * as React from "react"

import { defaultStyle } from "@qdrant/diagrams/kit"
import { DiagramFrame } from "./diagrams/frame"
import { styledDiagrams, type StyledId } from "./diagrams/styled"

// Each diagram in the frame the home page gives it (visuals/home.tsx), which sets its size.
const frames: Partial<Record<StyledId, { width?: number; aspect: string }>> = {
  rag: { width: 720, aspect: "16 / 9" },
  "agent-memory": { width: 720, aspect: "16 / 9" },
  projector: { width: 720, aspect: "16 / 9" },
  hybrid: { aspect: "552 / 320" },
  "filtered-route": { aspect: "552 / 420" },
  benchmark: { aspect: "1 / 1" },
  fulltext: { aspect: "552 / 420" },
  "rust-client": { aspect: "552 / 420" },
  "deploy-targets": { aspect: "552 / 420" },
}

// The paid landing pages' diagrams (PMM, 2026-12-10): the kit's diagrams from the home page's set, in the default
// style, one per page (pages/lp.tsx picks which).
export function LpDiagram({ id }: { id: StyledId }) {
  const Diagram = styledDiagrams[id]
  return (
    <DiagramFrame {...(frames[id] ?? { aspect: "4 / 3" })}>
      <React.Suspense fallback={null}>
        <Diagram style={defaultStyle} tone="indigo" />
      </React.Suspense>
    </DiagramFrame>
  )
}
