import {
  relaunchBuilders,
  relaunchCta,
  relaunchDeploy,
  relaunchEnterprise,
  relaunchHero,
  relaunchPerformance,
  relaunchQuotes,
  relaunchResults,
  relaunchWhy,
} from "../content/home-relaunch"
import { builders, customers } from "../content/sections"
import { type Menu, footer, menus, navActions } from "../content/site"
import { CodePanel } from "../lib/code-panel"
import { Bento } from "../sections/bento"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { FeatureTabs } from "../sections/feature-tabs"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { Testimonials } from "../sections/testimonials"
import {
  BenchmarkDiagram,
  ComplianceBadges,
  FilteringDiagram,
  HybridDiagram,
  IndexingDiagram,
  InferenceDiagram,
  MetadataFilterCode,
  MonitoringLogos,
  MultivectorDiagram,
  QuantizationDiagram,
  RerankDiagram,
  SsoLogos,
  StorageDiagram,
} from "../visuals/home"
import { RelaunchHeroDiagram } from "../visuals/home-relaunch"
import { WebUi } from "../visuals/web-ui"

// DRAFT for review (PMM, 2026-12-03): the home page as the Dec 14 relaunch brief plans it, built from the same
// sections and diagrams as pages/home.tsx, with its copy from content/home-relaunch.ts (not site copy). Changes from
// the live page: Deploy moves up to follow Why Qdrant (open decision with Daniel; the buyer-journey audit favors the
// current order), six Deploy cards in three columns, Serverless tagged Beta, HubSpot out of the results,
// the lead testimonial layout, and the Solutions tabs removed until V2. The logo wall keeps HubSpot: logos stay unless a
// customer asks (reviewer comment), and only the results and quotes are limited to Cloud customers.

// Serverless goes from Waitlist to Beta on Dec 15.
const relaunchMenus: Menu[] = menus.map((menu) =>
  menu.groups
    ? {
        ...menu,
        groups: menu.groups.map((g) => ({
          ...g,
          items: g.items.map((item) => (item.tag === "Waitlist" ? { ...item, tag: "Beta" } : item)),
        })),
      }
    : menu
)
const relaunchFooter = {
  ...footer,
  columns: footer.columns.map((c) => ({
    ...c,
    links: c.links.map((l) => ({ ...l, label: l.label.replace("(Waitlist)", "(Beta)") })),
  })),
}

export function HomeRelaunchPage() {
  // Hybrid first, so its diagram moves with it.
  const whyVisuals = [
    <HybridDiagram key="hybrid" />,
    <MetadataFilterCode key="filters" />,
    <MultivectorDiagram key="multivector" />,
    <FilteringDiagram key="filtering" />,
    <RerankDiagram key="rerank" />,
  ]
  const performanceVisuals = [
    <BenchmarkDiagram key="benchmark" />,
    <IndexingDiagram key="indexing" />,
    <StorageDiagram key="storage" />,
    <QuantizationDiagram key="quantization" />,
  ]
  const builderVisuals = [
    <CodePanel
      key="code"
      title={builders.tabs[0]?.file}
      code={builders.tabs[0]?.code ?? ""}
      language="python"
      className="w-[552px] max-w-full rounded-none border-0"
    />,
    <WebUi key="web-ui" />,
    <InferenceDiagram key="inference" />,
  ]

  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar variant="full" menus={relaunchMenus} {...navActions} />
      {/* The brief's split hero with a conceptual architecture visual (open with Neil and Juan); the live page's planet
          was <Hero layout="centered" visual={<HeroPlanet />} visualFrame="none" />. */}
      <Hero layout="split" {...relaunchHero} visual={<RelaunchHeroDiagram />} />
      <LogoCloud
        layout="grid"
        logos={customers.home}
        action={customers.action}
      />
      <FeatureRows
        header={{
          title: relaunchWhy.title,
          description: relaunchWhy.description,
          action: relaunchWhy.action,
        }}
        rows={relaunchWhy.rows.map((row, i) => ({ ...row, visual: whyVisuals[i] ?? undefined }))}
      />
      <FeatureGrid
        header={{ title: relaunchDeploy.title }}
        items={relaunchDeploy.items}
        columns={3}
        appearance="cards"
        marker="icon"
        tones="mixed"
      />
      <Stats layout="cards" header={{ title: relaunchResults.title }} items={relaunchResults.cards} />
      <Bento
        header={{
          title: relaunchEnterprise.title,
          description: relaunchEnterprise.description,
          action: relaunchEnterprise.action,
        }}
        list={{ items: relaunchEnterprise.list, link: relaunchEnterprise.listLink }}
        tiles={relaunchEnterprise.tiles.map((tile, i) => ({
          ...tile,
          visual: [<ComplianceBadges key="compliance" />, <MonitoringLogos key="monitoring" />, <SsoLogos key="sso" />][i],
        }))}
      />
      <Testimonials layout="lead" quotes={relaunchQuotes} />
      <FeatureTabs
        header={{
          title: relaunchPerformance.title,
          action: relaunchPerformance.action,
        }}
        items={relaunchPerformance.items.map((item, i) => ({ ...item, visual: performanceVisuals[i] ?? undefined }))}
      />
      <FeatureTabs
        layout="window"
        header={{ title: relaunchBuilders.title, description: relaunchBuilders.description }}
        items={relaunchBuilders.items.map((item, i) => ({ ...item, visual: builderVisuals[i] ?? undefined }))}
      />
      <Cta layout="centered" {...relaunchCta} />
      <Footer variant="full" {...relaunchFooter} />
    </main>
  )
}
