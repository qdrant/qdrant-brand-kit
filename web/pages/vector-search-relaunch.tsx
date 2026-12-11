"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { builders, deployChooser } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { blendBuilderTitles, blendBuilders, blendCta, blendDeploy, blendHero, blendResearch, blendResults, boostCode, buildingBlocks, engineCore, queryCode, searchShapes, engineTabs, eras, pillars, pillarsHero, research, runCommands, timelineHero, vectorBuilders, vectorCta, vectorHero } from "../content/vector-search-relaunch"
import { CodePanel } from "../lib/code-panel"
import { tabClass } from "../lib/tabs"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { FeatureTabs } from "../sections/feature-tabs"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { ComposableHero } from "../visuals/diagrams/styled/composable"
import { Navbar } from "../sections/navbar"
import { CaseStudies } from "../sections/case-studies"
import { Steps } from "../sections/steps"
import { HnswDiagram, RunAnywhereDiagram } from "../visuals/engine"
import { FilteringDiagram, InferenceDiagram, WebUi } from "../visuals/home"
import {
  CompressionInAction,
  FilterCode,
  FlipVisual,
  PipnnInAction,
  ResultsDemo,
  EngineLayers,
  ShapesRadial,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
} from "../visuals/home-relaunch"

function QueryCode({ code, title = "POST /collections/products/points/query" }: { code: string; title?: string }) {
  return <CodePanel title={title} code={code} language="json" className="w-[552px] max-w-full rounded-none border-0" />
}

// DRAFT for review (PMM, 2026-12-04): the Vector Search Engine page (/qdrant-vector-database/), remocked after the
// Dec 4 thread (Neil: "repetitive with the homepage... go deeper on features... and single binary"). In order: the
// single binary (hero, with the docs' commands to run it), the research shipped in the engine (a timeline of real
// releases), each retrieval stage one level deeper than the home rows that link here, plus PiPNN index builds, then
// the API tools and a start. Cut from the first draft: the how-it-works cards, Deploy, and Stats, which the home page
// carries. Copy in content/vector-search-relaunch.ts.

const versions = [
  { id: "research", label: "As of Dec 4" },
  { id: "pillars", label: "Pillars" },
  { id: "timeline", label: "Timeline" },
  { id: "blend", label: "Blended" },
] as const
type Version = (typeof versions)[number]["id"]

const SHOW_VERSIONS: boolean = false

