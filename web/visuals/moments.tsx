"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import { HazeDeep, PlanetLedEarth, ScanMars } from "./planets"

// Visual moments (design lead, 2026-12-11): small supporting graphics here and there on a page, in the space a section
// leaves beside its heading, so the page gets a little visual richness without competing with its diagrams. The site
// is technical and its focus is data, information and numbers: a moment is sparse, never fills a section, never sits
// over text or a diagram, and shows from lg only (on a phone there's no space beside a heading). Two sets, tried on the
// home page drafts: Home D's LED planets, of which one stays in the CTA, now the Earth in the footer wall's LEDs with a
// satellite (visuals/planets/led-earth.ts; a gas giant before; its Moon in the Why band and its Earth and ringed planet
// beside Deploy and the results were taken out, design lead, 2026-12-11).
// Home A's polygon objects and Home E's dither characters were tried and taken out (design lead, 2026-12-11). A moment fills its box; the page places
// the box (absolute, inside the section's rails). Composition (design lead, 2026-12-11, after the CTA's vector globe): a
// moment is large and cut by the edges around it, the section's top line, the rails or the rule over the rows, so it
// peeks into the page instead of sitting whole in a gap.

export function Moment({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute hidden lg:block", className)}>
      {children}
    </div>
  )
}

// Home D's LED Earth, and Home C's planet: the Planets page's Point cloud Mars in indigo (PL-08.2, design lead,
// 2026-12-12), the haze planet in a dark amaranth before it the same day, kept to try again.
const planets = { earth: PlanetLedEarth, haze: HazeDeep, mars: ScanMars }
export type LedPlanetId = keyof typeof planets

// A planet in its box.
export function PlanetMoment({ planet, className }: { planet: LedPlanetId; className?: string }) {
  const Planet = planets[planet]
  return (
    <Moment className={className}>
      <Planet />
    </Moment>
  )
}
