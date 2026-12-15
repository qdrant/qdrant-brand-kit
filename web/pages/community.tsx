import {
  communityCta,
  communityHero,
  communityNewsletter,
  communityPosts,
  communityPrograms,
} from "../content/community"
import { footer, menus, navActions } from "../content/site"
import { CommunityWall } from "../sections/community-wall"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Newsletter } from "../sections/newsletter"
import { Page } from "../lib/page"

// The Community page of qdrant.tech (/community/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the programs, the newsletter, what the
// community says, with their photos, and the closing call to action. Its copy is in content/community.ts.
export function CommunityPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* The hero's dust shape, its own on the website (design lead, 2026-12-14). Planet: the dust planet at the section's right edge, clear of the centered heading. */}
      <Hero pattern={["dust-planet-side"]} layout="centered" {...communityHero} />
      <FeatureGrid
        header={{ title: communityPrograms.title }}
        items={communityPrograms.items}
        appearance="cards"
        marker="icon"
        tones="mixed"
      />
      <Newsletter {...communityNewsletter} />
      <CommunityWall
        header={{ title: communityPosts.title }}
        quotes={communityPosts.quotes}
      />
      <Cta layout="closing" {...communityCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
