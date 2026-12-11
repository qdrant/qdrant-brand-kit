import { demoGetStarted, demoHeader, demoItems, demos } from "../content/demo"
import { footer, menus, navActions } from "../content/site"
import { Cta } from "../sections/cta"
import { FilterableIndex } from "../sections/filterable-index"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"

// The Demo page of qdrant.tech (/demo/, read 2026-12-02 and 2026-12-05), built from the section library: the title and
// line, the six demos in the filterable index with the site's one filter (the category), its search and its grid or
// list, each demo's card with its screenshot from qdrant.tech (design lead, 2026-12-02), and "Get started for free".
// Its copy is in content/demo.ts, word for word.
export function DemoPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader layout="simple" title={demoHeader.title} description={demoHeader.description} />
      <FilterableIndex
        filterTitle={demos.filterTitle}
        groups={[{ id: "category", label: demos.categoryLabel, options: demos.categories }]}
        searchPlaceholder={demos.searchPlaceholder}
        clearLabel={demos.clearLabel}
        countLabel={["demo", "demos"]}
        items={demoItems}
      />
      <Cta layout="centered" {...demoGetStarted} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
