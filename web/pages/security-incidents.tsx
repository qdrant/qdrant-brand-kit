import { securityAdvisories, securityIncidentsHeader } from "../content/security-incidents"
import { footer, menus, navActions } from "../content/site"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"
import { ResourceCards } from "../sections/resource-cards"
import { Page } from "../lib/page"

// The Security Incidents page of qdrant.tech (/security/incidents/, read 2026-12-15), built from the section library
// (design lead, 2026-12-15: "I don't see the Benchmarks or Security Incidents page yet"): the page header, split, its
// intro and links in 16px to the right of the title (design lead, 2026-12-15), then every advisory as a row of the resource list, its status in the tag and its dates as the
// facts, the whole row linking to the advisory, under a smaller title 24px above it (compact, design lead, 2026-12-15). A page people come to for a task, so no pattern and no closing call
// to action, as the Bug Bounty page. Its copy is in content/security-incidents.ts.
export function SecurityIncidentsPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      <PageHeader layout="split" {...securityIncidentsHeader} />
      <ResourceCards layout="list" compact header={{ title: securityAdvisories.title }} items={securityAdvisories.items} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
