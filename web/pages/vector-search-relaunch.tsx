"use client"

import { builders } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { engineTabs, research, runCommands, vectorBuilders, vectorCta, vectorHero } from "../content/vector-search-relaunch"
import { CodePanel } from "../lib/code-panel"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureTabs } from "../sections/feature-tabs"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { TurboQuantRotate } from "../visuals/diagrams/turboquant-rotate"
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
  PipnnInAction,
  ResultsDemo,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
} from "../visuals/home-relaunch"

// DRAFT for review (PMM, 2026-12-04): the Vector Search Engine page (/qdrant-vector-database/), remocked after the
// Dec 4 thread (Neil: "repetitive with the homepage... go deeper on features... and single binary"). In order: the
// single binary (hero, with the docs' commands to run it), the research shipped in the engine (a timeline of real
// releases), each retrieval stage one level deeper than the home rows that link here, plus PiPNN index builds, then
// the API tools and a start. Cut from the first draft: the how-it-works cards, Deploy, and Stats, which the home page
// carries. Copy in content/vector-search-relaunch.ts.

export function VectorSearchRelaunchPage() {
  const tabVisuals = [
    <FlipVisual key="filter" faces={[{ label: "Concept", node: <FilteringDiagram /> }, { label: "Code", node: <FilterCode /> }, { label: "In action", node: <ResultsDemo {...filterDemo} /> }]} />,
    <FlipVisual key="hybrid" faces={[{ label: "Concept", node: <HybridDiagram /> }, { label: "In action", node: <ResultsDemo {...hybridDemo} /> }]} />,
    <FlipVisual key="multivector" faces={[{ label: "Concept", node: <MultivectorDiagram /> }, { label: "In action", node: <ResultsDemo {...multivectorDemo} /> }]} />,
    <FlipVisual key="rerank" faces={[{ label: "Concept", node: <RerankDiagram /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} /> }]} />,
    <FlipVisual key="compression" faces={[{ label: "Concept", node: <TurboQuantRotate /> }, { label: "In action", node: <CompressionInAction /> }]} />,
    <PipnnInAction key="pipnn" />,
  ]
  const builderVisuals = [
    <CodePanel key="code" title={builders.tabs[0]?.file} code={builders.tabs[0]?.code ?? ""} language="python" className="w-[552px] max-w-full rounded-none border-0" />,
    <WebUi key="web-ui" />,
    <InferenceDiagram key="inference" />,
  ]
  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar sticky menus={menus} {...navActions} />
      <Hero
        layout="split"
        pattern={["space"]}
        {...vectorHero}
        visual={<CodePanel title="Terminal" code={runCommands} language="shell" className="w-[480px] max-w-full" />}
        visualFrame="none"
      />
      {/* The research timeline as index rows: main removed the changelog's compact layout (design lead, 2026-12-05). */}
      <FeatureGrid
        appearance="index"
        marker="none"
        header={{ title: research.title, description: research.description, action: research.action }}
        items={research.items.map((r) => ({ tag: `${r.version} · ${r.date}`, title: r.title ?? r.version, text: r.changes[0]?.text, link: r.links[0] }))}
      />
      <FeatureTabs
        autoplay={8000}
        header={{ title: engineTabs.title, description: engineTabs.description }}
        items={engineTabs.items.map((item, i) => ({ ...item, visual: tabVisuals[i] }))}
      />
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
