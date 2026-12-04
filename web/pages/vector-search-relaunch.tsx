"use client"

import { relaunchDeploy, relaunchResults } from "../content/home-relaunch"
import { builders } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { engineTabs, howItWorks, vectorBuilders, vectorCta, vectorHero } from "../content/vector-search-relaunch"
import { CodePanel } from "../lib/code-panel"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureTabs } from "../sections/feature-tabs"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import {
  FilteringDiagram,
  HybridDiagram,
  InferenceDiagram,
  MultivectorDiagram,
  QuantizationDiagram,
  RerankDiagram,
  WebUi,
} from "../visuals/home"
import {
  CompressionInAction,
  FilterCode,
  FlipVisual,
  ResultsDemo,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
} from "../visuals/home-relaunch"

// DRAFT for review (PMM, 2026-12-04): the Vector Search Engine page (/qdrant-vector-database/) remocked for the
// relaunch, from the Dec 3 Homepage Brief review and Meina and Daniel's 1:1. Two readers, in order: the general case
// for vector search (hero results and three cards, for the buyer), then what Qdrant adds, in tabs that advance on
// their own (FeatureTabs `autoplay`, a proposal) with each visual flipping between concept and results in action
// (Daniel), then where it runs, proof, the API tools (moved from the home page) and a start. Copy in
// content/vector-search-relaunch.ts.

const keywordVsMeaning = {
  query: "headphones for long flights",
  modes: [
    { label: "Keyword", caption: "Keyword search returns products that share a word with the query.", results: [
      { title: "Flight Pillow", meta: "€25 · Travel", icon: "Plane", tag: "Matches \"flights\"" },
      { title: "Long Cable 3 m", meta: "€12 · Audio", icon: "Cable", tag: "Matches \"long\"" },
      { title: "AX-700 Headphones", meta: "€329 · Over-ear", icon: "Headphones", tag: "Matches \"headphones\"" },
    ] },
    { label: "By meaning", caption: "Vector search finds what the query means: comfortable noise cancelling for travel.", results: [
      { title: "Halo Over-Ear ANC", meta: "€349 · 40 h battery", icon: "Headphones", tag: "Close in meaning" },
      { title: "Drift Travel ANC", meta: "€299 · Airline adapter", icon: "Headphones", tag: "Close in meaning" },
      { title: "Arc Fold ANC", meta: "€229 · Folds flat", icon: "Headphones", tag: "Close in meaning" },
    ] },
  ],
}

export function VectorSearchRelaunchPage() {
  const tabVisuals = [
    <FlipVisual key="hybrid" faces={[{ label: "Concept", node: <HybridDiagram /> }, { label: "In action", node: <ResultsDemo {...hybridDemo} /> }]} />,
    <FlipVisual key="filter" faces={[{ label: "Code", node: <FilterCode /> }, { label: "Concept", node: <FilteringDiagram /> }, { label: "In action", node: <ResultsDemo {...filterDemo} /> }]} />,
    <FlipVisual key="multivector" faces={[{ label: "Concept", node: <MultivectorDiagram /> }, { label: "In action", node: <ResultsDemo {...multivectorDemo} /> }]} />,
    <FlipVisual key="rerank" faces={[{ label: "Concept", node: <RerankDiagram /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} /> }]} />,
    <FlipVisual key="compression" faces={[{ label: "Concept", node: <QuantizationDiagram /> }, { label: "In action", node: <CompressionInAction /> }]} />,
  ]
  const builderVisuals = [
    <CodePanel key="code" title={builders.tabs[0]?.file} code={builders.tabs[0]?.code ?? ""} language="python" className="w-[552px] max-w-full rounded-none border-0" />,
    <WebUi key="web-ui" />,
    <InferenceDiagram key="inference" />,
  ]
  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar menus={menus} {...navActions} />
      <Hero
        layout="split"
        pattern={["space"]}
        {...vectorHero}
        beam
        visual={<div className="web-plate w-[480px] max-w-full rounded-xl"><ResultsDemo {...keywordVsMeaning} /></div>}
        visualFrame="none"
      />
      <FeatureGrid header={{ title: howItWorks.title, description: howItWorks.description }} items={howItWorks.items} columns={3} appearance="cards" marker="icon" tones="mixed" />
      <FeatureTabs
        autoplay={8000}
        header={{ title: engineTabs.title, description: engineTabs.description }}
        items={engineTabs.items.map((item, i) => ({ ...item, visual: tabVisuals[i] }))}
      />
      <FeatureGrid header={{ title: relaunchDeploy.title }} items={relaunchDeploy.items} columns={3} appearance="cards" marker="icon" tones="mixed" />
      <Stats layout="cards" header={{ title: relaunchResults.title }} items={relaunchResults.cards} />
      <FeatureTabs
        layout="top"
        header={{ title: vectorBuilders.title, description: vectorBuilders.description }}
        items={vectorBuilders.items.map((item, i) => ({ ...item, visual: builderVisuals[i], visualFrame: i === 1 ? ("none" as const) : undefined }))}
      />
      <Cta layout="centered" {...vectorCta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
