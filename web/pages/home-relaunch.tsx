"use client"

import { cn } from "@qdrant/design-system/lib/utils"
import {
  relaunchCta,
  relaunchDeploy,
  relaunchEnterprise,
  relaunchHero,
  relaunchLogos,
  relaunchQuotes,
  relaunchResults,
  relaunchWhy,
} from "../content/home-relaunch"
import { type Menu, footer, menus, navActions } from "../content/site"
import { Bento } from "../sections/bento"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { TurboQuantRotate } from "../visuals/diagrams/turboquant-rotate"
import { ZoneGlobe } from "../visuals/zone-globe"
import { ZoneGlobePolygon } from "../visuals/zone-globe-polygon"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { Testimonials } from "../sections/testimonials"
import {
  FilteringDiagram,
  HybridDiagram,
  MultivectorDiagram,
  RerankDiagram,
} from "../visuals/home"
import { ComplianceDiagram, MonitoringDiagram, SsoDiagram, TenantsDiagram } from "../visuals/home-bento-diagrams"
import {
  ComplianceBadgesAll,
  MonitoringSteps,
  SsoProviders,
  TenantKeys,
  CompressionInAction,
  DownloadsCounter,
  FilterCode,
  FlipVisual,
  GitHubStars,
  ResultsDemo,
  ShapeHero,
  filterDemo,
  hybridDemo,
  multivectorDemo,
  rerankDemo,
} from "../visuals/home-relaunch"
import { type LedPlanetId, PlanetMoment } from "../visuals/moments"
import { DustPlanet } from "../visuals/dust-planet"
import { VectorGlobe } from "../visuals/vector-globe"
import { HeaderCells } from "../lib/header-cell"

// DRAFT for review (PMM, 2026-12-04): the home page for the Dec 14 relaunch, remocked from the Homepage Brief review
// (Neil, Daniel, Meina, Dec 3) and Meina and Daniel's 1:1 (Dec 3). Copy from content/home-relaunch.ts (not site copy).
// - Hero: a coded hexagon that reshapes as it tunes (no static diagram, no planet), bare over the muted Hex parts
//   pattern, with the light beam on the agent prompt (Neil, Dec 4).
// - Why Qdrant: five rows, compression last, each visual flipping between code or concept and results in action, on
//   click by default (Neil, Dec 4: the flipping was too much); "Flips: Auto" keeps the first version as the backup.
// - Order (Neil): Deploy, then Enterprise above the two proof sections (results, then quotes), then Get Started.
//   Performance and Builders are cut for now.
// Home A in the studio's Visuals (2026-12-10): without the options bar, set to its defaults (the shape H1, plain
// logos, flips on click), and without the Hex parts pattern behind the Why Qdrant heading; the hero has the Space
// pattern instead.

// Serverless goes from Waitlist to Beta on Dec 15.
const relaunchMenus: Menu[] = menus.map((menu) =>
  menu.groups
    ? {
        ...menu,
        groups: menu.groups.map((g) => ({
          ...g,
          items: g.items.map((item) =>
            item.tag === "Waitlist" ? { ...item, tag: "Beta" } : item
          ),
        })),
      }
    : menu
)
const relaunchFooter = {
  ...footer,
  columns: footer.columns.map((c) => ({
    ...c,
    links: c.links.map((l) => ({
      ...l,
      label: l.label.replace("(Waitlist)", "(Beta)"),
    })),
  })),
  // The status page's link beside the copyright, with Qdrant's live status (design lead, 2026-12-12; lib/status-link.tsx).
  status: { href: "https://status.qdrant.io/" },
}

