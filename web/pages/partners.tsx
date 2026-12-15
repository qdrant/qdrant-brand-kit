import {
  partnersApply,
  partnersDirectory,
  partnersHero,
} from "../content/partners"
import { footer, menus, navActions } from "../content/site"
import { Contact } from "../sections/contact"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { PartnerDirectory } from "../sections/partner-directory"
import { Page } from "../lib/page"

// The Partners page of qdrant.tech (/partners/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the partner directory and the partner
// form. Its copy is in content/partners.ts.
export function PartnersPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* No dust behind the hero: a page people come to for a task (pricing, security, forms, directories) stays plain (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" {...partnersHero} />
      <PartnerDirectory
        id="partner-directory"
        header={{
          title: partnersDirectory.title,
          description: partnersDirectory.description,
        }}
        groups={partnersDirectory.groups}
      />
      <Contact id="become-a-partner" titleAs="h2" {...partnersApply} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
