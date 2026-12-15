import {
  edgeCta,
  edgeDemos,
  edgeFaq,
  edgeHardware,
  edgeHero,
  edgeOnDevice,
  edgeSteps,
  edgeSync,
  edgeWhy,
} from "../content/edge"
import { footer, menus, navActions } from "../content/site"
import { Carousel, CarouselContent, CarouselItem } from "@qdrant/design-system/components/ui/carousel"
import { ArrowLink } from "../lib/arrow-link"
import { CarouselButtons } from "../lib/card-slider"
import { FeatureTag } from "../lib/feature-parts"
import { Plate } from "../lib/plate"
import { Section } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import { heading, type } from "../lib/type"
import { CodePanel } from "../lib/code-panel"
import { CodeTabs } from "../lib/code-tabs"
import { Cta } from "../sections/cta"
import { Faq } from "../sections/faq"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { FeatureTabs } from "../sections/feature-tabs"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Steps } from "../sections/steps"
import {
  EdgeAnalyzeCard,
  EdgeBackupCard,
  EdgeFacetDiagram,
  EdgeIndexCard,
  EdgeSyncCard,
  MissionControlCover,
  SentinelCover,
  SmartGlassesCover,
  VisualSearchCover,
} from "../visuals/edge"
import { Page } from "../lib/page"

// The Qdrant Edge page of qdrant.tech (/edge/, read 2026-11-26), built from the section library like the home page
// (design lead, 2026-11-26): its copy from content/edge.ts, word for word, its code as the site has it, and the demos'
// footage and the cards' images redrawn (web/visuals/edge.tsx).
export function EdgePage() {
  const covers = [
    <MissionControlCover key="mc" />,
    <SmartGlassesCover key="sg" />,
    <SentinelCover key="se" />,
    <VisualSearchCover key="vs" />,
  ]
  const syncVisuals = [
    <EdgeIndexCard key="index" />,
    <EdgeBackupCard key="backup" />,
    <EdgeAnalyzeCard key="analyze" />,
    <EdgeSyncCard key="sync" />,
  ]
  const onDeviceVisuals = [
    <CodePanel
      key="fastembed"
      title="python"
      code={edgeOnDevice.code[0] ?? ""}
      language="python"
      className="w-[552px] max-w-full rounded-none border-0"
    />,
    <CodePanel
      key="bm25"
      title="python"
      code={edgeOnDevice.code[1] ?? ""}
      language="python"
      className="w-[552px] max-w-full rounded-none border-0"
    />,
    <EdgeFacetDiagram key="facets" />,
  ]
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* The hero's dust shape, its own on the website (design lead, 2026-12-14). Helix: two strands twisting across the section, behind the text and the code. */}
      <Hero pattern={["flow-helix-dust"]}
        layout="split"
        kicker={edgeHero.kicker}
        title={edgeHero.title}
        description={edgeHero.description}
        primary={edgeHero.primary}
        secondary={edgeHero.secondary}
        note={edgeHero.note}
        visual={
          <CodePanel
            title="python"
            code={edgeHero.code}
            language="python"
            className="w-[552px] max-w-full rounded-none border-0"
          />
        }
      />
      {/* Proposal (PMM, 2026-12-09, from the 1:1 with Daniel): the demos one at a time in a carousel, in place of
          the two-by-two grid, so the section takes one card's height. Needs the design lead's ok. */}
      <Section>
        {/* The heading sits inside the carousel so its arrows can sit in it, on its right (design lead, 2026-12-14). */}
        <Carousel opts={{ loop: true }} className="flex flex-col gap-12">
          <SectionHeader
            kicker={edgeDemos.kicker}
            title={edgeDemos.title}
            description={edgeDemos.description}
            layout="action"
            actions={<CarouselButtons label="demo" />}
          />
          <CarouselContent>
            {edgeDemos.items.map((item, i) => (
              <CarouselItem key={item.title}>
                <Plate className="grid items-center gap-8 rounded-xl p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <div className="aspect-video overflow-hidden rounded-lg border border-(--web-line)">{covers[i]}</div>
                  <div className="flex flex-col items-start gap-3">
                    <FeatureTag tag={item.tag} />
                    <h3 className={heading.card}>{item.title}</h3>
                    {item.text && <p className={type.small}>{item.text}</p>}
                    <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
                      {item.links?.map((l) => (
                        <ArrowLink key={l.href} href={l.href} className="text-sm">
                          {l.label}
                        </ArrowLink>
                      ))}
                    </div>
                  </div>
                </Plate>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </Section>
      <FeatureGrid
        header={{ title: edgeWhy.title, action: edgeWhy.action }}
        items={edgeWhy.items}
        columns={3}
        appearance="cells"
        marker="icon"
        tones="mixed"
      />
      <FeatureGrid
        header={{
          kicker: edgeSync.kicker,
          title: edgeSync.title,
          description: edgeSync.description,
        }}
        items={edgeSync.items.map((item, i) => ({
          ...item,
          cover: syncVisuals[i],
        }))}
        columns={4}
        appearance="cards"
        marker="none"
      />
      <Steps
        layout="row"
        header={{
          kicker: edgeSteps.kicker,
          title: edgeSteps.title,
          description: edgeSteps.description,
          action: edgeSteps.action,
        }}
        // Proposal (PMM, 2026-12-09): icons in place of 01, 02, 03, the Steps section's icon flow.
        steps={edgeSteps.steps.map((step, i) => ({ ...step, icon: ["HardDrive", "Search", "RefreshCw"][i] }))}
      />
      <FeatureTabs
        header={{
          kicker: edgeOnDevice.kicker,
          title: edgeOnDevice.title,
          description: edgeOnDevice.description,
        }}
        items={edgeOnDevice.items.map((item, i) => ({
          ...item,
          visual: onDeviceVisuals[i],
        }))}
      />
      <FeatureRows
        rows={[
          {
            tag: edgeHardware.kicker,
            title: edgeHardware.title,
            points: edgeHardware.items.map((item) => ({
              label: item.title,
              text: item.text ?? "",
            })),
            link: edgeHardware.action,
            visual: (
              <CodeTabs
                className="w-[552px] max-w-full"
                tabs={edgeHardware.tabs.map((t) => ({
                  label: t.label,
                  code: t.code,
                  language: t.label === "Python" ? "python" : "text",
                }))}
              />
            ),
          },
        ]}
      />
      <Faq
        layout="split"
        header={{ title: edgeFaq.title }}
        items={edgeFaq.items}
      />
      <Cta layout="closing" {...edgeCta} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
