// Visuals, Dust (design lead, 2026-12-14): the dust shapes as one set, the home's stream first. Each is a vector flow
// in the Planet ring's particles (web/patterns/explorations/vector-flow.tsx, one engine: thousands of tiny squares
// flowing along a path, in fine bands, most of them faint and a few brighter), except the planet, Home E's closing
// call to action's dust planet (web/visuals/dust-planet.tsx, a pattern too). Each product page's hero has its own shape,
// never two pages the same, and no other page's hero has one (design lead, 2026-12-14; only the product pages
// 2026-12-15). Every line at the Stream's weight (2026-12-14). Simple shapes, calm enough for a hero, each reading apart from the
// others (design lead, 2026-12-14: the wave, the rings, the braid, the thread and the swirl left out as too close to the
// stream, the orbit and the helix, the swirl staying for small tiles; the arc also centered, for centered headings; the
// planet in the place of a nebula).
export type DustShape = {
  // The pattern's id in web/patterns (PatternLayers).
  pattern: string
  name: string
  idea: string
  // Where the website uses it, if anywhere.
  used?: string
  // New in the set (2026-12-14), not one of Home E's flows (2026-12-12).
  added?: boolean
}

export const dustShapes: DustShape[] = [
  {
    pattern: "flow-wave-long-dust",
    name: "Stream",
    idea: "An S-curve rising from the section's bottom left to its top right, its tail carried on below the section and off the page's left edge, so the page reads as one canvas.",
    used: "The Hero's default and the closing call to action's dust version, on the home (the home's hero until 2026-12-15)",
  },
  {
    pattern: "flow-arc-dust",
    name: "Arc",
    idea: "A wide arc on the section's right, its center past the right edge, for a heading on the left.",
    used: "No page (the Resilience hero until 2026-12-15)",
  },
  {
    pattern: "flow-arc-centered-dust",
    name: "Arc, centered",
    idea: "The arc as a wide arch over the section's middle, rising from the bottom left over a centered heading and down to the bottom right.",
    used: "The Serverless hero",
    added: true,
  },
  {
    pattern: "flow-orbit-dust",
    name: "Orbit",
    idea: "A level ring centered in the section, wider than it, its sides past the left and right edges, for a centered heading; its front, the near half, thicker, denser and brighter, its far half fainter.",
    used: "The Managed Cloud hero",
  },
  {
    pattern: "flow-helix-dust",
    name: "Helix",
    idea: "Two strands twisting around each other across the section, the far one smaller and fainter.",
    used: "The Edge hero",
  },
  {
    pattern: "flow-infinity-dust",
    name: "Infinity",
    idea: "A figure of eight lying across the section's middle, wider than it, its loops' ends past the left and right edges, the flow running through its crossing, one loop nearer than the other.",
    used: "The Hybrid Cloud hero",
    added: true,
  },
  {
    pattern: "flow-swell-dust",
    name: "Swell",
    idea: "One long, low wave along the section's lower third, a soft dip and a crest across the width, drifting slowly to the right.",
    used: "The Vector Search Engine draft's hero",
    added: true,
  },
  {
    pattern: "flow-cradle-dust",
    name: "Cradle",
    idea: "A wide, shallow curve dipping under the section's middle, its two ends rising off the sides, like a bowl under a centered heading.",
    used: "No page (the About hero until 2026-12-15)",
    added: true,
  },
  {
    pattern: "flow-corner-dust",
    name: "Corner",
    idea: "A quarter circle around the section's top-right corner, framing it, clear of a heading on the left.",
    used: "The Private Cloud hero",
    added: true,
  },
  {
    pattern: "dust-planet",
    name: "Planet",
    idea: "A sphere of dust turning slowly, lit from the upper left, with a tilted ring around it like Saturn's, its inner particles orbiting faster.",
    used: "Home E's closing call to action (the Community hero, at its right edge, until 2026-12-15)",
  },
  {
    pattern: "flow-lanes-dust",
    name: "Lanes, organic",
    idea: "Three thin, even curves in one long, soft wave across the section, rising from its lower left through a gentle crest and dip and off its right edge, their spacing slowly opening and closing. One of two versions to compare.",
    used: "The Vector Search Engine hero",
    added: true,
  },
  {
    pattern: "flow-lanes-symmetric-dust",
    name: "Lanes, symmetric",
    idea: "Three concentric, shallow arcs low in the section, cresting at its center and falling evenly to both sides, their ends past the left and right edges. One of two versions to compare.",
    used: "No page (the Observability hero until 2026-12-15)",
    added: true,
  },
]
