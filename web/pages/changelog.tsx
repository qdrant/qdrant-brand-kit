import {
  changelogCta,
  changelogEmpty,
  changelogEntries,
  changelogHeader,
  updateProducts,
} from "../content/changelog"
import { footer, menus, navActions } from "../content/site"
import { Changelog } from "../sections/changelog"
import { Cta } from "../sections/cta"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"

// The Changelog of qdrant.tech (/changelog/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the page header, every entry in the changelog's feed with its product and year filters, and the band
// that points to the roadmap. Its copy is in content/changelog.ts, word for word.
export function ChangelogPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader {...changelogHeader} />
      <Changelog
        layout="feed"
        entries={changelogEntries}
        products={updateProducts}
        emptyText={changelogEmpty}
      />
      <Cta layout="panel" {...changelogCta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
