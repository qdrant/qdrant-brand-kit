"use client"

import * as React from "react"

import type { PatternNote } from "../types"
import { threeVisual } from "./three"

// Hero visuals (marketing designer, 2026-12-01): technical illustrations for the hero's right half, after the client
// asked for a hero without planets or space that shows Qdrant as a technical world, premium and bold. Each is a
// three.js scene (three/hero-*.tsx) in a section's visual slot (threeVisual), not a pattern: the studio's Component
// Explorations show them in the hero's split layout (text left, illustration right), and a page would pass one as the
// hero's `visual` with visualFrame "none". The box keeps a 4:3 shape and fills the right column.

export type HeroVisual = {
  id: string
  name: string
  description: string
  notes: PatternNote[]
  Visual: React.ComponentType
}

const ENGINE: PatternNote = {
  rule: "The light kit first, three.js only when it can't",
  source: "web/guidelines.ts",
  text: "It runs on three.js through the shared stage (three/stage.tsx): it's real 3D, isometric depth the canvas kit can't draw. three.js loads only where it's shown and releases the GPU off screen.",
}
const COLOR: PatternNote = {
  rule: "Illustrations and shaders use the palette's other ramps",
  source: "web/guidelines.ts",
  text: "Indigo and neutrals, through the --web-scene-* variables; the key mark is the brightest neutral, never amaranth.",
}

const boxed = (Scene: React.ComponentType) =>
  function HeroVisualBox() {
    return (
      <div className="relative aspect-[4/3] w-full">
        <Scene />
      </div>
    )
  }

export const heroVisuals: HeroVisual[] = [
  {
    id: "hero-index",
    name: "Hero visual: The Index",
    description:
      "Qdrant's HNSW index as a stack of graph layers, sparse at the top and dense at the bottom; a lit route drops from the query through the layers to the nearest point.",
    notes: [ENGINE, COLOR],
    Visual: boxed(threeVisual(() => import("./three/hero-index"))),
  },
  {
    id: "hero-engine",
    name: "Hero visual: The Engine",
    description:
      "Qdrant as a processor die: a grid of compute cells around a raised core, data running in along the traces from the pins, processing spreading out in waves.",
    notes: [ENGINE, COLOR],
    Visual: boxed(threeVisual(() => import("./three/hero-engine"))),
  },
  {
    id: "hero-vectors",
    name: "Hero visual: The Vectors",
    description:
      "A field of stored vectors, one bar per dimension, under the query's vector; a scan sweeps the rows and the three nearest stand lit, each with its score.",
    notes: [ENGINE, COLOR],
    Visual: boxed(threeVisual(() => import("./three/hero-vectors"))),
  },
  {
    id: "hero-projection",
    name: "Hero visual: The Projection",
    description:
      "An isometric field of nodes lit in a hexagonal footprint, amaranth light rising from it into the Qdrant brandmark, rebuilt as a wireframe in the field's style: data becoming Qdrant. After an information-field reference, with no letters. Exploration: it sets aside two rules.",
    notes: [
      ENGINE,
      {
        rule: "Never redraw, recolor or rebuild the logo",
        source: "brand-assets/logo/README.md; AGENTS.md, Never",
        text: "Set aside here at the marketing designer's request (2026-12-01): the brandmark is rebuilt from its SVG geometry as an extruded wireframe with a dot lattice, in amaranth. Studio only; no page uses it without the visual designer's yes.",
      },
      {
        rule: "Illustrations and shaders use the palette's other ramps",
        source: "web/guidelines.ts",
        text: "Set aside here at the marketing designer's request (2026-12-01): the light is amaranth (400 on dark, 600 on light), where illustrations keep amaranth for one key mark. Needs the design lead's yes.",
      },
    ],
    Visual: boxed(threeVisual(() => import("./three/hero-projection"))),
  },
]

export const getHeroVisual = (id: string) => heroVisuals.find((v) => v.id === id)
