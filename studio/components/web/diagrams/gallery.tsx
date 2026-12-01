"use client"

import type * as React from "react"

import { postFigures } from "@qdrant/web/visuals/blog"
import { InfrastructureDiagram } from "@qdrant/web/visuals/cloud"
import {
  EdgeAnalyzeCard,
  EdgeBackupCard,
  EdgeFacetDiagram,
  EdgeIndexCard,
  EdgeSyncCard,
  MissionControlCover,
  SentinelCover,
  SmartGlassesCover,
  VisualSearchCover,
} from "@qdrant/web/visuals/edge"
import {
  EngineHero,
  FullyManagedDiagram,
  RunAnywhereDiagram,
} from "@qdrant/web/visuals/engine"
import {
  AgentMemoryDiagram,
  AnomalyDiagram,
  BenchmarkDiagram,
  FilteringDiagram,
  HeroPlanet,
  HybridDiagram,
  IndexingDiagram,
  InferenceDiagram,
  MultivectorDiagram,
  QuantizationDiagram,
  RagDiagram,
  RecommendDiagram,
  RerankDiagram,
  SemanticSearchDiagram,
  StorageDiagram,
} from "@qdrant/web/visuals/home"
import { HybridAgenticDiagram } from "@qdrant/web/visuals/hybrid-cloud"
import {
  DataPrivacyDiagram,
  PrivateCloudHero,
} from "@qdrant/web/visuals/private-cloud"
import { ServerlessHero } from "@qdrant/web/visuals/serverless"
import { ZoneGlobe } from "@qdrant/web/visuals/zone-globe"

// Every diagram on the website today (2026-11-30), by the page that shows it, as the page shows it: the audit's
// starting point for the diagram system. Covers and cards fill their box, so they get the box their section gives.

type Entry = {
  name: string
  file: string
  render: () => React.ReactNode
  box?: string
}

const cover = "aspect-video w-[552px] max-w-full"
const card = "w-[280px]"

