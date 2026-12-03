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

// The Partners page of qdrant.tech (/partners/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the partner directory and the partner
// form. Its copy is in content/partners.ts.
export function PartnersPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Hero layout="centered" pattern={["space"]} {...partnersHero} />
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
    </main>
  )
}
