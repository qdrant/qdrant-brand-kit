import {
  roadmapCta,
  roadmapEmpty,
  roadmapHeader,
  roadmapStages,
  roadmapProducts,
} from "../content/roadmap"
import { footer, menus, navActions } from "../content/site"
import { Cta } from "../sections/cta"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"
import { Roadmap } from "../sections/roadmap"

// The Roadmap of qdrant.tech (/roadmap/, read 2026-12-02), built from the section library (design lead, 2026-12-02):
// the page header, the roadmap's stages with their product filter, and the band that asks for feature requests. Its
// copy is in content/roadmap.ts, word for word.
export function RoadmapPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader {...roadmapHeader} />
      <Roadmap
        products={roadmapProducts}
        stages={roadmapStages}
        emptyText={roadmapEmpty}
      />
      <Cta layout="panel" {...roadmapCta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
