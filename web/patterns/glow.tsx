import { definePattern } from "./types"

// The glow (design lead, 2026-12-14): the website's layered light (web.css, .web-glow-*), as patterns, so a tile or a
// section can take it by id: from the top edge, from the bottom edge, or from the top-right corner. A wide, deep wash,
// a body of indigo, a bright core at the edge and a thin light rim along it.
export const glowTop = definePattern({
  id: "glow-top",
  name: "Glow, from the top",
  kind: "surface",
  description:
    "The website's layered indigo light coming down from the top edge: a deep wash, a body of indigo, a bright core and a thin rim of light along the edge. The home's Security tile.",
  status: "exploring",
  Layer: () => <div className="web-glow-top absolute inset-0" />,
})

export const glowBottom = definePattern({
  id: "glow-bottom",
  name: "Glow, from the bottom",
  kind: "surface",
  description:
    "The website's layered indigo light rising from the bottom edge, with a thin rim of light along it. The logo and results cards' hover light.",
  status: "exploring",
  Layer: () => <div className="web-glow-bottom absolute inset-0" />,
})

export const glowCorner = definePattern({
  id: "glow-corner",
  name: "Glow, from a corner",
  kind: "surface",
  description:
    "The website's layered indigo light coming from the top-right corner, its rim along the top edge growing toward the corner. The home's Compliance tile.",
  status: "exploring",
  Layer: () => <div className="web-glow-corner absolute inset-0" />,
})

export const glows = [glowTop, glowBottom, glowCorner]
