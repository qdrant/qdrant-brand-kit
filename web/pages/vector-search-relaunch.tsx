"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { builders, deployChooser } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { LAYERS, blendCta, blendDeploy, blendHero, blendHnsw, blendResearch, blendResults, buildingBlocks, engineCore, engineLayers, queryCode, searchShapes, searchShapeUseCases, engineTabs, eras, pillars, pillarsHero, research, runCommands, timelineHero, vectorBuilders, vectorCta, vectorHero } from "../content/vector-search-relaunch"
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
import { DeployStage } from "../visuals/diagrams/deploy-stage"
import { SearchStage } from "../visuals/diagrams/search-stage"
import { InferenceDiagram } from "../visuals/home"
import {
  CompressionInAction,
  FilterCode,
  FilterableHnsw3D,
  FlipVisual,
  GridstoreInAction,
  PipnnInAction,
  ResultsDemo,
  ShapeHero,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
  QueryCutInAction,
  RelevanceFeedbackTypes,
} from "../visuals/home-relaunch"
import { Page } from "../lib/page"

function QueryCode({ code, title = "POST /collections/products/points/query" }: { code: string; title?: string }) {
  return <CodePanel title={title} code={code} language="json" className="w-[552px] max-w-full rounded-none border-0" />
}

// DRAFT for review (PMM, 2026-12-04): the Vector Search Engine page (/qdrant-vector-database/), remocked after the
// Dec 4 thread (Neil: "repetitive with the homepage... go deeper on features... and single binary"). In order: the
// single binary (hero, with the docs' commands to run it), the research shipped in the engine (a timeline of real
// releases), each retrieval stage one level deeper than the home rows that link here, plus PiPNN index builds, then
// the API tools and a start. Cut from the first draft: the how-it-works cards, Deploy, and Stats, which the home page
// carries. Copy in content/vector-search-relaunch.ts.

