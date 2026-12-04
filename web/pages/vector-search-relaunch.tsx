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
import { TurboquantDatatypes } from "../visuals/diagrams/turboquant-datatypes"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import {
  FilteringDiagram,
  HybridDiagram,
  InferenceDiagram,
  MultivectorDiagram,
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

// An art catalog, where the words of a query rarely match a work's title (Dec 4 1:1: a catalog where meaning matters
// more than in ecommerce). Illustrative data.
const keywordVsMeaning = {
  query: "painting that feels like a rainy night in the city",
  modes: [
    { label: "Keyword", caption: "Keyword search returns works that share a word with the query.", results: [
      { title: "City Map, 1890", meta: "Print · Cartography", icon: "Map", tag: "Matches \"city\"" },
      { title: "Night Garden", meta: "Oil · Botanical", icon: "Flower", tag: "Matches \"night\"" },
      { title: "Rainy Season Textile", meta: "Textile · Pattern", icon: "Shirt", tag: "Matches \"rainy\"" },
    ] },
    { label: "By meaning", caption: "Vector search finds what the query means: wet streets, city lights, and a dark sky.", results: [
      { title: "Wet Neon", meta: "Oil · Street scene", icon: "Image", tag: "Close in meaning" },
      { title: "After the Last Tram", meta: "Watercolor · Street scene", icon: "Brush", tag: "Close in meaning" },
      { title: "Harbor Lights", meta: "Ink · Night scene", icon: "Palette", tag: "Close in meaning" },
    ] },
  ],
}

export function VectorSearchRelaunchPage() {
  const tabVisuals = [
    <FlipVisual key="filter" faces={[{ label: "Concept", node: <FilteringDiagram /> }, { label: "Code", node: <FilterCode /> }, { label: "In action", node: <ResultsDemo {...filterDemo} /> }]} />,
    <FlipVisual key="hybrid" faces={[{ label: "Concept", node: <HybridDiagram /> }, { label: "In action", node: <ResultsDemo {...hybridDemo} /> }]} />,
    <FlipVisual key="multivector" faces={[{ label: "Concept", node: <MultivectorDiagram /> }, { label: "In action", node: <ResultsDemo {...multivectorDemo} /> }]} />,
    <FlipVisual key="rerank" faces={[{ label: "Concept", node: <RerankDiagram /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} /> }]} />,
    <FlipVisual key="compression" faces={[{ label: "Concept", node: <div className="w-[552px] max-w-full p-5"><TurboquantDatatypes /></div> }, { label: "In action", node: <CompressionInAction /> }]} />,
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
