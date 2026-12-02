"use client"

import { ProductApp } from "@qdrant/product/app"

import { BrowserWindow } from "./browser-window"
import { CloudOperations } from "./diagrams/cloud-operations"
import { DiagramFrame } from "./diagrams/frame"

// The Qdrant Managed Cloud page's visuals (/cloud/, 2026-11-26): its PNG screenshots as the Console from the product
// library (@qdrant/product), interactive in a browser window as the site shows them (2026-11-27, interactive since
// 2026-11-30), and its illustration redrawn as a diagram, checked against the current documentation.

// The hero, shown bare: the Console creating a dedicated cluster, its settings and summary, in a browser window as
// the site's screenshot shows it (qdrant-cloud.png; design lead, 2026-11-27).
export function CloudHero() {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: creating a dedicated cluster, with its settings (high availability, nodes, RAM, vCPU, disk space and disk speed) and its summary"
      width={1200}
      height={700}
      maxWidth={1000}
      // Glass, and the hover line behind it, being tested on the pages (design lead, 2026-12-01).
      chrome="glass"
      glow
    >
      <ProductApp start={{ screen: "create-cluster", focus: "settings" }} />
    </BrowserWindow>
  )
}

// Cluster Visibility (Console): a cluster's Metrics tab, as the site's screenshot shows it (metrics.png).
export function CloudConsoleTab() {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: a cluster's Metrics tab, with its RAM and CPU over a week"
      width={1200}
      height={760}
      // Glass, and the hover line behind it, being tested on the pages (design lead, 2026-12-01).
      chrome="glass"
      glow
    >
      <ProductApp
        start={{
          screen: "cluster",
          cluster: "specific-gecko-rose",
          tab: "metrics",
        }}
      />
    </BrowserWindow>
  )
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
