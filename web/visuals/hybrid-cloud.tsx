"use client"

import { ConsoleHybridClusters } from "./console-hybrid-clusters"
import { ConsoleHybridEnvironment } from "./console-hybrid-environment"
import { DiagramFrame } from "./diagrams/frame"
import { HybridResponsibility } from "./diagrams/hybrid-responsibility"

// The Qdrant Hybrid Cloud page's visuals (/hybrid-cloud/, 2026-11-26): its Console screenshots rebuilt with the
// design system's components as the site shows them (2026-11-27), and its illustration redrawn as a diagram, checked
// against the current documentation.

// The hero, shown bare: a Hybrid Cloud environment in the Console, its Kubernetes cluster's status and the clusters
// in it, in a browser window as the site's screenshot shows it (hybrid-cloud-hero.png; design lead, 2026-11-27).
export function HybridHero() {
  return <ConsoleHybridEnvironment />
}

// Provision, scale, and monitor from one console: the Console's cluster list with one row picked up, as the site's
// card shows it (hybrid-cloud-card-visual.png).
export function HybridConsoleCard() {
  return <ConsoleHybridClusters />
}

// Hybrid Cloud Puts Kubernetes Operations in Your Hands: what Qdrant operates and what you run, in layers, with the
// outbound-only connections on 443 (instead of hybrid-cloud-agentic.png). Checked against /documentation/hybrid-cloud/.
export function HybridAgenticDiagram() {
  return (
    <DiagramFrame aspect="552 / 400" className="max-sm:aspect-[2/3]!">
      <HybridResponsibility />
    </DiagramFrame>
  )
}
