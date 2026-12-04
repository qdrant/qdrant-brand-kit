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
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { Testimonials } from "../sections/testimonials"
import {
  ComplianceBadges,
  FilteringDiagram,
  HybridDiagram,
  MonitoringLogos,
  MultivectorDiagram,
  QuantizationDiagram,
  RerankDiagram,
  SsoLogos,
} from "../visuals/home"
import {
  CompressionInAction,
  FilterCode,
  FlipVisual,
  ResultsDemo,
  ShapeHero,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
} from "../visuals/home-relaunch"

// DRAFT for review (PMM, 2026-12-04): the home page for the Dec 14 relaunch, remocked from the Homepage Brief review
// (Neil, Daniel, Meina, Dec 3) and Meina and Daniel's 1:1 (Dec 3). Copy from content/home-relaunch.ts (not site copy).
// - Hero: a coded shape that reshapes as it tunes (no static diagram, no planet), Start Free first with a light beam.
// - Why Qdrant: five rows, compression last, each visual flipping between code or concept and results in action.
// - Order (Neil): Deploy, then Enterprise above the two proof sections (results, then quotes), then Get Started.
//   Performance and Builders are cut for now.
// - The options still open sit in a bar at the bottom right: the hero shape, the H1 and the logo-hover quotes.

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

type Options = { shape: "triangle" | "hexagon"; h1: keyof typeof HERO_OPTIONS; logos: "quotes" | "plain" }

function OptionBar({ options, set }: { options: Options; set: (o: Options) => void }) {
  const groups: { key: keyof Options; label: string; values: { value: string; label: string }[] }[] = [
    { key: "shape", label: "Shape", values: [{ value: "triangle", label: "Triangle" }, { value: "hexagon", label: "Hexagon" }] },
    { key: "h1", label: "H1", values: [{ value: "shape", label: "Shape" }, { value: "composable", label: "Composable" }] },
    { key: "logos", label: "Logos", values: [{ value: "quotes", label: "Hover quotes" }, { value: "plain", label: "Plain" }] },
  ]
  return (
    <div className="web-tray fixed right-4 bottom-4 z-50 flex flex-col gap-1.5 rounded-(--qd-radius-md) p-2 text-xs shadow-lg">
      <span className="px-1 font-mono text-muted-foreground uppercase">Options</span>
      {groups.map((g) => (
        <div key={g.key} className="flex items-center gap-1">
          <span className="w-12 px-1 text-muted-foreground">{g.label}</span>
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
  const [options, setOptions] = React.useState<Options>({ shape: "triangle", h1: "shape", logos: "quotes" })

  const whyVisuals = [
    <FlipVisual key="hybrid" faces={[{ label: "Concept", node: <HybridDiagram /> }, { label: "In action", node: <ResultsDemo {...hybridDemo} /> }]} />,
    <FlipVisual
      key="filter"
      faces={[
        { label: "Code", node: <FilterCode /> },
        { label: "Concept", node: <FilteringDiagram /> },
        { label: "In action", node: <ResultsDemo {...filterDemo} /> },
      ]}
    />,
    <FlipVisual key="multivector" faces={[{ label: "Concept", node: <MultivectorDiagram /> }, { label: "In action", node: <ResultsDemo {...multivectorDemo} /> }]} />,
    <FlipVisual key="rerank" faces={[{ label: "Concept", node: <RerankDiagram /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} /> }]} />,
    <FlipVisual key="compression" faces={[{ label: "Concept", node: <QuantizationDiagram /> }, { label: "In action", node: <CompressionInAction /> }]} />,
  ]

  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar menus={relaunchMenus} {...navActions} />
      <Hero
        layout="split"
        pattern={["space"]}
        {...relaunchHero}
        title={HERO_OPTIONS[options.h1]}
        beam
        visual={<ShapeHero key={options.shape} shape={options.shape} />}
        visualFrame="none"
        className="lg:py-0 lg:pt-30 lg:pb-20"
      />
      <LogoCloud layout="grid" logos={customers.home} quotes={options.logos === "quotes" ? relaunchLogoQuotes : undefined} />
      <FeatureRows
        header={{ title: relaunchWhy.title, description: relaunchWhy.description, action: relaunchWhy.action }}
        rows={relaunchWhy.rows.map((row, i) => ({ ...row, visual: whyVisuals[i] }))}
      />
      <FeatureGrid header={{ title: relaunchDeploy.title }} items={relaunchDeploy.items} columns={3} appearance="cards" marker="icon" tones="mixed" />
      <Bento
        header={{ title: relaunchEnterprise.title, description: relaunchEnterprise.description, action: relaunchEnterprise.action }}
        list={{ items: relaunchEnterprise.list, link: relaunchEnterprise.listLink }}
        tiles={relaunchEnterprise.tiles.map((tile, i) => ({
          ...tile,
          visual: [<ComplianceBadges key="compliance" />, <MonitoringLogos key="monitoring" />, <SsoLogos key="sso" />][i],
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
