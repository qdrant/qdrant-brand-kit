import { conceptNote, report as opensearchReport } from "../content/benchmarks-hub"
import type { ProseBlock } from "../content/listings"
import { singleNodeReport } from "../content/single-node-benchmark"
import { footer, menus, navActions } from "../content/site"
import { AnnouncementBar } from "../sections/announcement-bar"
import { Article } from "../sections/article"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { FilterChart, FrontierChart, TrafficChart } from "../visuals/benchmarks-hub"

// The featured benchmark's report (proposal, PMM 2026-12-08): what the Head of Growth asked to see, a benchmark that reads like a
// paper rather than a landing page or a blog post. Dense text, numbered sections, tables with captions, the same
// charts as the hub. Copy in content/benchmarks-hub.ts (`report`).
// The ANN benchmarks report uses the same page (proposal, PMM 2026-12-15).
const charts: Record<string, React.ReactNode> = {
  "filter-chart": <FilterChart />,
  "traffic-chart": <TrafficChart />,
  "frontier-chart": <FrontierChart />,
}

const reports = { opensearch: opensearchReport, "single-node": singleNodeReport }
export type ReportId = keyof typeof reports

export function BenchmarkReportPage({ id = "single-node" }: { id?: ReportId }) {
  const report = reports[id]
  const blocks = report.blocks.map((b): ProseBlock => (b.type === "figure" && b.id && charts[b.id] ? { ...b, visual: charts[b.id] } : b))
  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <AnnouncementBar {...conceptNote} />
      <Navbar menus={menus} {...navActions} />
      <Article
        title={report.title}
        authors={report.authors}
        date={report.date}
        heroImage={false}
        toc={report.toc}
        tocTitle="Contents"
        blocks={blocks}
        density="paper"
        back={report.back}
      />
      <Footer variant="full" {...footer} />
    </main>
  )
}
