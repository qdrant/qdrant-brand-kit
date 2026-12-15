import { footer, menus, navActions } from "../content/site"
import {
  starsCta,
  starsFigures,
  starsHero,
  starsMembers,
  starsPerks,
  starsProjects,
  starsSteps,
} from "../content/stars"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { ProfileGrid } from "../sections/profile-grid"
import { ResourceCards } from "../sections/resource-cards"
import { Stats } from "../sections/stats"
import { Steps } from "../sections/steps"
import { Page } from "../lib/page"

// The Qdrant Stars page of qdrant.tech (/stars/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero (its portraits come with the hero graphics, a proposal) and its figures, the 23 Stars with
// their photos, the projects they build, the perks (a grid, not the site's carousel), the steps to join and the
// closing call to action. Its copy is in content/stars.ts.
export function StarsPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* No dust behind the hero: the galaxy (Spiral) it had left the set, and every other shape is another page's (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" {...starsHero} />
      <Stats layout="cells" items={starsFigures} />
      <ProfileGrid
        header={{
          title: starsMembers.title,
          description: starsMembers.description,
        }}
        profiles={starsMembers.profiles}
        badge={starsMembers.badge}
        columns={4}
      />
      <ResourceCards
        layout="list"
        header={{
          kicker: starsProjects.kicker,
          title: starsProjects.title,
          description: starsProjects.description,
        }}
        items={starsProjects.items}
      />
      <FeatureGrid
        header={{
          title: starsPerks.title,
          description: starsPerks.description,
          action: starsPerks.action,
        }}
        items={starsPerks.items}
        appearance="cards"
        marker="icon"
        tones="mixed"
      />
      <Steps
        layout="row"
        header={{ kicker: starsSteps.kicker, title: starsSteps.title }}
        steps={starsSteps.steps}
      />
      <Cta layout="closing" {...starsCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
