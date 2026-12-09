import { benchmark, type BenchmarkData, type BenchmarkEngine } from "../content/platform"
import {
  filteredSearchControls,
  filteredSearchDatasets,
  filteredSearchHeader,
  filteredSearchProse,
  filteredSearchResults,
} from "../content/filtered-search-benchmark"
import { footer, menus, navActions } from "../content/site"
import { BenchmarkChart } from "../sections/benchmark-chart"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"

// The raw file's engine names, as the chart's.
const engines: Record<string, BenchmarkEngine> = {
  elastic: "elasticsearch",
  milvus: "milvus",
  qdrant: "qdrant",
  redis: "redis",
  weaviate: "weaviate",
}

// The two runs of each dataset, the page's Plot values: without and with the filters.
const [regular, filtered] = filteredSearchControls.plots
const stops = { "no-filters": regular!.id, filters: filtered!.id }

const metric = (id: "rps" | "latency" | "p95") => benchmark.data.metrics.find((m) => m.id === id)!
const ms = (seconds: number) => Math.round(seconds * 100000) / 100

// The raw data as the chart reads it: per dataset and run, each engine's RPS, precision, and mean and p95 latency in ms.
const data: BenchmarkData = {
  updated: filteredSearchHeader.date,
  engines: benchmark.data.engines,
  metrics: [
    { ...metric("rps"), threads: undefined },
    { id: "precision", label: "Precision", unit: "", lowerIsBetter: false },
    { ...metric("latency"), threads: undefined },
    { ...metric("p95"), threads: undefined },
  ],
  precisions: [regular!.id, filtered!.id],
  datasets: filteredSearchDatasets.map((id) => ({ id })),
  results: {},
}
for (const r of filteredSearchResults) {
  const run = r.dataset.endsWith("-no-filters") ? "no-filters" : "filters"
  const dataset = r.dataset.slice(0, -`-${run}`.length)
  const engine = engines[r.engine]!
  const at = ((data.results[dataset] ??= {})[stops[run]] ??= {})
  ;(at.rps ??= {})[engine] = r.rps
  ;(at.precision ??= {})[engine] = r.precision
  ;(at.latency ??= {})[engine] = ms(r.meanTime)
  ;(at.p95 ??= {})[engine] = ms(r.p95Time)
}

// The Filtered Search Benchmark page of qdrant.tech (/benchmarks/filtered-search-benchmark/, read 2026-12-02 and
// 2026-12-05), built from the section library: the page header (the site's heading is empty, so the title is the
// benchmarks page's name for it, under Benchmarks, with the date), then the benchmark chart on the page's raw data, its
// Plot values switching between regular and filter search, and the page's reading of the results under it. The site
// plots RPS against precision in one scatter chart; here each is a metric of its own, with the mean and p95 latencies.
export function FilteredSearchBenchmarkPage() {
  const { download } = filteredSearchControls
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader
        layout="simple"
        kicker={filteredSearchHeader.breadcrumbs.at(-1)?.label}
        title={filteredSearchHeader.title}
        description={filteredSearchHeader.date}
      />
      <BenchmarkChart
        data={data}
        switchLabels={{ metric: "Metric", precision: filteredSearchControls.plotLabel.replace(/:$/, "") }}
        stopLabels={{ [regular!.id]: regular!.label, [filtered!.id]: filtered!.label }}
        rawData={{ label: download.text.replace(/:$/, ""), href: download.link.href }}
        notes={filteredSearchProse}
      />
      <Footer variant="full" {...footer} />
    </main>
  )
}
