"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import {
  HERO_OPTIONS,
  relaunchCta,
  relaunchDeploy,
  relaunchEnterprise,
  relaunchHero,
  relaunchLogoQuotes,
  relaunchQuotes,
  relaunchResults,
  relaunchWhy,
} from "../content/home-relaunch"
import { customers } from "../content/sections"
import { type Menu, footer, menus, navActions } from "../content/site"
import { tabClass } from "../lib/tabs"
import { Bento } from "../sections/bento"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { TurboQuantRotate } from "../visuals/diagrams/turboquant-rotate"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { Testimonials } from "../sections/testimonials"
import {
  FilteringDiagram,
  HybridDiagram,
  MonitoringLogos,
  MultivectorDiagram,
  RerankDiagram,
} from "../visuals/home"
import {
  CompressionInAction,
  FilterCode,
  FlipVisual,
  GitHubStars,
  ResultsDemo,
  CloudLogos,
  ComplianceBadgesAll,
  ShapeHero,
  TenantKeys,
  SsoProviders,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
} from "../visuals/home-relaunch"

// DRAFT for review (PMM, 2026-12-04): the home page for the Dec 14 relaunch, remocked from the Homepage Brief review
// (Neil, Daniel, Meina, Dec 3) and Meina and Daniel's 1:1 (Dec 3). Copy from content/home-relaunch.ts (not site copy).
// - Hero: a coded hexagon that reshapes as it tunes (no static diagram, no planet), bare over the muted Hex parts
//   pattern, with the light beam on the agent prompt (Neil, Dec 4).
// - Why Qdrant: five rows, compression last, each visual flipping between code or concept and results in action, on
//   click by default (Neil, Dec 4: the flipping was too much); "Flips: Auto" keeps the first version as the backup.
// - Order (Neil): Deploy, then Enterprise above the two proof sections (results, then quotes), then Get Started.
//   Performance and Builders are cut for now.
// - The options still open sit in a bar at the bottom right: the H1 and the logo-hover quotes (v2, so off by default).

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

type Options = { h1: keyof typeof HERO_OPTIONS; hero: "hex" | "dither"; rows: "hex" | "dither" | "none"; logos: "quotes" | "plain"; flips: "auto" | "click" }

function OptionBar({ options, set }: { options: Options; set: (o: Options) => void }) {
  const groups: { key: keyof Options; label: string; values: { value: string; label: string }[] }[] = [
    { key: "h1", label: "H1", values: [{ value: "shape", label: "Shape" }, { value: "workload", label: "Workload" }, { value: "composable", label: "Composable" }] },
    { key: "hero", label: "Hero bg", values: [{ value: "hex", label: "Hex parts" }, { value: "dither", label: "Dither haze" }] },
    { key: "rows", label: "Rows bg", values: [{ value: "hex", label: "Hex parts" }, { value: "dither", label: "Dither haze" }, { value: "none", label: "None" }] },
    { key: "flips", label: "Flips", values: [{ value: "auto", label: "Auto" }, { value: "click", label: "On click" }] },
    { key: "logos", label: "Logos", values: [{ value: "quotes", label: "Hover quotes" }, { value: "plain", label: "Plain" }] },
  ]
  return (
    <div className="web-tray fixed right-4 bottom-4 z-50 flex flex-col gap-1.5 rounded-(--qd-radius-md) p-2 text-xs shadow-lg">
      <span className="px-1 font-mono text-muted-foreground uppercase">Options</span>
      {groups.map((g) => (
        <div key={g.key} className="flex items-center gap-1">
          <span className="w-16 px-1 text-muted-foreground">{g.label}</span>
          {g.values.map((v) => (
            <button
              key={v.value}
              type="button"
              aria-pressed={options[g.key] === v.value}
              onClick={() => set({ ...options, [g.key]: v.value })}
              className={cn(tabClass(options[g.key] === v.value), "px-2 py-1 text-xs")}
            >
              {v.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export function HomeRelaunchPage() {
  const [options, setOptions] = React.useState<Options>({ h1: "shape", hero: "hex", rows: "hex", logos: "plain", flips: "click" })

  const whyVisuals = [
    <FlipVisual
      auto={options.flips === "auto"}
      key="filter"
      faces={[
        { label: "Concept", node: <FilteringDiagram /> },
        { label: "Code", node: <FilterCode /> },
        { label: "In action", node: <ResultsDemo {...filterDemo} /> },
      ]}
    />,
    <FlipVisual auto={options.flips === "auto"} key="hybrid" faces={[{ label: "Concept", node: <HybridDiagram /> }, { label: "In action", node: <ResultsDemo {...hybridDemo} /> }]} />,
    <FlipVisual auto={options.flips === "auto"} key="multivector" faces={[{ label: "Concept", node: <MultivectorDiagram /> }, { label: "In action", node: <ResultsDemo {...multivectorDemo} /> }]} />,
    <FlipVisual auto={options.flips === "auto"} key="rerank" faces={[{ label: "Concept", node: <RerankDiagram /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} /> }]} />,
    <FlipVisual auto={options.flips === "auto"} key="compression" faces={[{ label: "Concept", node: <TurboQuantRotate /> }, { label: "In action", node: <CompressionInAction /> }]} />,
  ]

  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar sticky menus={relaunchMenus} {...navActions} />
      <Hero
        layout="split"
        pattern={[options.hero === "hex" ? "hex-parts" : "dither-haze-pointer"]}
        {...relaunchHero}
        {...HERO_OPTIONS[options.h1]}
        trust={relaunchHero.trust.map((t, i) => (i === 0 ? { ...t, node: <GitHubStars /> } : t))}
        beam="prompt"
        visual={<ShapeHero shape="hexagon" />}
        visualFrame="none"
        className="lg:py-0 lg:pt-30 lg:pb-20"
      />
      <LogoCloud layout="grid" logos={customers.home} quotes={options.logos === "quotes" ? relaunchLogoQuotes : undefined} />
      <FeatureRows
        pattern={options.rows === "none" ? undefined : [options.rows === "hex" ? "hex-parts" : "dither-haze-pointer"]}
        header={{ title: relaunchWhy.title }}
        closing={relaunchWhy.closing}
        rows={relaunchWhy.rows.map((row, i) => ({ ...row, visual: whyVisuals[i] }))}
      />
      <FeatureGrid header={{ title: relaunchDeploy.title }} items={relaunchDeploy.items} columns={3} appearance="cards" marker="icon" tones="mixed" />
      <Bento
        layout="cards"
        header={{ title: relaunchEnterprise.title, description: relaunchEnterprise.description, action: relaunchEnterprise.action }}
        media={false}
        cards={relaunchEnterprise.cards.map((card, i) => ({
          ...card,
          visual: [<ComplianceBadgesAll key="compliance" />, <SsoProviders key="sso" />, <TenantKeys key="tenants" />, <CloudLogos key="clouds" />, <MonitoringLogos key="monitoring" />, undefined][i],
        }))}
      />
      <Stats layout="cards" header={{ title: relaunchResults.title }} items={relaunchResults.cards} />
      <Testimonials layout="lead" quotes={relaunchQuotes} />
      <Cta layout="centered" {...relaunchCta} />
      <Footer variant="full" {...relaunchFooter} />
      <OptionBar options={options} set={setOptions} />
    </main>
  )
}
