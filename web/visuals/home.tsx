"use client"

import { ProductApp } from "@qdrant/product/app"

import { ASSETS } from "../lib/assets"
import { MonoImage } from "../lib/mono-image"
import { AgentMemory } from "./diagrams/agent-memory"
import { Anomaly } from "./diagrams/anomaly"
import { Benchmark } from "./diagrams/benchmark"
import { DiagramFrame } from "./diagrams/frame"
import { FilteredRoute } from "./diagrams/filtered-route"
import { Hybrid } from "./diagrams/hybrid"
import { Indexing } from "./diagrams/indexing"
import { Inference } from "./diagrams/inference"
import { LateInteraction } from "./diagrams/late-interaction"
import { Projector } from "./diagrams/projector"
import { Quantization } from "./diagrams/quantization"
import { Rag } from "./diagrams/rag"
import { Recommend } from "./diagrams/recommend"
import { Rerank } from "./diagrams/rerank"
import { Storage } from "./diagrams/storage"
import { BrowserWindow } from "./browser-window"
import { VectorPlanet } from "./vector-planet"

// The home page's visuals (design lead, 2026-11-26): diagrams drawn in the Space signatures' style instead of the
// site's PNG and JPG illustrations, each checked against the current documentation, and code from the docs.
// Each graphic also has a version built with the diagram kit (diagrams/styled/), shown instead when a page sets a
// diagram style: the studio's Diagrams (Kit, Articles) opens the home in one style (2026-12-01, exploring). The website sets
// none, so it shows these.

// The hero: a planet of vectors in its ring, a query connected to its nearest points (instead of the site's astronaut
// photo), on the right of the split hero (design lead, 2026-11-30).
export function HeroPlanet() {
  return <VectorPlanet />
}

// Native hybrid search: a sparse and a dense result list fused by reciprocal rank fusion.
export function HybridDiagram() {
  return (
    <DiagramFrame aspect="552 / 320" className="max-sm:aspect-square!">
      <Hybrid />
    </DiagramFrame>
  )
}

// Built-in multivector: late interaction (MaxSim) between query and document token vectors.
// `aspect`: a page can set a shorter frame; the drawing lays itself out in it.
export function MultivectorDiagram({ aspect = "552 / 400" }: { aspect?: string } = {}) {
  return (
    <DiagramFrame aspect={aspect} className="max-sm:aspect-square!">
      <LateInteraction />
    </DiagramFrame>
  )
}

// Efficient, one-stage filtering: a search through the graph that checks the filter as it goes, over the extra edges
// built from the payload index.
// `aspect`: a page can set a shorter frame; the drawing lays itself out in it.
export function FilteringDiagram({ aspect = "552 / 420" }: { aspect?: string } = {}) {
  return (
    <DiagramFrame aspect={aspect}>
      <FilteredRoute />
    </DiagramFrame>
  )
}

// Quantization: one vector compressed step by step, with each step's size.
export function QuantizationDiagram() {
  return (
    <DiagramFrame aspect="1 / 1">
      <Quantization />
    </DiagramFrame>
  )
}

// Semantic search: a cloud of embeddings, a query and its nearest neighbors.
export function SemanticSearchDiagram() {
  return (
    <DiagramFrame width={720} aspect="16 / 9">
      <Projector />
    </DiagramFrame>
  )
}

// Full-spectrum reranking: many candidates from a prefetch, a rerank stage (ColBERT, a formula or MMR), the top results.
// `aspect`: a page can set a shorter frame; the drawing lays itself out in it.
export function RerankDiagram({ aspect = "552 / 400" }: { aspect?: string } = {}) {
  return (
    <DiagramFrame aspect={aspect}>
      <Rerank />
    </DiagramFrame>
  )
}

// Performance by Design, the four tabs: the single-node benchmark (June 2024), real-time indexing, storage tiers.
export function BenchmarkDiagram() {
  return (
    <DiagramFrame aspect="1 / 1">
      <Benchmark />
    </DiagramFrame>
  )
}

export function IndexingDiagram() {
  return (
    <DiagramFrame aspect="1 / 1">
      <Indexing />
    </DiagramFrame>
  )
}

export function StorageDiagram() {
  return (
    <DiagramFrame aspect="1 / 1">
      <Storage />
    </DiagramFrame>
  )
}

// Native Cloud Inference: text or an image in, embeddings made in the cluster, then the search.
export function InferenceDiagram() {
  return (
    <DiagramFrame width={720} aspect="16 / 10">
      <Inference />
    </DiagramFrame>
  )
}

// The use cases, one per tab: RAG, agent memory, recommendations and anomaly detection (semantic search is above).
export function RagDiagram() {
  return (
    <DiagramFrame width={720} aspect="16 / 9">
      <Rag />
    </DiagramFrame>
  )
}

export function AgentMemoryDiagram() {
  return (
    <DiagramFrame width={720} aspect="16 / 9">
      <AgentMemory />
    </DiagramFrame>
  )
}

export function RecommendDiagram() {
  return (
    <DiagramFrame width={720} aspect="16 / 9">
      <Recommend />
    </DiagramFrame>
  )
}

export function AnomalyDiagram() {
  return (
    <DiagramFrame width={720} aspect="16 / 9">
      <Anomaly />
    </DiagramFrame>
  )
}

// Enterprise-ready tooling's compliance badges, from web/assets/badges (design lead, 2026-11-26).
export function ComplianceBadges() {
  return (
    <div className="flex items-center gap-8">
      <MonoImage
        src={`${ASSETS}/badges/soc-2.svg`}
        label="SOC 2"
        className="size-20"
      />
      <MonoImage
        src={`${ASSETS}/badges/gdpr.svg`}
        label="GDPR"
        className="size-20"
      />
    </div>
  )
}

// Engineered for Builders, "Built-In Web UI & Visualizations": the Qdrant Web UI from the product library, a
// collection drawn as a graph of its points and point 225 open in the Data Panel, interactive in a browser window as
// the site's screenshot shows it (web-ui.png; design lead, 2026-11-27, interactive since 2026-11-30).
export function WebUi({ className, maxWidth }: { className?: string; maxWidth?: number }) {
  return (
    <BrowserWindow
      label="Qdrant Web UI: the midjourney_images collection drawn as a graph of its points, with point 225 open: its image, its payload and its vector"
      width={1200}
      height={780}
      maxWidth={maxWidth}
      minScale={0.42}
      className={className}
    >
      <ProductApp start={{ screen: "collection", collection: "midjourney_images", point: 225 }} />
    </BrowserWindow>
  )
}
