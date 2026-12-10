import { lpStart, type LpPageContent } from "../content/lp"
import { footer, navActions } from "../content/site"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Steps } from "../sections/steps"

// One template for every paid landing page (/lp/<ad group>/), built from the section library (Dec 10 meeting: PMM
// reskins the ad landing pages in the new kit). The paid header is the navbar with no menus: logo, Log in, Start Free.
// Copy comes from content/lp.ts, word for word; one ask per page (Start Free).
export function LpPage({ page }: { page: LpPageContent }) {
  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar login={navActions.login} start={lpStart} />
      <Hero layout="centered" kicker={page.hero.kicker} title={page.hero.title} description={page.hero.description} primary={lpStart} />
      {page.sections.map((s) => {
        if (s.kind === "steps")
          return <Steps key={s.title} layout="row" header={{ kicker: s.kicker, title: s.title }} steps={s.steps} />
        if (s.kind === "results")
          return (
            <FeatureGrid
              key={s.title}
              header={{ kicker: s.kicker, title: s.title }}
              items={s.items}
              columns={s.items.length >= 3 ? 3 : 2}
              appearance="cards"
              marker="none"
            />
          )
        // A case study callout closes its section as a wide card under the others.
        const items = [
          ...s.items,
          ...(s.callout ? [{ title: s.callout.company, text: s.callout.text, link: s.callout.link, wide: true }] : []),
        ]
        return (
          <FeatureGrid
            key={s.id}
            header={{ kicker: s.kicker, title: s.title, description: s.description }}
            items={items}
            columns={s.items.length === 4 ? 4 : s.items.length === 3 ? 3 : 2}
            appearance="cards"
            marker={items.some((i) => "icon" in i && i.icon) ? "icon" : "none"}
          />
        )
      })}
      <Faq layout="split" header={{ title: page.faq.title }} items={page.faq.items} />
      <Cta layout="centered" title={page.cta.title} description={page.cta.description} primary={lpStart} />
      <Footer variant="minimal" {...footer} />
    </main>
  )
}
