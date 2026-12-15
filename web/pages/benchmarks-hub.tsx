import {
  benchmarkLog,
  benchmarksAnchors,
  benchmarksFaq,
  benchmarksHeader,
  closingCta,
  conceptNote,
  costPanels,
  datasets,
  featured,
  freshnessPanels,
  logGroups,
} from "../content/benchmarks-hub"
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
import { BarPanels, FilterChart, TrafficChart } from "../visuals/benchmarks-hub"

// The benchmarks hub concept (local worktree only), rebuilt 2026-12-07 to the "Benchmarks Page Proposal" doc and
// reworked 2026-12-08 after the product marketing lead's call with the Head of Growth: one featured benchmark above the fold (its setup, then each
// headline result as a tab that switches the chart), the log by date right under it (each entry opens the same
// summary), datasets and tooling as a plain list, the method in the FAQ. No Serverless benchmark for now.
// Copy in content/benchmarks-hub.ts, charts in visuals/benchmarks-hub.tsx, the report in pages/benchmark-report.tsx.
export function BenchmarksHubPage() {
  const visuals = [
    <TrafficChart key="traffic" />,
    <FilterChart key="filter" />,
    <BarPanels key="cost" panels={costPanels} label="Bar chart of monthly cost per 1,000 QPS. Under 150 ms p99: Qdrant €276, OpenSearch €460. Under 50 ms p99: Qdrant €460, OpenSearch can't reach it." />,
    <BarPanels key="fresh" panels={freshnessPanels} label="Bar chart at 200 updates/s. Time until a new price is searchable, p99: Qdrant 0.4 s, OpenSearch 2.4 s. Search p99 during updates: Qdrant 107 ms, OpenSearch 608 ms." />,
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
