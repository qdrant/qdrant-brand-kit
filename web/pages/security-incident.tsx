import { securityIncidentDec2026 } from "../content/security-incidents"
import { footer, menus, navActions } from "../content/site"
import { Article } from "../sections/article"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { Page } from "../lib/page"

// A security advisory's own page, qdrant.tech/security/incidents/qdrant-cloud-december-2026/ (read 2026-12-15; design
// lead, 2026-12-15): an article with no hero image, the way back to all advisories above its status chip and title,
// Detected and Last updated under it, then the update history as a callout and the advisory in 18px, its contents on
// the right from lg. A page people come to for a task, as Security Incidents: no pattern and no closing call to action.
// Its copy is in content/security-incidents.ts.
export function SecurityIncidentPage() {
  const advisory = securityIncidentDec2026
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      <Article
        heroImage={false}
        back={advisory.back}
        status={advisory.status}
        title={advisory.title}
        facts={advisory.facts}
        blocks={advisory.blocks}
      />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
