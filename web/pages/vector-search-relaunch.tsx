"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { builders, deployChooser } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { blendBuilderTitles, blendBuilders, blendCta, blendDeploy, blendHero, blendResearch, blendResults, boostCode, buildingBlocks, engineCore, engineLayers, queryCode, searchShapes, searchShapeUseCases, engineTabs, eras, pillars, pillarsHero, research, researchCode, runCommands, timelineHero, vectorBuilders, vectorCta, vectorHero } from "../content/vector-search-relaunch"
import { CodePanel } from "../lib/code-panel"
import { tabClass } from "../lib/tabs"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { FeatureTabs } from "../sections/feature-tabs"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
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
  ShapeHero,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
  AcornInAction,
  RelevanceFeedbackInAction,
  minicoilDemo,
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
  // The research rows added Dec 10 (PMM): code from the docs (content: researchCode), then the published results.
  const researchVisuals: Record<string, React.ReactNode> = {
    "relevance-feedback": <FlipVisual faces={[{ label: "Code", node: <QueryCode code={researchCode.relevanceFeedback} /> }, { label: "In action", node: <RelevanceFeedbackInAction /> }]} />,
    minicoil: <FlipVisual faces={[{ label: "Code", node: <CodePanel title="Python" code={researchCode.minicoil} language="python" className="w-[552px] max-w-full rounded-none border-0" /> }, { label: "In action", node: <ResultsDemo {...minicoilDemo} /> }]} />,
    acorn: <FlipVisual faces={[{ label: "Code", node: <QueryCode code={researchCode.acorn} title="POST /collections/online_store/points/query" /> }, { label: "In action", node: <AcornInAction /> }]} />,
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
        // Dec 10 (Neil): no Docker terminal on Blended, it drives open source over Cloud. Text only: the node-graph hero
        // proposal is off the page (Meina, Dec 10).
        layout={version === "blend" ? "centered" : "split"}
        visual={version === "blend" ? undefined : <CodePanel title="Terminal" code={runCommands} language="shell" className="w-[480px] max-w-full" />}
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
          <FeatureRows rows={[{ tag: searchShapes.tag, title: searchShapes.title, text: searchShapes.description, link: searchShapes.link, visual: <ShapeHero def={searchShapeUseCases} /> }]} />
          {/* (Meina, Dec 10): the engine's layers as tabs in one viewport, like the cloud page's stack. The stack stays put
              and the tab's layer lights up; Indexes flips to the HNSW walk on click. */}
          <FeatureTabs
            layout="top"
            header={{ title: engineCore.title, description: engineCore.description }}
            items={engineLayers.map((layer) => ({
              title: layer.title,
              text: `${layer.heading} ${layer.text}`,
              link: layer.link,
              links: layer.links,
              visual: layer.title === "Indexes" ? <FlipVisual auto={false} faces={[{ label: "Layers", node: <EngineLayers lit="Indexes" /> }, { label: "Graph", node: <HnswDiagram /> }]} /> : <EngineLayers lit={layer.title} />,
            }))}
          />
          <FeatureTabs
            header={{ title: buildingBlocks.title, description: buildingBlocks.description }}
            items={buildingBlocks.items.map((item) => ({ ...item, visual: blendTabVisuals[item.id!] }))}
          />
          <FeatureRows header={{ title: blendDeploy.title, description: blendDeploy.description }} rows={blendDeploy.rows.map((row) => ({ ...row, visual: <RunAnywhereDiagram /> }))} />
          {/* (PMM, Dec 10): research items as rows like Compression and PiPNN, so the index grid is gone. */}
          <FeatureRows header={{ title: blendResearch.title, description: blendResearch.description, action: blendResearch.action }} rows={blendResearch.rows.map((row, i) => ({ ...row, visual: researchVisuals[row.id!] ?? tabVisuals[i + 4] }))} />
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
