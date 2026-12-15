import { lpStart, type LpPageContent } from "../content/lp"
import { footer, navActions } from "../content/site"
import { Cta } from "../sections/cta"
import * as React from "react"

import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Steps } from "../sections/steps"
import type { StyledId } from "../visuals/diagrams/styled"
import { LpDiagram } from "../visuals/lp"
import { Page } from "../lib/page"

// Each live diagram (a PNG on qdrant.tech) as the kit's diagram that shows the same mechanism, reused from the home
// page's set (visuals/diagrams/styled, each checked against the docs there). The live figure, by its alt text:
//   ai, ai-retrieval, generative: a filtered retrieval step hands ranked chunks to the LLM (rag)
//   ai-agents: an agent stores and finds memories in Qdrant (agent-memory)
//   general-search: keyword and vector rankings fused in one request (hybrid)
//   semantic: two phrasings land next to each other as embeddings (projector)
//   benchmarks-comparison: throughput read at the same precision (benchmark)
//   similarity, indexing, general-vector-database: a search walking the HNSW graph with the filter inside (filtered-route)
//   open-source, rust, full-text-search: drawn for these pages (deploy-targets, rust-client, fulltext)
//   elasticsearch, turbopuffer: their filtered hybrid section (hybrid); lancedb: its filter section (filtered-route)
const lpDiagrams: Record<string, StyledId> = {
  ai: "rag",
  "ai-agents": "agent-memory",
  "ai-retrieval": "rag",
  "general-search": "hybrid",
  semantic: "projector",
  "benchmarks-comparison": "benchmark",
  similarity: "filtered-route",
  indexing: "filtered-route",
  generative: "rag",
  "general-vector-database": "filtered-route",
  "open-source": "deploy-targets",
  rust: "rust-client",
  "full-text-search": "fulltext",
  elasticsearch: "hybrid",
  lancedb: "filtered-route",
  turbopuffer: "hybrid",
}

// One template for every paid landing page (/lp/<ad group>/), built from the section library (Dec 10 meeting: PMM
// reskins the ad landing pages in the new kit). The paid header is the navbar with no menus: logo, Log in, Start Free.
// Copy comes from content/lp.ts, word for word; one ask per page (Start Free).
export function LpPage({ page }: { page: LpPageContent }) {
  return (
    <Page>
      <Navbar login={navActions.login} start={lpStart} />
      {/* No dust behind the hero: a page people come to for a task (pricing, security, forms, directories) stays plain (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" kicker={page.hero.kicker} title={page.hero.title} description={page.hero.description} primary={lpStart} />
      {page.sections.map((s) => {
        if (s.kind === "steps")
          return <Steps key={s.title} layout="row" header={{ kicker: s.kicker, title: s.title }} steps={s.steps} />
        if (s.kind === "results")
          return (
            <FeatureGrid
              key={s.title}
              header={{ kicker: s.kicker, title: s.title }}
              items={s.items}
              columns={s.items.length >= 3 ? 3 : 2}
              appearance="cards"
              marker="none"
            />
          )
        const diagram = s.imageAlt ? lpDiagrams[page.slug] : undefined
        // A section with a diagram is a row: its text and cards beside the diagram, the case study under it.
        if (diagram)
          return (
            <React.Fragment key={s.id}>
              <FeatureRows
                rows={[
                  {
                    tag: s.kicker,
                    title: s.title,
                    text: s.description,
                    points: s.items.map((i) => ({ label: i.title, text: i.text, icon: i.icon })),
                    visual: <LpDiagram id={diagram} />,
                  },
                ]}
              />
              {s.callout && (
                <FeatureGrid
                  items={[{ title: s.callout.company, text: s.callout.text, link: s.callout.link, wide: true }]}
                  columns={2}
                  appearance="cards"
                  marker="none"
                />
              )}
            </React.Fragment>
          )
        // A case study callout closes its section as a wide card under the others.
        const items = [
          ...s.items,
          ...(s.callout ? [{ title: s.callout.company, text: s.callout.text, link: s.callout.link, wide: true }] : []),
        ]
        return (
          <FeatureGrid
            key={s.id}
            header={{ kicker: s.kicker, title: s.title, description: s.description }}
            items={items}
            columns={s.items.length === 4 ? 4 : s.items.length === 3 ? 3 : 2}
            appearance="cards"
            marker={items.some((i) => "icon" in i && i.icon) ? "icon" : "none"}
          />
        )
      })}
      <Faq layout="split" header={{ title: page.faq.title }} items={page.faq.items} />
      {/* No globe: the minimal footer has no cards to hide its lower half (sections/cta.tsx, visual). */}
      <Cta layout="closing" title={page.cta.title} description={page.cta.description} primary={lpStart} visual={null} />
      <Footer variant="minimal" {...footer} />
    </Page>
  )
}
