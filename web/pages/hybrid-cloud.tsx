import { hybridFaq } from "../content/conversion"
import {
  hybridCta,
  hybridFeatures,
  hybridFit,
  hybridHero,
  hybridResults,
  hybridSetup,
} from "../content/hybrid-cloud"
import { hybridArchitecture } from "../content/platform"
import { hybridSteps } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { ArchitectureDiagram } from "../sections/architecture-diagram"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { Steps } from "../sections/steps"
import {
  HybridAgenticDiagram,
  HybridConsoleCard,
} from "../visuals/hybrid-cloud"
import { Page } from "../lib/page"

// The Qdrant Hybrid Cloud page of qdrant.tech (/hybrid-cloud/, read 2026-11-26), built from the section library like
// the home page (design lead, 2026-11-26): its copy from content/hybrid-cloud.ts and the Hybrid Cloud content the
// library already had, word for word, and its images redrawn (web/visuals/hybrid-cloud.tsx). The large card is a
// wide card with its console beside the text, the three small ones under it.
export function HybridCloudPage() {
  return (
    // Qdrant's parts in the diagrams are indigo, not amaranth; only Qdrant's brandmark stays amaranth (design lead,
    // 2026-12-15; web.css, [data-web-diagram-accent]).
    <Page data-web-diagram-accent="indigo">
      <Navbar menus={menus} {...navActions} />
      {/* Daniel (2026-12-10): the console screen was a lot to take in above the fold, so the hero is text only, and the
          sections follow his order: why, how it connects, what you get, getting started, customers, FAQ. */}
      {/* The hero's dust shape, its own on the website (design lead, 2026-12-14). Infinity: two loops joined, your environment and Qdrant's. */}
      <Hero pattern={["flow-infinity-dust"]} layout="centered" {...hybridHero} />
      <FeatureGrid
        header={{
          kicker: hybridFeatures.kicker,
          title: hybridFeatures.title,
          description: hybridFeatures.description,
          // The paragraph on the right of the heading (design lead, 2026-12-15).
          layout: "split",
        }}
        items={[
          {
            ...hybridFeatures.large,
            wide: true,
            // On the page, not a card (design lead, 2026-12-15).
            plain: true,
            visual: <HybridConsoleCard />,
          },
          ...hybridFeatures.small,
        ]}
        columns={3}
        appearance="cards"
        marker="icon"
      />
      {/* Proposal (PMM, 2026-12-09, from the 1:1 with Daniel): the architecture before the setup steps, since the
          steps alone don't show how the two planes connect. The section and its content are the library's own
          (registry/architecture-diagram); the title differs from the card above so the page says it once. */}
      <ArchitectureDiagram
        layout="hybrid"
        {...hybridArchitecture}
        header={{
          ...hybridArchitecture.header,
          title: "How Your Cluster Connects to Qdrant Cloud",
          // The library's description repeats the hero's trust line; this one describes the picture, from its legend.
          description:
            "The Cloud Agent in your cluster opens outbound connections to Qdrant Cloud, and your data plane stays in your Kubernetes cluster.",
        }}
      />
      <FeatureRows
        rows={[{ ...hybridFit, visual: <HybridAgenticDiagram /> }]}
      />
      <Steps
        layout="row"
        header={{
          kicker: hybridSteps.kicker,
          title: hybridSteps.title,
          description: hybridSetup.description,
          action: hybridSetup.secondary,
          // The paragraph and the button on the right of the heading (design lead, 2026-12-15).
          layout: "split",
        }}
        // Proposal (PMM, 2026-12-09): icons in place of 01, 02, 03, as the FPO design registry's icon flow does.
        steps={hybridSteps.steps.map((step, i) => ({ ...step, icon: ["MonitorCog", "Terminal", "Boxes"][i] }))}
      />
      <Stats layout="cards" header={{ title: hybridResults.title }} items={hybridResults.cards} />
      <Faq
        layout="split"
        header={{ title: hybridFaq.title }}
        items={hybridFaq.items}
      />
      <Cta layout="closing" {...hybridCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
