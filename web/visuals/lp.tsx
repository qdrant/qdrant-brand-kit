"use client"

import * as React from "react"

import { defaultStyle } from "@qdrant/diagrams/kit"
import { styledDiagrams, type StyledId } from "./diagrams/styled"

// The paid landing pages' diagrams (PMM, 2026-12-10): the kit's diagrams from the home page's set, in the default
// style, one per page (pages/lp.tsx picks which).
export function LpDiagram({ id }: { id: StyledId }) {
  const Diagram = styledDiagrams[id]
  return (
    <React.Suspense fallback={null}>
      <Diagram style={defaultStyle} tone="indigo" />
    </React.Suspense>
  )
}
