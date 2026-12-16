"use client"

import * as React from "react"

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
import { announcement, footer, menus, navActions } from "../content/site"
import { Bento } from "../sections/bento"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { TurboQuantRotate } from "../visuals/diagrams/turboquant-rotate"
import { ZoneGlobePolygon } from "../visuals/zone-globe-polygon"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { AnnouncementBar } from "../sections/announcement-bar"
import { Stats } from "../sections/stats"
import { Testimonials } from "../sections/testimonials"
import {
  FilteringDiagram,
  HybridDiagram,
  MultivectorDiagram,
  RerankDiagram,
} from "../visuals/home"
import {
  ComplianceBadgesAll,
  MonitoringSteps,
  SsoProviders,
  TenantKeys,
  DownloadsCounter,
  GitHubStars,
  ShapeHero,
} from "../visuals/home-relaunch"
import type { LedPlanetId } from "../visuals/moments"
import { DustPlanet } from "../visuals/dust-planet"
import { VectorPlanet } from "../visuals/vector-planet"
import { HeaderCells } from "../lib/header-cell"
import { Page } from "../lib/page"

// Visuals only the drafts draw (Visuals, Home A to E: the morph hero, the LED planets and the polygon globe behind the
// closing call to action), loaded only when one is drawn, so the home doesn't carry them (2026-12-15).
const VectorMorphLayer = React.lazy(() => import("../visuals/vector-morph").then((m) => ({ default: m.VectorMorph })))
const PlanetMomentLayer = React.lazy(() => import("../visuals/moments").then((m) => ({ default: m.PlanetMoment })))
const VectorGlobeLayer = React.lazy(() => import("../visuals/vector-globe").then((m) => ({ default: m.VectorGlobe })))
function VectorMorph() {
  return (
    <React.Suspense fallback={null}>
      <VectorMorphLayer />
    </React.Suspense>
  )
}
function PlanetMoment(props: React.ComponentProps<typeof PlanetMomentLayer>) {
  return (
    <React.Suspense fallback={null}>
      <PlanetMomentLayer {...props} />
    </React.Suspense>
  )
}
function VectorGlobe(props: React.ComponentProps<typeof VectorGlobeLayer>) {
  return (
    <React.Suspense fallback={null}>
      <VectorGlobeLayer {...props} />
    </React.Suspense>
  )
}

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

// Serverless is "Waitlist" in the shared menu and footer on every page (PMM, 2026-12-15), so Home uses them as they are.

