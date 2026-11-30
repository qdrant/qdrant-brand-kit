"use client"

import { ConsoleClusterSettings } from "./console-cluster-settings"
import { ConsoleMetrics } from "./console-metrics"
import { CloudOperations } from "./diagrams/cloud-operations"
import { DiagramFrame } from "./diagrams/frame"

// The Qdrant Managed Cloud page's visuals (/cloud/, 2026-11-26): its PNG screenshots rebuilt as Console screens
// with the design system's components, in a browser window as the site shows them (2026-11-27), and its
// illustration redrawn as a diagram, checked against the current documentation.

// The hero, shown bare: the Console creating a dedicated cluster, its settings and summary, in a browser window as
// the site's screenshot shows it (qdrant-cloud.png; design lead, 2026-11-27).
export function CloudHero() {
  return <ConsoleClusterSettings />
}

// Cluster Visibility (Console): a cluster's Metrics tab, as the site's screenshot shows it (metrics.png).
export function CloudConsoleTab() {
  return <ConsoleMetrics />
}

// Offload Operations to Qdrant Cloud: a cluster upgraded, scaled, rebalanced, backed up and monitored with no
// operator action (instead of infrastructure.png). Checked against /documentation/cloud/ and its cluster-monitoring page.
export function InfrastructureDiagram() {
  return (
    <DiagramFrame aspect="552 / 400" className="max-sm:aspect-[3/4]!">
      <CloudOperations />
    </DiagramFrame>
  )
}
