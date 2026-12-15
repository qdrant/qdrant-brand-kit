import {
  benchmarkLog,
  benchmarksAnchors,
  benchmarksFaq,
  benchmarksHeader,
  closingCta,
  conceptNote,
  datasets,
  featured,
  logGroups,
} from "../content/benchmarks-hub"
import { singleNodeIndexing, singleNodeLatency } from "../content/single-node-benchmark"
import { footer, menus, navActions } from "../content/site"
import { AnchorNav } from "../sections/anchor-nav"
import { AnnouncementBar } from "../sections/announcement-bar"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureTabs } from "../sections/feature-tabs"
import { FilterableIndex } from "../sections/filterable-index"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"
import { DatasetBars, FrontierChart } from "../visuals/benchmarks-hub"

// The benchmarks hub concept (local worktree only), rebuilt 2026-12-07 to the "Benchmarks Page Proposal" doc and
// reworked 2026-12-08 after the product marketing lead's call with the Head of Growth: one featured benchmark above the fold (its setup, then each
// headline result as a tab that switches the chart), the log by date right under it (each entry opens the same
// summary), datasets and tooling as a plain list, the method in the FAQ. No Serverless benchmark for now.
// Copy in content/benchmarks-hub.ts, charts in visuals/benchmarks-hub.tsx, the report in pages/benchmark-report.tsx.
export function BenchmarksHubPage() {
  // For launch the featured benchmark is the ANN report (proposal, PMM 2026-12-15). The OpenSearch benchmark comes back
  // when it's cleared: heldFeatured, with TrafficChart, FilterChart, and BarPanels over costPanels and freshnessPanels.
  const visuals = [
    <FrontierChart key="throughput" />,
    <DatasetBars key="latency" data={singleNodeLatency} unit="ms" decimals={2} label="Bar charts, one per dataset, of mean latency in ms with one client at precision 0.95 or higher. Qdrant is lowest on dbpedia-openai-1M (1.64) and gist-960 (5.36), Redis on deep-image-96 (2.57) and glove-100 (5.18)." />,
    <DatasetBars key="indexing" data={singleNodeIndexing} unit="Minutes" decimals={1} flag={{ engine: "Weaviate", note: "Weaviate's time is recorded the same on every dataset, likely an error" }} label="Bar charts, one per dataset, of upload and indexing time in minutes at precision 0.95. On deep-image-96's 10M vectors Qdrant took 11.0 minutes and Elasticsearch 308.4. Milvus was fastest on dbpedia-openai-1M and glove-100." />,
  ]
  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <AnnouncementBar {...conceptNote} />
      <Navbar menus={menus} {...navActions} />
      <PageHeader layout="simple" {...benchmarksHeader} />
      {/* Phones skip the anchor nav so the featured chart shows on landing (proposal, PMM 2026-12-15, a benchmark engineer's review). */}
      <AnchorNav items={benchmarksAnchors} sticky className="max-lg:hidden" />

      <FeatureTabs
        id="featured"
        spacing="compact"
        header={featured.header}
        facts={featured.facts}
        items={featured.results.map((item, i) => ({ ...item, visual: visuals[i] }))}
      />

      <FilterableIndex
        id="log"
        header={benchmarkLog.header}
        filterTitle="Filter"
        groups={logGroups}
        searchPlaceholder="Search benchmarks"
        countLabel={["benchmark", "benchmarks"]}
        emptyText="No benchmarks match these filters"
        items={benchmarkLog.items}
      />

      <FeatureGrid id="datasets" header={datasets.header} items={datasets.items} appearance="listing" />

      <Faq id="faq" header={benchmarksFaq.header} items={benchmarksFaq.items} />
      <Cta layout="centered" {...closingCta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