// The home page (pages/home.tsx) passes nothing: every default below is the home's (design lead, 2026-12-14). The
// settings are the Home drafts' in the studio's Visuals (studio/app/visuals/home-*), so each keeps its own look; the
// sections' own defaults (the bento's graphics, the lead quote under the results, the plain logo box) are shared.
// heroPattern: the hero's background, the Hero's own by default (the vector flow in dust), none when ""; Home A passes Space with the
// indigo horizon (design lead, 2026-12-10), Home C Space with the haze (design lead, 2026-12-10), Home D the twinkling
// LED wall (twinkle-dots, design lead, 2026-12-11).
// ctaPattern: the closing call to action's background, none by default. Space with the indigo horizon on Home A, the LED
// wall on Home D; Home C: its hero's Space, haze in the CTA, in the hero's indigo (design lead, 2026-12-11; teal in the
// CTA before). No background behind the Enterprise bento on any home (design lead, 2026-12-11; Space, glow under glass
// cards on Home A and the haze on Home C, tried that day).
export function HomeRelaunchPage({
  heroPattern,
  heroGlass = false,
  ledPattern,
  ctaPattern,
  footerWordmark,
  headerCells = false,
  whyBand = false,
  moments,
  ctaPlanet,
  logoPattern = ledPattern,
  quotesContrast = false,
  securityPattern = "glow-top",
  cellPattern = ledPattern,
  ctaVisual,
  ctaBackdrop,
  heroVisual = "chart",
  announcementBar = false,
}: {
  // The announcement bar above the navbar (sections/announcement-bar.tsx), with the news in content/site.ts. On the home
  // to show the team (design lead, 2026-12-16): the new design had no top banner, the old header's time-boxed one.
  announcementBar?: boolean
  heroPattern?: string
  // The hero chart on its glass cube, the hero's pattern stopping at it (Homes A, C and D); the home's has none, the
  // pattern passing behind it (Home E, then the home, design lead, 2026-12-12 and 2026-12-14).
  heroGlass?: boolean
  // ledPattern: the page's LED wall, in the title cells and behind the indigo testimonial's logo (Home A's twinkle-dots;
  // Home D's in the three main colors, twinkle-dots-color, design lead, 2026-12-11). None on the home.
  ledPattern?: string
  ctaPattern?: string[]
  // footerWordmark: the footer's wordmark band (Footer's wordmark): none on the home; a faint gradient on Home C (design
  // lead, 2026-12-11), the dust wordmark on Home E.
  footerWordmark?: "dots" | "fade" | "dust" | "none"
  // headerCells: every section's title in a cell from rail to rail over the page's LED wall, 64px above and under it
  // (lib/header-cell.tsx; Home D, design lead, 2026-12-11, exploring; Home E with no pattern).
  headerCells?: boolean
  // whyBand: the Why Qdrant heading in a band, its rows a section's padding under it (FeatureRows' band; Homes A and C,
  // design lead, 2026-12-11), in place of the home's super-heading, its rows 128px under it.
  whyBand?: boolean
  // Visual moments (visuals/moments.tsx, design lead, 2026-12-11): supporting graphics, sparse, never over text or a
  // diagram. Home D: the LED Earth and its satellite in the CTA in place of the vector globe. Its LED planets beside the Why band,
  // Deploy and the results, Home A's polygon objects and Home E's dither characters were taken out (design lead,
  // 2026-12-11).
  moments?: "planets"
  // The planet in the closing call to action, where Home A has the vector globe, in the same place (Home C's haze
  // planet, design lead, 2026-12-12). Home D's LED Earth comes with its moments.
  ctaPlanet?: LedPlanetId
  // The background behind the lead testimonial's logo: none on the home, the page's LED wall on Homes A and D, or on
  // Home C Space, its star field on the page's dark, as in its hero, with no haze (design lead, 2026-12-12; Space, haze,
  // its hero's, and Space over the box's indigo, earlier that day).
  logoPattern?: string
  // The lead testimonial flat, in one low-contrast indigo in each theme (Home C, design lead, 2026-12-12).
  quotesContrast?: boolean
  // A pattern at the top of the enterprise bento's Security tile, behind its providers, faded out before its heading:
  // the website's layered glow from the top on the home by default (patterns/glow.tsx, design lead, 2026-12-14; Space's
  // indigo horizon before, which Home A and the Dec 14 draft keep); the hero's own on Homes D and E
  // (design lead, 2026-12-12), so the hero's background shows again down the page; Home C passes Depth haze (design
  // lead, 2026-12-12).
  securityPattern?: string
  // The pattern in the section titles' cells (headerCells), the page's LED wall; none on Home E.
  cellPattern?: string
  // The closing call to action's graphic. By default the Cta's own, the dust planet (sections/cta.tsx, CtaPlanet; the
  // home, design lead, 2026-12-15; the vector globe whole from 2026-12-14). "globe": Home A's, the same globe cropped at the section's bottom (design lead,
  // 2026-12-10). "none": no globe or planet, its background the visual (Home E's vector orbit, design lead, 2026-12-12).
  // "dust-planet": the vector planet in the Planet ring's dust where Home A has its vector globe, the text aligned left as
  // on Home A (Home E, design lead, 2026-12-12).
  ctaVisual?: "none" | "dust-planet" | "globe"
  // The closing call to action's backdrop (sections/cta.tsx): the Cta's own by default; "dust", its secondary version,
  // the dust pattern the hero had behind it instead of a graphic (the home, design lead, 2026-12-15).
  ctaBackdrop?: "planet" | "dust"
  // The hero's visual: the hero chart by default (the home); "morph", the vector morph in its place and frame, the same
  // points as a ringed planet, a cluster map and quantized storage (visuals/vector-morph.tsx; Home B, design lead,
  // 2026-12-15, from the hero lab's Vector Morph).
  // planet: the vector planet alone, Saturn-like, with no tabs or code window (design lead, 2026-12-15: the hero is
  // abstract).
  heroVisual?: "chart" | "morph" | "planet"
} = {}) {
  // Every diagram card in the feature rows the same height from lg, each centered in it, and the square compression
  // diagram set to that height (design lead, 2026-12-10, Home A; on every home since 2026-12-11, when Home C kept each
  // card's own height before). 368px tall, and the Filtering, Multivector, Rerank and compression diagrams
  // drawn in a frame that tall, so the rows sit closer to their text's height (design lead, 2026-12-11; 420px, the
  // Filtering diagram's own height, before). The drawings lay themselves out in the shorter frame.
  const DIAGRAM_ASPECT = "552 / 368"
  // Each feature card shows its concept diagram alone, with no code tab (design lead, 2026-12-15; the diagram and its
  // request, turning between the two on their own, before that day).
  const whyVisuals = [
    <FilteringDiagram key="filter" aspect={DIAGRAM_ASPECT} />,
    <HybridDiagram key="hybrid" />,
    <MultivectorDiagram key="multivector" aspect={DIAGRAM_ASPECT} />,
    <RerankDiagram key="rerank" aspect={DIAGRAM_ASPECT} />,
    <TurboQuantRotate key="compression" aspect={DIAGRAM_ASPECT} />,
  ].map((diagram) => (
    <div key={diagram.key} className="w-[552px] max-w-full lg:flex lg:h-[368px] lg:items-center lg:justify-center">
      {diagram}
    </div>
  ))

  return (
    <Page
      // The frame around the content 40px wide on wide screens, on every home (web.css, --web-rail-gap; design lead,
      // 2026-12-10 on Home A, 2026-12-11 on Home C too).
      data-web-rails="wide"
    >
      <HeaderCells pattern={headerCells ? (cellPattern ? [cellPattern] : []) : undefined}>
        {announcementBar && <AnnouncementBar {...announcement} />}
        <Navbar sticky menus={menus} {...navActions} />
        <Hero
          layout="split"
          pattern={heroPattern === "" ? [] : heroPattern ? [heroPattern] : undefined}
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
          visual={heroVisual === "planet" ? <VectorPlanet /> : heroVisual === "morph" ? <VectorMorph /> : <ShapeHero shape="hexagon" interactive bare={!heroGlass} />}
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
          // The heading on the left, its line and button on the right, as a super-heading (FeatureRows' split, its
          // default; design lead, 2026-12-14); Homes A and C keep their band (design lead, 2026-12-11).
          closingLayout={whyBand ? "band" : undefined}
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
        />
        <Bento
          compact
          header={{
            title: relaunchEnterprise.title,
            description: relaunchEnterprise.description,
            action: relaunchEnterprise.action,
          }}
          // The SSO providers on an arc at the tile's top, its text at the bottom (design lead, 2026-12-11), the arc a
          // bridge's truss in the polygon style (design lead, 2026-12-12). The tiles' graphics are Home A's, the
          // polygon style, on the home and every draft (design lead, 2026-12-14).
          list={{ ...relaunchEnterprise.security, visual: <SsoProviders />, visualFirst: true, pattern: securityPattern, patternHold: securityPattern === heroPattern || securityPattern === "space-horizon" ? 60 : undefined }}
          tiles={relaunchEnterprise.tiles.map((tile, i) => ({
            ...tile,
            visual: [
              <TenantKeys key="tenants" />,
              // An indigo glow in its top-right corner, to balance the Security tile's (design lead, 2026-12-12).
              <ComplianceBadgesAll key="compliance" />,
              <MonitoringSteps key="monitoring" />,
              // The zones on a large mesh globe cut by the tile's top and sides (design lead, 2026-12-12).
              <ZoneGlobePolygon key="zones" />,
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
        />
        {/* The lead quote on a plain card, its logo on the left, on every home (design lead, 2026-12-15: the indigo card
            read too loud next to the page; the indigo card since 2026-12-12, Home C like Home A and D), right under the result cards (Testimonials joins the results before it; the home,
            design lead, 2026-12-14). Its logo on the box's plain tint, on the LED wall on Homes A and D, or on Home C on
            Space's star field. */}
        <Testimonials
          layout="lead"
          lead="logo"
          logoPattern={logoPattern}
          logoSurface={logoPattern === "space" ? "page" : "tint"}
          contrast={quotesContrast}
          quotes={relaunchQuotes}
        />
      </HeaderCells>
      {/* Home A: Space with the indigo horizon, the hero's background, inside the CTA's rails, sized to it, and the vector
          globe on the right with the text aligned left (design lead, 2026-12-10). Home D has its hero's LED wall there
          too, and Home C Space, haze in teal (design lead, 2026-12-11). */}
      <Cta
        layout="closing"
        backdrop={ctaBackdrop}
        framePattern={ctaPattern}
        // Home E: the planet isn't cropped at the rails, only at the screen's sides and the section's top and bottom, so
        // more of it shows; the section keeps its height (web.css, .web-cta-full; design lead, 2026-12-12).
        className={ctaVisual === "dust-planet" ? "web-cta-full" : undefined}
        // The CTA's own graphic by default, the dust planet (sections/cta.tsx, CtaPlanet; every page's since 2026-12-15);
        // the drafts keep theirs.
        visual={
          ctaVisual === "none" ? null : ctaVisual === "dust-planet" ? (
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
          ) : ctaVisual === "globe" ? (
            // Home A: 800px across (the canvas; the sphere 744px, with 28px around it for the labels), its center 74px inside
            // the rails' right side, a fifth of its radius, so a little more than its left half shows, the curve of its
            // edge in view; its top 32px under the section's top line, the rest cropped at the bottom (design lead,
            // 2026-12-10; its center 100px past the rails before).
            <VectorGlobe className="absolute top-1 right-0 w-[800px] max-w-none translate-x-[calc(50%-74px)]" />
          ) : undefined
        }
        {...relaunchCta}
      />
      <Footer wordmark={footerWordmark} {...footer} />
    </Page>
  )
}
