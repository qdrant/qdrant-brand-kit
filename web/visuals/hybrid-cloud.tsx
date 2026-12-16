"use client"

import { ProductApp, ProductPart } from "@qdrant/product/app"
import { ClusterPickCard } from "@qdrant/product/console/clusters"

import { BrowserWindow } from "./browser-window"
import { ProductCard } from "./product-frame"
import { DiagramFrame } from "./diagrams/frame"
import { HybridResponsibility } from "./diagrams/hybrid-responsibility"

// The Qdrant Hybrid Cloud page's visuals (/hybrid-cloud/, 2026-11-26): its Console screenshots as the Console from
// the product library (@qdrant/product), interactive, as the site shows them (2026-11-27, interactive since
// 2026-11-30), and its illustration redrawn as a diagram, checked against the current documentation.

// The hero, shown bare: a Hybrid Cloud environment in the Console, its Kubernetes cluster's status and the clusters
// in it, in a browser window as the site's screenshot shows it (hybrid-cloud-hero.png; design lead, 2026-11-27).
export function HybridHero() {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: a Hybrid Cloud environment, its Kubernetes cluster's status and the clusters running in it"
      width={1200}
      height={800}
      maxWidth={1000}
    >
      <ProductApp start={{ screen: "hybrid" }} />
    </BrowserWindow>
  )
}

// Provision, scale, and monitor from one console: the Console's cluster list with one row picked up, as the site's
// card shows it (hybrid-cloud-card-visual.png). It sits on the page, not in a card (design lead, 2026-12-15), so it
// drops ProductCard's own inset: its edges are the content's, and on phones it scales to the column instead of
// running past it.
export function HybridConsoleCard() {
  return (
    <ProductCard
      label="Qdrant Cloud Console: the cluster list, with clusters in Hybrid Cloud environments and on Azure, one picked up from the list"
      width={576}
      minScale={0.5}
      className="px-0 py-0 max-sm:px-0"
    >
      <ProductPart>
        <ClusterPickCard className="shadow-none" />
      </ProductPart>
    </ProductCard>
  )
}

// Hybrid Cloud Puts Kubernetes Operations in Your Hands: what Qdrant operates and what you run, in layers, with the
// outbound-only connections on 443 (instead of hybrid-cloud-agentic.png). Checked against /documentation/hybrid-cloud/.
export function HybridAgenticDiagram() {
  return (
    // Square from lg to xl: beside the text its column is under 460px, the scene's narrow layout, and at 552:400 its
    // rows piled on each other at 1024px (responsiveness check). From xl it has its full width.
    <DiagramFrame aspect="552 / 400" className="max-[479px]:aspect-[2/3]! min-[480px]:max-[599px]:aspect-square! lg:max-xl:aspect-square!">
      <HybridResponsibility />
    </DiagramFrame>
  )
}
