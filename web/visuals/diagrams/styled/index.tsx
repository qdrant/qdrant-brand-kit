"use client"

import * as React from "react"

import type { DiagramStyle, Tone } from "@qdrant/diagrams/kit"

// The home page's graphics rebuilt with the diagram kit (marketing designer, 2026-12-01, exploring), one file each,
// the same content and behavior as the originals in ../ (each checked against the docs), drawn with the kit's parts in
// any style. The paid landing pages show them (visuals/lp.tsx); the home page shows its originals. Until 2026-12-11 a
// page could set a style for every graphic, for the home preview in the studio's Diagrams. Each loads only when it's
// shown.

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
