import { pricingFaq, pricingTiers, supportPlans } from "../content/conversion"
import { featuresByTier, pricingCta, pricingMarketplace } from "../content/pricing"
import { footer, menus, navActions, pricingHero } from "../content/site"
import { ComparisonTable } from "../sections/comparison-table"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { PricingTiers } from "../sections/pricing-tiers"

// The Pricing page of qdrant.tech (/pricing/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero, the tiers with the Managed / On-Premise toggle and the calculator line (the calculator itself
// is on cloud.qdrant.io), Features by Tier, Support & Reliability, the FAQs and the closing call to action. Its copy is
// in content/conversion.ts, site.ts and pricing.ts.
export function PricingPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Hero layout="centered" pattern={["space"]} {...pricingHero} />
      <PricingTiers
        layout="grid"
        groups={pricingTiers.groups}
        calculator={pricingTiers.calculator}
      />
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
      <Cta layout="centered" {...pricingCta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
