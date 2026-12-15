import { securityMatrix } from "../content/conversion"
import {
  securityAccess,
  securityBanners,
  securityCta,
  securityEnterprise,
  securityFaq,
  securityHero,
  securityIsolation,
} from "../content/security"
import { footer, menus, navActions } from "../content/site"
import { Bento } from "../sections/bento"
import { ComparisonTable } from "../sections/comparison-table"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { ComplianceBadges } from "../visuals/home"
import { Page } from "../lib/page"

// The Security page of qdrant.tech (/security/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero, the security on each deployment model, isolation and encryption, the two banners as bands,
// the enterprise cards (the compliance card with the home page's badges), what Qdrant can access, the FAQs and the
// closing call to action. Its copy is in content/security.ts and conversion.ts.
export function SecurityPage() {
  const [readMore, compare] = securityBanners
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* No dust behind the hero: a page people come to for a task (pricing, security, forms, directories) stays plain (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" {...securityHero} />
      <ComparisonTable
        layout="matrix"
        header={{ title: securityMatrix.title }}
        columns={securityMatrix.columns}
        groups={securityMatrix.groups}
      />
      <FeatureGrid
        header={{
          title: securityIsolation.title,
          description: securityIsolation.description,
        }}
        items={securityIsolation.items}
        columns={2}
        appearance="cards"
        marker="icon"
        tones="mixed"
      />
      {readMore && (
        <Cta layout="band" title={readMore.title} primary={readMore.link} />
      )}
      <Bento
        layout="cards"
        // An anchor for the compliance card, which leads this section (home relaunch, Dec 4: the home page's
        // Compliance tile links here). The live page has no anchor yet; the relaunch builds it from this page.
        id="compliance"
        label={securityEnterprise.label}
        media={false}
        cards={securityEnterprise.cards.map((card, i) =>
          i === 0 ? { ...card, visual: <ComplianceBadges /> } : card
        )}
      />
      <ComparisonTable
        layout="matrix"
        header={{ title: securityAccess.title }}
        columns={securityAccess.columns}
        groups={securityAccess.groups}
      />
      {compare && (
        <Cta layout="band" title={compare.title} primary={compare.link} />
      )}
      <Faq
        layout="split"
        header={{ title: securityFaq.title }}
        items={securityFaq.items}
      />
      <Cta layout="closing" {...securityCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
