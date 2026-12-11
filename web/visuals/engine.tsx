"use client"

import * as React from "react"

import { tabBarClass, tabClass } from "../lib/tabs"
import { DeploymentOptions } from "./diagrams/deployment-options"
import { DiagramFrame } from "./diagrams/frame"
import { HnswLayers, type HnswMode } from "./diagrams/hnsw-layers"
import { ManagedScaling } from "./diagrams/managed-scaling"

// The Qdrant Vector Search Engine page's visuals (2026-11-26): diagrams in the Space signatures' style instead of the
// site's illustrations, each checked against the current documentation. "Built for Performance" reuses the home
// page's BenchmarkDiagram.

// The hero: a query searched through the HNSW index's layers, from the sparse top layer down to its nearest
// neighbors (docs: concepts/indexing, "Vector Index"). Taller on phones, so the three layers stay readable.
export function EngineHero() {
  return (
    <DiagramFrame width={1200} aspect="4 / 1" className="max-sm:aspect-[3/2]!">
      <HnswLayers />
    </DiagramFrame>
  )
}

// The same HNSW walk at a feature row's size, for the vector search page's engine section (PMM, 2026-12-10).
export function HnswDiagram() {
  return (
    <DiagramFrame aspect="552 / 420">
      <HnswLayers />
    </DiagramFrame>
  )
}

// The search features' stage (proposal, PMM 2026-12-10, Neil: HNSW at the core, the features built on it): the same
// HNSW walk, showing what the selected feature does on it (diagrams/hnsw-layers.tsx, HnswMode), with the feature's request
// one click away. Wide enough for the walk's readouts from lg; taller on phones so the layers stay readable.
// `faces` (Meina, Dec 10): the feature's own views after the walk, such as "In Action" and "Code", each in the walk's
// box so switching never changes the section's height. The bar shows even with one view, for the same reason.
export function HnswStage({ mode, faces = [] }: { mode: HnswMode; faces?: { label: string; node: React.ReactNode }[] }) {
  const [face, setFace] = React.useState(0)
  const views = [{ label: "On the Index", node: null }, ...faces]
  return (
    <div className="flex w-[760px] max-w-full flex-col">
      <div role="tablist" className={tabBarClass + " justify-end"}>
        {views.map((f, i) => (
          <button key={f.label} type="button" role="tab" aria-selected={face === i} onClick={() => setFace(i)} className={tabClass(face === i, "px-2 py-1 text-xs")}>
            {f.label}
          </button>
        ))}
      </div>
      {face === 0 ? (
        <DiagramFrame width={760} aspect="2 / 1" className="max-sm:aspect-[4/3]!">
          <HnswLayers mode={mode} />
        </DiagramFrame>
      ) : (
        <div className="flex aspect-[2/1] justify-center overflow-auto max-sm:aspect-auto">{views[face]?.node}</div>
      )}
    </div>
  )
}

// Fully Managed: Qdrant Cloud adds a node to a cluster and rebalances its shards (docs: cloud, Managed Cloud).
export function FullyManagedDiagram() {
  return (
    <DiagramFrame aspect="552 / 400">
      <ManagedScaling />
    </DiagramFrame>
  )
}

// Run Anywhere: where the control plane and the data plane run in Managed, Hybrid and Private Cloud (docs: cloud,
// hybrid-cloud, private-cloud). HTML, so its height follows its content.
export function RunAnywhereDiagram() {
  return (
    <DiagramFrame aspect="auto">
      <DeploymentOptions />
    </DiagramFrame>
  )
}
