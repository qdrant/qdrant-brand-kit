import {
  filteredSearchChart,
  filteredSearchHeader,
  filteredSearchProse,
} from "../content/filtered-search-benchmark"
import { footer, menus, navActions } from "../content/site"
import { BenchmarkChart } from "../sections/benchmark-chart"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"

// The Filtered Search Benchmark page of qdrant.tech (/benchmarks/filtered-search-benchmark/, read 2026-12-02 and
// 2026-12-05), built from the section library: the page header (the site's heading is empty, so the title is the
// benchmarks page's name for it, under Benchmarks, with the date), then the benchmark chart on the page's raw data, its
// Plot values switching between regular and filter search, and the page's reading of the results under it. Like the
// site, it plots each engine's RPS against its precision in one scatter (design lead, 2026-12-09); the chart's data is
// shaped in content/filtered-search-benchmark.ts.
export function FilteredSearchBenchmarkPage() {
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
      <BenchmarkChart layout="scatter" {...filteredSearchChart} notes={filteredSearchProse} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