// The Web UI shows only in the versions under review (the builders' tabs), and it brings the whole product library, so
// it loads only when one of them draws it (2026-12-15).
const WebUiLayer = React.lazy(() => import("../visuals/web-ui").then((m) => ({ default: m.WebUi })))
function WebUi() {
  return (
    <React.Suspense fallback={null}>
      <WebUiLayer />
    </React.Suspense>
  )
}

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
  // The research rows added Dec 10 (PMM): code from the docs (content: researchCode), then the published results.
  const researchVisuals: Record<string, React.ReactNode> = {
    // (Neil, Dec 11 Slack, via Meina): picked "Types" for relevance feedback and the "3D walk" for filterable HNSW;
    // the option switches are gone.
    "relevance-feedback": <RelevanceFeedbackTypes />,
    // (Neil, Dec 11): rows by id. Filterable HNSW shows how its extra links come about, in three panels (Meina); Gridstore shows its article's
    // published ingestion result.
    gridstore: <GridstoreInAction />,
    "query-cut": <QueryCutInAction />,
    "filterable-hnsw": <FilterableHnsw3D />,
    // (Meina, Dec 11): TurboQuant shows only its in-action face, no code.
    quantization: <CompressionInAction />,
    "index-building": tabVisuals[5],
  }
  const builderVisuals = [
    <CodePanel key="code" title={builders.tabs[0]?.file} // Dec 10 (Neil): a Qdrant Cloud connection here, not a local server; the home page keeps the shared snippet.
      code={(builders.tabs[0]?.code ?? "").replace('QdrantClient(url="http://localhost:6333")', 'QdrantClient(url="https://your-cluster.cloud.qdrant.io:6333", api_key="YOUR_API_KEY")')} language="python" className="w-[552px] max-w-full rounded-none border-0" />,
    <WebUi key="web-ui" />,
    <InferenceDiagram key="inference" />,
  ]
  return (
    <Page>
      <Navbar sticky menus={menus} {...navActions} />
      {/* The hero's dust shape, its own on the website (design lead, 2026-12-14). Swell: one low wave along the section's lower third. */}
      <Hero pattern={["flow-swell-dust"]}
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
            />
          </>
        )
      })()}
      {version === "blend" && (
        <>
          {/* Dec 10, 3pm review (Neil): viewport by viewport. The shapes, the engine, the features on its index, where it
              runs, research, then customers and a start. */}
          <FeatureRows rows={[{ tag: searchShapes.tag, title: searchShapes.title, text: searchShapes.description, link: searchShapes.link, visual: <ShapeHero def={searchShapeUseCases} /> }]} />
          {/* (Meina, Dec 10): the engine's layer stack on the left is the navigation, lit on the current layer and
              advancing on its own until clicked; the layer's heading, text and links on the right. */}
          <FeatureTabs
            layout="stack"
            autoplay={7500}
            header={{ title: engineCore.title, description: engineCore.description }}
            // (Neil, Dec 11 Slack): "show an arrow up ... increasing abstraction": the stack's axis arrow (proposal)
            axis={engineCore.axis}
            items={engineLayers.map((layer) => {
              const row = LAYERS.find((l) => l.name === layer.title)
              return { tag: layer.title, icon: row?.icon, detail: row?.detail, title: layer.heading, text: layer.text, link: layer.link }
            })}
          />
          {/* (Neil, Dec 10 3pm): HNSW at the core, the search features built on it, as tabs across the top in one
              viewport, the cloud page's pattern; the HNSW walk is the stage each tab changes (Meina, Dec 10).
              (Meina, Dec 10, approved): one story that zooms inward from the index to one result (search-stage.tsx), with
              no view toggle and no Code view; the Filtered frame plays the pre- and post-filtering concept, then the walk. */}
          {/* (Neil, Dec 11): HNSW on its own before the tabs, its stage opening on the HNSW frame; the tabs are the
              features built on it, with no autoplay and a Next link (proposal), the stage one frame on from the HNSW. */}
          <FeatureRows rows={[{ tag: blendHnsw.tag, title: blendHnsw.title, text: blendHnsw.text, link: blendHnsw.link, visual: <SearchStage active={0} /> }]} />
          <FeatureTabs
            layout="top"
            header={{ title: buildingBlocks.title, description: buildingBlocks.description, layout: "split-top" }}
            items={buildingBlocks.items}
            // (Neil, Dec 11 Slack, last round): autoplay again now that HNSW is its own section, "with a very slow
            // timer". 14 s a tab, its progress line filling like every tab's; it pauses on hover and stops once the reader picks a tab.
            autoplay={14000}
            stage={(active) => <SearchStage active={active + 1} />}
          />
          {/* (Neil, Dec 10): deployment in one viewport for the platform team. (Meina, Dec 10): its points as vertical
              tabs that rotate beside one deploy stage, a layer per tab (proposal for the design lead).
              (Meina, Dec 10, approved): the rest frame holds about 4 s first, then the first tab lights up and the autoplay
              starts; the stage's REST matches. */}
          <FeatureTabs
            layout="vertical"
            next
            autoplay={7500}
            autoplayDelay={3000}
            header={blendDeploy.header}
            items={blendDeploy.items}
            stage={(active) => <DeployStage active={active} />}
          />
          {/* (Meina, Dec 10): the research items as named tabs in one viewport, each tag a tab, the HNSW section's pattern:
              the active item's text on the left, its visual on the right. No autoplay. */}
          {(() => {
            const items = blendResearch.rows.map((row) => ({ ...row, visual: researchVisuals[row.id!] }))
            return <FeatureTabs layout="top" autoplay={14000} visual={items[1]?.visual} header={{ title: blendResearch.title, description: blendResearch.description, action: blendResearch.action, layout: "action-top" }} items={items} />
          })()}
          {/* (Neil, Dec 11 Slack): "maybe point to 'Read all case studies' at the bottom": the link right of the title. */}
          <CaseStudies header={{ title: blendResults.title, action: blendResults.action, layout: blendResults.layout }} items={blendResults.items} />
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
      {version !== "blend" && (
        <FeatureTabs
          layout="top"
          header={{ title: vectorBuilders.title, description: vectorBuilders.description }}
          items={vectorBuilders.items.map((item, i) => ({ ...item, visual: builderVisuals[i], visualFrame: i === 1 ? ("none" as const) : undefined }))}
        />
      )}
      <Cta layout="closing" beam={version === "blend"} {...(version === "blend" ? blendCta : vectorCta)} />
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
    </Page>
  )
}