export const diagramGallery: { page: string; entries: Entry[] }[] = [
  {
    page: "Home",
    entries: [
      {
        name: "Vector planet (hero)",
        file: "vector-planet.tsx",
        render: () => <HeroPlanet />,
        box: "w-[592px] max-w-full",
      },
      {
        name: "Filtered search",
        file: "filtered-route.tsx",
        render: () => <FilteringDiagram />,
      },
      {
        name: "Hybrid search",
        file: "hybrid.tsx",
        render: () => <HybridDiagram />,
      },
      {
        name: "Multivector",
        file: "late-interaction.tsx",
        render: () => <MultivectorDiagram />,
      },
      {
        name: "Quantization",
        file: "quantization.tsx",
        render: () => <QuantizationDiagram />,
      },
      {
        name: "Semantic search",
        file: "projector.tsx",
        render: () => <SemanticSearchDiagram />,
      },
      {
        name: "Reranking",
        file: "rerank.tsx",
        render: () => <RerankDiagram />,
      },
      {
        name: "Benchmark",
        file: "benchmark.tsx",
        render: () => <BenchmarkDiagram />,
      },
      {
        name: "Indexing",
        file: "indexing.tsx",
        render: () => <IndexingDiagram />,
      },
      {
        name: "Storage",
        file: "storage.tsx",
        render: () => <StorageDiagram />,
      },
      {
        name: "Inference",
        file: "inference.tsx",
        render: () => <InferenceDiagram />,
      },
      { name: "RAG", file: "rag.tsx", render: () => <RagDiagram /> },
      {
        name: "Agent memory",
        file: "agent-memory.tsx",
        render: () => <AgentMemoryDiagram />,
      },
      {
        name: "Recommendations",
        file: "recommend.tsx",
        render: () => <RecommendDiagram />,
      },
      {
        name: "Anomaly detection",
        file: "anomaly.tsx",
        render: () => <AnomalyDiagram />,
      },
    ],
  },
  {
    page: "Vector Search Engine",
    entries: [
      {
        name: "HNSW layers (hero)",
        file: "hnsw-layers.tsx",
        render: () => <EngineHero />,
      },
      {
        name: "Fully managed",
        file: "managed-scaling.tsx",
        render: () => <FullyManagedDiagram />,
      },
      {
        name: "Run anywhere",
        file: "deployment-options.tsx",
        render: () => <RunAnywhereDiagram />,
      },
    ],
  },
  {
    page: "Managed Cloud",
    entries: [
      {
        name: "Infrastructure",
        file: "cloud-operations.tsx",
        render: () => <InfrastructureDiagram />,
      },
    ],
  },
  {
    page: "Hybrid Cloud",
    entries: [
      {
        name: "Who runs what",
        file: "hybrid-responsibility.tsx",
        render: () => <HybridAgenticDiagram />,
      },
    ],
  },
  {
    page: "Private Cloud",
    entries: [
      {
        name: "On premise (hero)",
        file: "on-premise.tsx",
        render: () => <PrivateCloudHero />,
      },
      {
        name: "Data sovereignty",
        file: "data-sovereignty.tsx",
        render: () => <DataPrivacyDiagram />,
      },
    ],
  },
  {
    page: "Edge",
    entries: [
      {
        name: "Mission control",
        file: "edge-mission-control.tsx",
        render: () => <MissionControlCover />,
        box: cover,
      },
      {
        name: "Smart glasses",
        file: "edge-smart-glasses.tsx",
        render: () => <SmartGlassesCover />,
        box: cover,
      },
      {
        name: "Sentinel",
        file: "edge-sentinel.tsx",
        render: () => <SentinelCover />,
        box: cover,
      },
      {
        name: "Visual search",
        file: "edge-visual-search.tsx",
        render: () => <VisualSearchCover />,
        box: cover,
      },
      {
        name: "Facets",
        file: "edge-facet.tsx",
        render: () => <EdgeFacetDiagram />,
      },
      {
        name: "Index card",
        file: "edge-index-card.tsx",
        render: () => <EdgeIndexCard />,
        box: card,
      },
      {
        name: "Backup card",
        file: "edge-backup-card.tsx",
        render: () => <EdgeBackupCard />,
        box: card,
      },
      {
        name: "Analyze card",
        file: "edge-analyze-card.tsx",
        render: () => <EdgeAnalyzeCard />,
        box: card,
      },
      {
        name: "Sync card",
        file: "edge-sync-card.tsx",
        render: () => <EdgeSyncCard />,
        box: card,
      },
    ],
  },
  {
    page: "Serverless",
    entries: [
      {
        name: "Tenants (hero)",
        file: "serverless-tenants.tsx",
        render: () => <ServerlessHero />,
      },
    ],
  },
  {
    page: "Resilience",
    entries: [
      {
        name: "Zone globe",
        file: "zone-globe.tsx",
        render: () => <ZoneGlobe />,
        box: "w-[460px] max-w-full",
      },
    ],
  },
  {
    page: "Blog post",
    entries: Object.entries(postFigures).map(([id, node]) => ({
      name: id.replace(/-/g, " "),
      file: `${id}.tsx`,
      render: () => node,
      box: "w-[720px] max-w-full",
    })),
  },
]

// The gallery: every diagram in its page's frame, on the website's card surface, in one theme.
export function DiagramGallery({ theme }: { theme?: "dark" | "light" }) {
  const count = diagramGallery.reduce((n, g) => n + g.entries.length, 0)
  return (
    <section className="flex flex-col gap-12">
      <div className="flex max-w-3xl flex-col gap-1">
        <h2 className="text-xl font-semibold">Every diagram</h2>
        <p className="text-sm text-muted-foreground">
          The {count} diagrams on the website today, by page, as the page shows
          them, in the studio&apos;s theme (the moon and sun switch it). They
          don&apos;t use the kit yet.
        </p>
      </div>
      {diagramGallery.map((group) => (
        <section key={group.page} className="flex flex-col gap-4">
          <h3 className="font-mono text-xs text-muted-foreground uppercase">
            {group.page} · {group.entries.length}
          </h3>
          <ul className="flex flex-wrap items-start gap-6">
            {group.entries.map((e) => (
              <li
                key={e.file + e.name}
                className="flex max-w-full flex-col gap-2"
              >
                <div
                  data-web
                  data-context="marketing"
                  data-theme={theme}
                  className="max-w-full overflow-hidden rounded-lg border bg-card text-foreground"
                >
                  <div className={e.box ? `relative ${e.box}` : undefined}>
                    {e.render()}
                  </div>
                </div>
                <p className="text-sm">
                  {e.name}{" "}
                  <span className="font-mono text-xs text-muted-foreground">
                    {e.file}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
