"use client"

import { DustPlanet } from "../visuals/dust-planet"
import { definePattern } from "./types"

// The dust planet (visuals/dust-planet.tsx) as a pattern, so a hero can take it by id like the other dust shapes
// (design lead, 2026-12-14: each page's hero has its own dust shape; Home E's closing call to action since 2026-12-12).
export const dustPlanet = definePattern({
  id: "dust-planet",
  name: "Dust planet",
  kind: "background",
  description:
    "A sphere of dust turning slowly, lit from the upper left, with a tilted ring of dust around it. Home E's closing call to action, and one page's hero.",
  status: "exploring",
  Layer: () => <DustPlanet className="absolute inset-0" />,
})

// The planet at the section's right edge, a quarter of it past the edge, for a centered heading: the sphere clear of
// the text (the Community hero, design lead, 2026-12-14; centered behind the heading, it crowded the text). Its box as
// tall as the section, so the planet keeps its size.
export const dustPlanetSide = definePattern({
  id: "dust-planet-side",
  name: "Dust planet, at the side",
  kind: "background",
  description: "The dust planet at the section's right edge, a quarter of it past the edge, clear of a centered heading. The Community hero.",
  status: "exploring",
  Layer: () => (
    <div className="absolute inset-y-0 right-0 aspect-[6/5] max-w-[60%] translate-x-1/4">
      <DustPlanet className="absolute inset-0" />
    </div>
  ),
})
