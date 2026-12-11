"use client"

import * as React from "react"

import type { DiagramStyle, Tone } from "@qdrant/diagrams/kit"
import { usePageDiagramStyle } from "./context"

// The home page's graphics rebuilt with the diagram kit (marketing designer, 2026-12-01, exploring), one file each,
// the same content and behavior as the originals in ../ (each checked against the docs), drawn with the kit's parts in
// any style. Shown only when a page sets a style (context.tsx, the studio's Diagrams, Kit and Articles); otherwise the original.
// Each loads only when it's shown.

export type StyledProps = { style: DiagramStyle; tone: Tone }

const lazy = (load: () => Promise<{ default: React.ComponentType<StyledProps> }>) => React.lazy(load)

export const styledDiagrams = {
  hybrid: lazy(() => import("./hybrid")),
  "late-interaction": lazy(() => import("./late-interaction")),
  "filtered-route": lazy(() => import("./filtered-route")),
  quantization: lazy(() => import("./quantization")),
  projector: lazy(() => import("./projector")),
  rerank: lazy(() => import("./rerank")),
  benchmark: lazy(() => import("./benchmark")),
  indexing: lazy(() => import("./indexing")),
  storage: lazy(() => import("./storage")),
  inference: lazy(() => import("./inference")),
  rag: lazy(() => import("./rag")),
  "agent-memory": lazy(() => import("./agent-memory")),
  recommend: lazy(() => import("./recommend")),
  anomaly: lazy(() => import("./anomaly")),
  // The paid landing pages' three of their own (PMM, 2026-12-10).
  fulltext: lazy(() => import("./fulltext")),
  "rust-client": lazy(() => import("./rust-client")),
  "deploy-targets": lazy(() => import("./deploy-targets")),
}

export type StyledId = keyof typeof styledDiagrams

// The graphic in the page's style, or the original when the page sets none.
export function StyledOr({ id, children }: { id: StyledId; children: React.ReactNode }) {
  const page = usePageDiagramStyle()
  if (!page) return <>{children}</>
  const Styled = styledDiagrams[id]
  return (
    <React.Suspense fallback={null}>
      <Styled key={`${page.style.id}-${page.tone}`} style={page.style} tone={page.tone} />
    </React.Suspense>
  )
}
