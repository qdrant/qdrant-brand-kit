import { contact } from "../content/conversion"
import { customers } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { Contact } from "../sections/contact"
import { Footer } from "../sections/footer"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"

// The Contact Us page of qdrant.tech (/contact-us/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the intro and the two ways to reach the team beside the form (the site's page has no H1; its title is
// the H1 here), then the customers' logos drifting by, as on the site (the home page's list). Its copy is in
// content/conversion.ts.
export function ContactPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Contact {...contact} />
      <LogoCloud layout="marquee" logos={customers.home} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
