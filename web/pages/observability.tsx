import {
  observabilityCta,
  observabilityDeployment,
  observabilityFaq,
  observabilityHero,
  observabilityStack,
  observabilityVisibility,
  observabilityWhy,
} from "../content/observability"
import { footer, menus, navActions } from "../content/site"
import { ComparisonTable } from "../sections/comparison-table"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { ObservabilityMetrics } from "../visuals/observability"
import { Page } from "../lib/page"

// The Observability page of qdrant.tech (/observability/, read 2026-12-10), built from the section library: the hero,
// why it matters, the banner as a band, what you can see (its first card beside the Console's Metrics tab, then the
// other three), the table by deployment model, the FAQs and the closing call to action. Its copy is in
// content/observability.ts.
export function ObservabilityPage() {
  const { header, lead, items } = observabilityVisibility
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* The hero's dust shape, its own on the website (design lead, 2026-12-14). Lanes, symmetric: three concentric arcs low in the section, under the centered heading. */}
      <Hero pattern={["flow-lanes-symmetric-dust"]} layout="centered" {...observabilityHero} />
      <FeatureGrid
        header={observabilityWhy.header}
        items={observabilityWhy.items}
        columns={3}
        appearance="cells"
        tones="mixed"
      />
      <Cta layout="band" {...observabilityStack} />
      <FeatureRows header={header} rows={[{ ...lead, visual: <ObservabilityMetrics />, visualFrame: "none" }]} />
      <FeatureGrid items={items} columns={3} appearance="cells" tones="mixed" />
      <ComparisonTable
        layout="matrix"
        header={observabilityDeployment.header}
        columns={observabilityDeployment.columns}
        groups={observabilityDeployment.groups}
      />
      <Faq layout="split" header={observabilityFaq.header} items={observabilityFaq.items} />
      <Cta layout="closing" {...observabilityCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