// heroPattern: the hero's background, Space with the indigo horizon by default (Home A); Home C passes Space with the
// haze (design lead, 2026-12-10), Home D the twinkling LED wall (twinkle-dots, design lead, 2026-12-11).
// heroInteractive: Home A's trials, only there for now: the choices below marked Home A (the proof points were centered
// under the hero until the design lead put them back on the left, 2026-12-11). The hero chart's interactive version (ShapeHero `interactive`) is on both homes since
// 2026-12-11.
// bandPattern, ctaPattern: the backgrounds of the Why band and the closing call to action. Home A and D: the twinkling
// LED wall in the band; Space with the indigo horizon in the CTA on Home A, the LED wall on Home D. Home C: nothing in
// the band and its hero's Space, haze in the CTA, in the hero's indigo and inside the rails (design lead, 2026-12-11;
// teal in the CTA before). No background behind the Enterprise bento on any home (design lead, 2026-12-11; Space, glow
// under glass cards on Home A and the haze on Home C, tried that day).
export function HomeRelaunchPage({
  heroPattern = "space-horizon",
  heroInteractive = false,
  heroChartBare = false,
  ledPattern = "twinkle-dots",
  bandPattern = [ledPattern],
  ctaPattern = heroInteractive ? ["space-horizon"] : undefined,
  footerWordmark,
  headerCells = false,
  moments,
  ctaPlanet,
  logoPattern = ledPattern,
  quotesContrast = false,
  securityPattern = heroPattern,
  cellPattern = ledPattern,
  ctaVisual,
  ctaWhole = false,
  bentoLook = "polygon",
  quoteWithResults = false,
}: {
  heroPattern?: string
  heroInteractive?: boolean
  // The hero chart with no glass cube behind it, the hero's pattern passing behind it (Home E, design lead, 2026-12-12).
  heroChartBare?: boolean
  // ledPattern: the page's LED wall, in the band and behind the indigo testimonial's logo; Home D's in the three main
  // colors (twinkle-dots-color, design lead, 2026-12-11). The footer's wordmark wall keeps its own.
  ledPattern?: string
  bandPattern?: string[]
  ctaPattern?: string[]
  // footerWordmark: the ruled footer's wordmark band (Footer's wordmark); a faint gradient on Home C (design lead,
  // 2026-12-11).
  footerWordmark?: "dots" | "fade" | "dust" | "none"
  // headerCells: every section's title in a cell from rail to rail over the page's LED wall, 64px above and under it,
  // with a line at its bottom (lib/header-cell.tsx; Home D, design lead, 2026-12-11, exploring).
  headerCells?: boolean
  // Visual moments (visuals/moments.tsx, design lead, 2026-12-11): supporting graphics, sparse, never over text or a
  // diagram. Home D: the LED Earth and its satellite in the CTA in place of the vector globe. Its LED planets beside the Why band,
  // Deploy and the results, Home A's polygon objects and Home E's dither characters were taken out (design lead,
  // 2026-12-11).
  moments?: "planets"
  // The planet in the closing call to action, where Home A has the vector globe, in the same place (Home C's haze
  // planet, design lead, 2026-12-12). Home D's LED Earth comes with its moments.
  ctaPlanet?: LedPlanetId
  // The background behind the lead testimonial's logo: the page's LED wall, or on Home C Space, its star field on the
  // page's dark, as in its hero, with no haze (design lead, 2026-12-12; Space, haze, its hero's, and Space over the
  // box's indigo, earlier that day).
  logoPattern?: string
  // The lead testimonial flat, in one low-contrast indigo in each theme (Home C, design lead, 2026-12-12).
  quotesContrast?: boolean
  // A pattern at the top of the enterprise bento's Security tile, behind its providers, faded out before its heading:
  // the hero's own by default, so the hero's background shows again down the page (Homes A, D and E, design lead,
  // 2026-12-12); Home C passes Depth haze (design lead, 2026-12-12), and Home B "" for none, its providers drawn as a
  // diagram on the plain card (design lead, 2026-12-12).
  securityPattern?: string
  // The pattern in the section titles' cells (headerCells), the page's LED wall by default; "" for the cells with no
  // pattern (Home E, design lead, 2026-12-12). logoPattern "" likewise leaves the testimonial's logo box plain.
  cellPattern?: string
  // "none": no globe or planet in the closing call to action, its background the visual (Home E's vector orbit,
  // design lead, 2026-12-12). "dust-planet": the vector planet in the Planet ring's dust where Home A has its vector
  // globe, the text aligned left as on Home A (Home E, design lead, 2026-12-12).
  ctaVisual?: "none" | "dust-planet"
  // The closing call to action's globe whole (the home, design lead, 2026-12-14: a polygon object is never cut off; parts
  // of it may hide behind cards): 20% smaller than Home A's, 640px, its sphere about 10px inside the footer card's side so its
  // lower half stays behind the card, its middle on the section's bottom so the footer's top edge crosses it at its half, and nothing
  // clips it, its lower half behind the footer's cards (web.css, .web-cta-whole).
  ctaWhole?: boolean
  // The Enterprise bento's small visuals: in Home A's polygon style, or drawn with the diagram system (Home B, design
  // lead, 2026-12-12; in dust, then in the diagrams' colors on the same HTML parts, earlier that day;
  // visuals/home-bento-diagrams.tsx), where its Resilience globe stays in dust, the particles of the hero flow and the
  // CTA planet.
  bentoLook?: "polygon" | "diagram"
  // The lead quote (the Telekom indigo card) as part of the results section: no space of its own between them, the
  // cards' gap under the result cards, as one more card under the results heading (the home, design lead, 2026-12-14).
  quoteWithResults?: boolean
} = {}) {
  // Every diagram card in the feature rows the same height from lg, each centered in it, and the square compression
  // diagram set to that height (design lead, 2026-12-10, Home A; on every home since 2026-12-11, when Home C kept each
  // card's own height before). 368px under the tabs, and the Filtering, Multivector, Rerank and compression diagrams
  // drawn in a frame that tall, so the rows sit closer to their text's height (design lead, 2026-12-11; 420px, the
  // Filtering diagram's own height, before). The drawings lay themselves out in the shorter frame.
  const DIAGRAM_ASPECT = "552 / 368"
  const flipHeight = 368
  const whyVisuals = [
    <FlipVisual
      auto={false}
      height={flipHeight}
      key="filter"
      faces={[
        { label: "Concept", node: <FilteringDiagram aspect={DIAGRAM_ASPECT} /> },
        { label: "Code", node: <FilterCode /> },
        { label: "In action", node: <ResultsDemo {...filterDemo} /> },
      ]}
    />,
    <FlipVisual
      auto={false}
      height={flipHeight}
      key="hybrid"
      faces={[
        { label: "Concept", node: <HybridDiagram /> },
        { label: "In action", node: <ResultsDemo {...hybridDemo} /> },
      ]}
    />,
    <FlipVisual
      auto={false}
      height={flipHeight}
      key="multivector"
      faces={[
        { label: "Concept", node: <MultivectorDiagram aspect={DIAGRAM_ASPECT} /> },
        { label: "In action", node: <ResultsDemo {...multivectorDemo} /> },
      ]}
    />,
    <FlipVisual
      auto={false}
      height={flipHeight}
      key="rerank"
      faces={[
        { label: "Concept", node: <RerankDiagram aspect={DIAGRAM_ASPECT} /> },
        { label: "In action", node: <ResultsDemo {...rerankDemo} /> },
      ]}
    />,
    <FlipVisual
      auto={false}
      height={flipHeight}
      key="compression"
      faces={[
        { label: "Concept", node: <TurboQuantRotate aspect={DIAGRAM_ASPECT} /> },
        { label: "In action", node: <CompressionInAction /> },
      ]}
    />,
  ]

  return (
    <main
      data-web
      data-context="marketing"
      // The rails 40px from the content on wide screens, on every home (web.css; design lead, 2026-12-10 on Home A,
      // 2026-12-11 on Home C too).
      data-web-rails="wide"
      className="bg-background text-foreground"
    >
      <HeaderCells pattern={headerCells ? [cellPattern].filter(Boolean) : undefined}>
        <Navbar sticky menus={relaunchMenus} {...navActions} />
        <Hero
          layout="split"
          // Space with an indigo horizon at the bottom, from the design lead's reference (2026-12-10), so the content
          // above stays clear; the stars thin out where the content sits. Home C swaps the horizon for the haze.
          pattern={[heroPattern]}
          {...relaunchHero}
          trust={relaunchHero.trust.map((t, i) =>
            i === 0
              ? { ...t, node: <GitHubStars /> }
              : i === 1
                ? { ...t, node: <DownloadsCounter /> }
                : t
          )}
          beam="prompt"
          // The interactive chart on both homes: the three.js cube, its pulse, the glass frame, the framed tabs and the
          // code window (design lead, 2026-12-11; Home A only before).
          visual={<ShapeHero shape="hexagon" interactive bare={heroChartBare} />}
          visualFrame="none"
          // Home C's spacing on every home (design lead, 2026-12-11): from lg, 40px above the hero's content and 72px under
          // it, so the customer logos under it come up into the first screen, and the proof points from the left, 48px
          // apart. Home A and D had 40px under it and 64px between the proof points (centered until earlier that day),
          // and before that day 64px then 56px above, 44px and 80px under, and 120px above.
          className="lg:py-0 lg:pt-10 lg:pb-18"
        />
        <LogoCloud layout="grid" logos={relaunchLogos} />
        <FeatureRows
          header={{ title: relaunchWhy.title }}
          closing={relaunchWhy.closing}
          // No card: the heading on the left, its line and button on the right, over the LED wall with LEDs twinkling at
          // random (design lead, 2026-12-10, Home A; Home D too; Home C with none since 2026-12-11, the vector planet's
          // own ring before).
          closingLayout={headerCells ? "cell" : "band"}
          headerPattern={bandPattern}
          rows={relaunchWhy.rows.map((row, i) => ({
            ...row,
            visual: whyVisuals[i],
          }))}
        />
        <FeatureGrid
          header={{ title: relaunchDeploy.title }}
          items={relaunchDeploy.items}
          columns={3}
          // Cells, between the diagrams' cards and the Enterprise tiles (design lead, 2026-12-11: cards and cells alternate
          // down a page; Home A first, Home C the same day).
          appearance="cells"
          marker="icon"
          tones="mixed"
        />
        <Bento
          compact
          header={{
            title: relaunchEnterprise.title,
            description: relaunchEnterprise.description,
            action: relaunchEnterprise.action,
          }}
          // The SSO providers on an arc at the tile's top, its text at the bottom (design lead, 2026-12-11); on Home A
          // the arc is a bridge's truss in the polygon style (design lead, 2026-12-12).
          list={{ ...relaunchEnterprise.security, visual: bentoLook === "diagram" ? <SsoDiagram /> : <SsoProviders bridge={heroInteractive} />, visualFirst: true, pattern: securityPattern, patternHold: securityPattern === heroPattern || securityPattern === "space-horizon" ? 60 : undefined }}
          tiles={relaunchEnterprise.tiles.map((tile, i) => ({
            ...tile,
            visual: [
              bentoLook === "diagram" ? <TenantsDiagram key="tenants" /> : <TenantKeys key="tenants" />,
              // Home A: an indigo glow in its top-right corner, to balance the Security tile's (design lead, 2026-12-12).
              bentoLook === "diagram" ? (
                <ComplianceDiagram key="compliance" />
              ) : (
                <ComplianceBadgesAll key="compliance" glow={heroInteractive} />
              ),
              bentoLook === "diagram" ? (
                <MonitoringDiagram key="monitoring" />
              ) : (
                <MonitoringSteps key="monitoring" deep={heroInteractive} />
              ),
              // Home A's polygon style (heroInteractive, Home A's trials): the zones on a large mesh globe cut by the
              // tile's top and sides (design lead, 2026-12-12); the dotted globe on the other homes.
              heroInteractive ? (
                <ZoneGlobePolygon key="zones" look={bentoLook === "diagram" ? "dust" : "mesh"} />
              ) : (
                <div key="zones" className="mx-auto w-32 max-w-full">
                  <ZoneGlobe />
                </div>
              ),
            ][i],
          }))}
        />
        {/* The results as cards in a row that slides, three in view, with arrow buttons on the heading's right, between
            the Enterprise tiles and the testimonials' cards, on every home (design lead, 2026-12-12: Home E's and Home B's
            first; in cells on the others before, design lead, 2026-12-11). */}
        <Stats
          layout="slider"
          header={{ title: relaunchResults.title }}
          items={relaunchResults.cards}
          className={quoteWithResults ? "web-quote-with-results" : undefined}
        />
        {/* The lead quote in the indigo card, on every home (design lead, 2026-12-12: Home C like Home A and D; a plain
            card on Home C before), the logo on the LED wall, or on Home C on Space's star field. */}
        <Testimonials
          layout="lead"
          lead="indigo"
          ledPattern={logoPattern}
          logoSurface={logoPattern === "space" ? "page" : "tint"}
          contrast={quotesContrast}
          quotes={relaunchQuotes}
        />
      </HeaderCells>
      {/* Home A: Space with the indigo horizon, the hero's background, inside the CTA's rails, sized to it, and the vector
          globe on the right with the text aligned left (design lead, 2026-12-10). Home D has its hero's LED wall there
          too, and Home C Space, haze in teal (design lead, 2026-12-11). */}
      <Cta
        layout="centered"
        framePattern={ctaPattern}
        // Home E: the planet isn't cropped at the rails, only at the screen's sides and the section's top and bottom, so
        // more of it shows; the section keeps its height (web.css, .web-cta-full; design lead, 2026-12-12).
        className={ctaVisual === "dust-planet" ? "web-cta-full" : ctaWhole ? "web-cta-whole" : undefined}
        visual={
          ctaVisual === "none" ? undefined : ctaVisual === "dust-planet" ? (
            // Home E: the dust planet in the CTA's right corner, where Home A has its globe: the sphere about 390px
            // across, its ring running past the rails' right side, in a 1000px by 700px box. 25% larger than first
            // placed, grown toward the bottom right with its top-left edge where it was (its center 39px under the
            // section's middle height and 127px inside the rails' right side; design lead, 2026-12-12: at least 20%
            // larger; 310px across, centered at the middle height, 200px inside, before; centered like the globe, most
            // of it below the section, earlier that day).
            <DustPlanet className="absolute top-[calc(50%+39px)] right-0 h-[700px] w-[1000px] max-w-none translate-x-[373px] -translate-y-1/2" />
          ) : ctaPlanet || moments === "planets" ? (
            // Home D: the LED Earth, with its satellite, where Home A has the vector globe, as large, cropped the same
            // way (design lead, 2026-12-11; an LED gas giant before), its box 1200px wide and 800px tall so the satellite's
            // orbit, wider than the globe, isn't cut at the box's sides; the sphere keeps its size, set by the height, and
            // its center the same place (design lead, 2026-12-12). Home C: its haze planet, in the same place, its
            // sphere about 670px, 10% smaller than the globe, its top 32px under the section's top line, in a dark
            // amaranth so it stays subtle behind the heading, solid, not faded; its box is larger, with room for its
            // atmosphere (design lead, 2026-12-12: as large as the globe, in the Planets page's paler indigo, then in a dark
            // indigo, before). Home C's Point cloud Mars in its place (design lead, 2026-12-12): the same sphere, about
            // 660px, its top 32px under the line, in its own box (its frame fits less room around the sphere); it takes
            // the pointer, so its points lift where it touches, as on the Planets page.
            <PlanetMoment
              planet={ctaPlanet ?? "earth"}
              className={cn(
                "right-0 block! translate-x-[calc(50%-74px)]",
                ctaPlanet === "haze"
                  ? "-top-[209px] h-[1152px] w-[1152px]"
                  : ctaPlanet === "mars"
                    ? "pointer-events-auto -top-[107px] h-[948px] w-[948px]"
                    : "top-1 h-[800px] w-[1200px]"
              )}
            />
          ) : heroInteractive ? (
            // 800px across (the canvas; the sphere 744px, with 28px around it for the labels), its center 74px inside
            // the rails' right side, a fifth of its radius, so a little more than its left half shows, the curve of its
            // edge in view; its top 32px under the section's top line, the rest cropped at the bottom (design lead,
            // 2026-12-10; its center 100px past the rails before).
            <VectorGlobe
              upperOnly={ctaWhole}
              glass={ctaWhole}
              className={cn(
                "absolute max-w-none",
                // Whole: its middle on the section's bottom, so the footer's top edge crosses the globe at its half, and
                // the sphere's right edge about 10px inside the footer card's side (8 to 16px, design lead, 2026-12-14),
                // so its lower half stays behind the card. The sphere is 584px of the 640px box, with 28px around it for
                // the labels; its vectors only on its upper half (upperOnly), so no label shows past the card's side.
                ctaWhole
                  ? "top-[calc(100%-320px)] right-[calc(var(--web-rail-gap)-18px)] w-[640px]"
                  : "top-1 right-0 w-[800px] translate-x-[calc(50%-74px)]"
              )}
            />
          ) : undefined
        }
        {...relaunchCta}
      />
      {/* The ruled footer on every home (design lead, 2026-12-11: Home C like Home A; the full one on Home C before). */}
      <Footer
        variant="ruled"
        wordmark={footerWordmark}
        {...relaunchFooter}
      />
    </main>
  )
}
