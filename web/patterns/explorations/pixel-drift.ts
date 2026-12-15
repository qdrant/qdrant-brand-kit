import type { PatternNote } from "../types"
import { generativePattern } from "./generative"

// Every look loops every 6 seconds, as on the Deploy Card page.
export const LOOPS: PatternNote = {
  rule: "Slow or still, and subtle",
  source: "web/AGENTS.md, Adding a pattern",
  text: "It moves all the time, on a 6-second loop. Depth haze, the one approved pattern, drifts far more slowly.",
}

// Pixel drift's look, shared with its open version below.
export const pixelDriftLook = {
  id: "pixel-drift",
  name: "Pixel drift",
  kind: "surface",
  description: "Dithered hexagons along a 40° gradient, thinning out as it drifts.",
  // From: Pattern Studio, Deploy Card, 6.
  notes: [
    LOOPS,
    {
      rule: "No twinkling stars behind data",
      source: "design-system/DESIGN.md, References: Space, subtly",
      text: "Its dither turns single hexagons on and off as the noise drifts, which can read as twinkling.",
    },
  ],
  params: {
    layout: "grid",
    cell: 10,
    shape: "gradient",
    rotation: 40,
    size: 1,
    shaping: "fill",
    softness: 1.2,
    noiseAmount: 0.45,
    blend: "add",
    noiseScale: 4,
    octaves: 2,
    warp: 0,
    element: "hexagon",
    orientation: "fixed",
    elementRotation: 30,
    scale: 0.7,
    sizeByValue: false,
    density: "stochastic",
    threshold: 0,
    seed: 7,
  },
} satisfies Parameters<typeof generativePattern>[0]

// Pixel drift without its own fade (design lead, 2026-12-01): for a tile whose text sits above the pattern (the
// bento's checklist), which fades the pattern up into the text itself and leaves the empty edge unshaded. Not
// listed, so it isn't offered as a pattern of its own.
export const pixelDriftOpen = generativePattern({ ...pixelDriftLook, id: "pixel-drift-open", fade: false })