export function VectorSearchRelaunchPage() {
  // Three versions for review (2026-12-09): the Dec 4 remock, the messaging pillars, and the databases-agents-harnesses
  // timeline. The tray at the bottom right switches between them.
  // Blended is the version on show (PMM, 2026-12-09). The other three stay in the file: set SHOW_VERSIONS to bring the
  // switcher back.
  const [version, setVersion] = React.useState<Version>("blend")
  // Composable hero (proposal, 2026-12-10, for the design lead): the Query API as a node graph the reader wires, drawn
  // with @qdrant/diagrams; the tray at the bottom left switches it off to compare with the text-only hero.
  const [heroVisual, setHeroVisual] = React.useState<"graph" | "text">("text")  // text only by default (Neil, Dec 10, 3pm: "might work")
  const tabVisuals = [
    // Code first, then the results (PMM, 2026-12-10): the concept diagrams stay on the home page.
    <FlipVisual key="filter" faces={[{ label: "Code", node: <FilterCode /> }, { label: "In action", node: <ResultsDemo {...filterDemo} /> }]} />,
    <FlipVisual key="hybrid" faces={[{ label: "Code", node: <QueryCode code={queryCode.hybrid} /> }, { label: "In action", node: <ResultsDemo {...hybridDemo} /> }]} />,
    <FlipVisual key="multivector" faces={[{ label: "Code", node: <QueryCode code={queryCode.multivector} /> }, { label: "In action", node: <ResultsDemo {...multivectorDemo} /> }]} />,
    <FlipVisual key="rerank" faces={[{ label: "Code", node: <QueryCode code={queryCode.mmr} /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} /> }]} />,
    <FlipVisual key="compression" faces={[{ label: "Code", node: <QueryCode code={queryCode.turbo} title="PUT /collections/products" /> }, { label: "In action", node: <CompressionInAction /> }]} />,
    <PipnnInAction key="pipnn" />,
  ]
  // The Blended tabs (Dec 10, 3pm): concept first where one exists, then the request, then results.
  const blendTabVisuals: Record<string, React.ReactNode> = {
    "hybrid-search": tabVisuals[1],
    filtering: <FlipVisual faces={[{ label: "Concept", node: <FilteringDiagram /> }, { label: "Code", node: <FilterCode /> }, { label: "In action", node: <ResultsDemo {...filterDemo} /> }]} />,
    "score-boosting": <FlipVisual faces={[{ label: "Code", node: <QueryCode code={boostCode} /> }, { label: "In action", node: <ResultsDemo {...rerankDemo} start={1} /> }]} />,
    mmr: tabVisuals[3],
    multivectors: tabVisuals[2],
  }
  const builderVisuals = [
    <CodePanel key="code" title={builders.tabs[0]?.file} // Dec 10 (Neil): a Qdrant Cloud connection here, not a local server; the home page keeps the shared snippet.
      code={(builders.tabs[0]?.code ?? "").replace('QdrantClient(url="http://localhost:6333")', 'QdrantClient(url="https://your-cluster.cloud.qdrant.io:6333", api_key="YOUR_API_KEY")')} language="python" className="w-[552px] max-w-full rounded-none border-0" />,
    <WebUi key="web-ui" />,
    <InferenceDiagram key="inference" />,
  ]
  return (
    <main data-web data-context="marketing" className="bg-background text-foreground">
      <Navbar sticky menus={menus} {...navActions} />
      <Hero
        pattern={["space"]}
        {...(version === "blend" ? blendHero : version === "pillars" ? pillarsHero : version === "timeline" ? timelineHero : vectorHero)}
        // Dec 10 (Neil): no Docker terminal on Blended, it drives open source over Cloud; a composable hero visual is
        // with Juan, so the hero is text only until then.
        layout={version === "blend" && heroVisual === "text" ? "centered" : "split"}
        visual={version === "blend" ? (heroVisual === "text" ? undefined : <ComposableHero />) : <CodePanel title="Terminal" code={runCommands} language="shell" className="w-[480px] max-w-full" />}
        visualFrame="none"
      />
      {version === "pillars" && (() => {
        const secs = [pillars.speed, pillars.accuracy]
        const tabs = (p: (typeof secs)[number]) => (
          <FeatureTabs
            key={p.title}
            header={{ kicker: p.kicker, title: p.title, description: p.description }}
            items={p.stages.map((i) => ({ ...engineTabs.items[i]!, visual: tabVisuals[i] }))}
          />
        )
        return (
          <>
            {secs.map(tabs)}
            <FeatureGrid
              header={{ kicker: pillars.deployment.kicker, title: deployChooser.title, description: deployChooser.description }}
              items={deployChooser.items}
              columns={3}
              appearance="cards"
              marker="icon"
              tones="mixed"
            />
          </>
        )
      })()}
      {version === "blend" && (
        <>
          {/* Dec 10, 3pm review (Neil): viewport by viewport. The shapes, the engine, the features on its index, where it
              runs, research, then customers and a start. */}
          <FeatureRows rows={[{ tag: searchShapes.tag, title: searchShapes.title, text: searchShapes.description, link: searchShapes.link, visual: <ShapesRadial items={searchShapes.items} /> }]} />
          <FeatureRows header={{ title: engineCore.title, description: engineCore.description }} rows={engineCore.rows.map((row) => ({ ...row, visual: row.id === "hnsw" ? <HnswDiagram /> : <EngineLayers /> }))} />
          <FeatureTabs
            header={{ title: buildingBlocks.title, description: buildingBlocks.description }}
            items={buildingBlocks.items.map((item) => ({ ...item, visual: blendTabVisuals[item.id!] }))}
          />
          <FeatureRows header={{ title: blendDeploy.title, description: blendDeploy.description }} rows={blendDeploy.rows.map((row) => ({ ...row, visual: <RunAnywhereDiagram /> }))} />
          <FeatureRows header={{ title: blendResearch.title, description: blendResearch.description, action: blendResearch.action }} rows={blendResearch.rows.map((row, i) => ({ ...row, visual: tabVisuals[i + 4] }))} />
          <FeatureGrid appearance="index" marker="none" items={blendResearch.more} />
          <CaseStudies header={{ title: blendResults.title }} items={blendResults.items} />
        </>
      )}
      {version === "timeline" && (
        <>
          <Steps layout="row" header={{ title: eras.title, description: eras.description }} steps={eras.steps} />
          {eras.sections.map((p) => (
            <FeatureTabs
              key={p.kicker}
              header={{ kicker: p.kicker, title: p.title, description: p.description }}
              items={p.stages.map((i) => ({ ...engineTabs.items[i]!, visual: tabVisuals[i] }))}
            />
          ))}
        </>
      )}
      {version === "research" && (
        <>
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
        </>
      )}
      <FeatureTabs
        layout="top"
        header={version === "blend" ? blendBuilders : { title: vectorBuilders.title, description: vectorBuilders.description }}
        items={vectorBuilders.items.map((item, i) => ({ ...item, ...(version === "blend" ? { title: blendBuilderTitles[i] } : {}), visual: builderVisuals[i], visualFrame: i === 1 ? ("none" as const) : undefined }))}
      />
      <Cta layout="centered" {...(version === "blend" ? blendCta : vectorCta)} />
      <Footer variant="full" {...footer} />
      {version === "blend" && (
        <div className="web-tray fixed bottom-4 left-4 z-50 flex items-center gap-1 rounded-(--qd-radius-md) p-2 text-xs shadow-lg">
          <span className="px-1 text-muted-foreground">Hero visual (proposal)</span>
          {(["graph", "text"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={heroVisual === v} onClick={() => setHeroVisual(v)} className={cn(tabClass(heroVisual === v), "px-2 py-1 text-xs capitalize")}>
              {v === "text" ? "Text only" : "Node graph"}
            </button>
          ))}
        </div>
      )}
      {SHOW_VERSIONS && (
        <div className="web-tray fixed right-4 bottom-4 z-50 flex items-center gap-1 rounded-(--qd-radius-md) p-2 text-xs shadow-lg">
        <span className="px-1 text-muted-foreground">Version</span>
        {versions.map((v) => (
          <button key={v.id} type="button" aria-pressed={version === v.id} onClick={() => setVersion(v.id)} className={cn(tabClass(version === v.id), "px-2 py-1 text-xs")}>
            {v.label}
          </button>
        ))}
      </div>
      )}
    </main>
  )
}
