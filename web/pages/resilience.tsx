import { resilienceCapabilities, resilienceCaseStudy, resilienceConfiguration, resilienceCta, resilienceDeployment, resilienceFaq, resilienceHero, resilienceHowItWorks } from "../content/resilience"
import { footer, menus, navActions } from "../content/site"
import { AnchorNav } from "../sections/anchor-nav"
import { CaseStudies } from "../sections/case-studies"
import { ComparisonTable } from "../sections/comparison-table"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { CustomerLogo } from "../lib/customer-logo"
import { ClusterDiagram } from "../visuals/cluster-diagram"
import {
  ConsoleBackupSchedule,
  ConsoleClusterOverview,
  ConsoleClusterSetup,
  ConsoleCreateCluster,
} from "../visuals/resilience"
import { ZoneGlobe } from "../visuals/zone-globe"
import { Page } from "../lib/page"

// The Resilience page of qdrant.tech (/resilience/, read 2026-12-10; first built from its Figma, Qdrant Web Design,
// "Resilience-Subpage", node 19452:25124), from the section library (design lead, 2026-11-22): its copy from
// content/resilience.ts, its Console screens and cluster diagrams from web/visuals. One theme for the whole page, the site's (dark or light), and the marketing
// context, so its accent is amaranth.
export function ResiliencePage() {
  const { rows, cards } = resilienceCapabilities
  const consoles = [<ConsoleCreateCluster key="create" />, <ConsoleClusterOverview key="overview" />, <ConsoleBackupSchedule key="backup" />]

  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* The hero's dust shape, its own on the website (design lead, 2026-12-14). Arc: a wide arc on the right, for the heading on the left. */}
      <Hero pattern={["flow-arc-dust"]} layout="split" {...resilienceHero} visual={<ConsoleClusterSetup />} />
      <FeatureGrid
        header={resilienceHowItWorks.header}
        items={resilienceHowItWorks.items}
        columns={3}
        appearance="cells"
        tones="blue"
      />
      <FeatureGrid
        header={resilienceConfiguration.header}
        items={[
          ...resilienceConfiguration.items.map(({ diagram, ...item }) => ({
            ...item,
            visual: <ClusterDiagram diagram={diagram} />,
          })),
          { ...resilienceConfiguration.multiAz, visual: <ZoneGlobe />, visualFrame: "none" },
        ]}
        columns={3}
        marker="none"
      />
      <AnchorNav label="Capabilities" items={resilienceCapabilities.tabs} sticky />
      {/* The two cards continue the capability rows (the anchor nav holds all five), so the space around them is the
          compact 80px, the least a section has, on each side of their seam: 160px from the last row instead of 240px
          (design lead, 2026-12-10). */}
      <FeatureRows
        cardPattern="depth-haze"
        header={resilienceCapabilities.header}
        rows={rows.map((row, i) => ({ ...row, visual: consoles[i] }))}
        className="lg:pb-(--qd-layout-section-padding-min)"
      />
      <FeatureGrid items={cards} columns={2} className="lg:py-(--qd-layout-section-padding-min)" />
      <ComparisonTable
        layout="matrix"
        header={resilienceDeployment.header}
        columns={resilienceDeployment.columns}
        groups={resilienceDeployment.groups}
      />
      <CaseStudies
        layout="featured"
        header={resilienceCaseStudy.header}
        story={{
          ...resilienceCaseStudy.story,
          // The site's media for the story is Sapu's logo, on the plate: its color version on light, the light
          // (white) one on dark, where its navy BIOSCIENCE line would disappear.
          visual: (
            <>
              <CustomerLogo id="sapu" version="light" className="h-16 w-auto max-w-full light:hidden" />
              <CustomerLogo id="sapu" version="color" className="hidden h-16 w-auto max-w-full light:block" />
            </>
          ),
        }}
      />
      <Faq layout="split" header={resilienceFaq.header} items={resilienceFaq.items} />
      <Cta layout="panel" {...resilienceCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
