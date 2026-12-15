import { pricingFaq, pricingTiers, sizing, supportPlans } from "../content/conversion"
import { featuresByTier, pricingCta, pricingMarketplace } from "../content/pricing"
import { footer, menus, navActions, pricingHero } from "../content/site"
import { ComparisonTable } from "../sections/comparison-table"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { PricingCalculator } from "../sections/pricing-calculator"
import { PricingTiers } from "../sections/pricing-tiers"
import { Page } from "../lib/page"

// The Pricing page of qdrant.tech (/pricing/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero, the sizing calculator right under it (design lead, 2026-12-15: the calculator more prominent
// and at the top; a line under the tiers before, pointing to the one on cloud.qdrant.io, which its button still opens),
// the tiers with the Managed / On-Premise toggle, Features by Tier, Support & Reliability, the FAQs and the closing call to action. Its copy is
// in content/conversion.ts, site.ts and pricing.ts.
export function PricingPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* No dust behind the hero: a page people come to for a task (pricing, security, forms, directories) stays plain (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" {...pricingHero} />
      <PricingCalculator
        layout="aside"
        header={{ title: sizing.title, description: sizing.description, action: sizing.action }}
        source={sizing.source}
      />
      <PricingTiers layout="grid" groups={pricingTiers.groups} />
      <LogoCloud layout="row" {...pricingMarketplace} />
      <ComparisonTable
        layout="plans"
        header={{ title: featuresByTier.title, action: featuresByTier.action }}
        columns={featuresByTier.columns}
        groups={featuresByTier.groups}
        actions={featuresByTier.actions}
      />
      <ComparisonTable
        layout="plans"
        header={{
          kicker: supportPlans.kicker,
          title: supportPlans.title,
          action: supportPlans.action,
        }}
        columns={supportPlans.columns}
        groups={supportPlans.groups}
      />
      <Faq
        layout="split"
        header={{ title: pricingFaq.title }}
        items={pricingFaq.items}
      />
      <Cta layout="closing" {...pricingCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
