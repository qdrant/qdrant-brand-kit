"use client"

import { DataSovereignty } from "./diagrams/data-sovereignty"
import { DiagramFrame } from "./diagrams/frame"
import { OnPremise } from "./diagrams/on-premise"

// The Qdrant Private Cloud page's visuals (2026-11-26): diagrams in the Space signatures' style, checked against the
// current documentation.

// The hero: your applications querying a Qdrant cluster in your own Kubernetes, all inside your infrastructure, with
// no connection to Qdrant Cloud (docs: private-cloud). Taller on phones (4:3), so the cluster stays readable under the Qdrant Cloud row on top (product marketing lead, 2026-12-14).
export function PrivateCloudHero() {
  return (
    // At least 296px tall from sm, its height at 1280px: at 4:1 it was 232px at 1024 and 168px at 768, and the
    // applications' label ran over the perimeter's, the nodes past Kubernetes (responsiveness check).
    <DiagramFrame width={1200} aspect="4 / 1" className="max-sm:aspect-[4/3]! sm:min-h-[296px]">
      <OnPremise />
    </DiagramFrame>
  )
}

// Data privacy and sovereignty: your data inside the cluster, inside Kubernetes, inside your infrastructure, and
// nothing leaves (docs: private-cloud).
export function DataPrivacyDiagram() {
  return (
    <DiagramFrame aspect="552 / 400">
      <DataSovereignty />
    </DiagramFrame>
  )
}
