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

// The Community page of qdrant.tech (/community/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the programs, the newsletter, what the
// community says, with their photos, and the closing call to action. Its copy is in content/community.ts.
export function CommunityPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Hero layout="centered" pattern={["space"]} {...communityHero} />
      <FeatureGrid
        header={{ title: communityPrograms.title }}
        items={communityPrograms.items}
        appearance="cards"
        marker="icon"
        tones="mixed"
      />
      <Newsletter layout="band" {...communityNewsletter} />
      <CommunityWall
        header={{ title: communityPosts.title }}
        quotes={communityPosts.quotes}
      />
      <Cta layout="centered" {...communityCta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
