"use client"

import * as React from "react"

import type { PatternNote } from "../types"
import { CommunityHero } from "../../visuals/community"
import { PartnersHero } from "../../visuals/partners"
import { StarsHero } from "../../visuals/stars"
import { StartupsHero } from "../../visuals/startups"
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

// The v1 pages' hero visuals (design lead, 2026-12-02): proposals for the four pages whose hero has a visual on
// qdrant.tech today (Community, Qdrant Stars, Startup Program, Partners), with the home page's planet as the bar. Each
// is its page's own visual in web/visuals/<page>.tsx; the pages pass it in once it's approved.
const PROPOSAL: PatternNote = {
  rule: "Proposals aren't rules",
  source: "web/AGENTS.md",
  text: "A proposal for the design lead (2026-12-02): not on its page until it's kept.",
}
const KIT: PatternNote = {
  rule: "The light kit first, three.js only when it can't",
  source: "web/guidelines.ts",
  text: "It runs on the website's own kit (visuals/scene.tsx, or an SVG), adding nothing to the page's weight.",
}
const centered = (Visual: React.ComponentType) =>
  function PageHeroVisual() {
    return (
      <div className="relative flex aspect-[4/3] w-full items-center justify-center">
        <Visual />
      </div>
    )
  }

export const pageHeroVisuals: HeroVisual[] = [
  {
    id: "hero-community",
    name: "Community hero: The Galaxy",
    description:
      "The community as a galaxy in depth: points on three spiral arms, the brighter ones linked into constellations that breathe, a hexagon at the center facing the viewer. Replaces the site's community-hero.png.",
    notes: [PROPOSAL, ENGINE, COLOR],
    Visual: centered(CommunityHero),
  },
  {
    id: "hero-stars",
    name: "Qdrant Stars hero: The Constellation",
    description:
      "The hero's three portraits (photos of people, kept) in upright hexagons, joined by a constellation line that draws itself in once.",
    notes: [PROPOSAL, KIT, COLOR],
    Visual: centered(StarsHero),
  },
  {
    id: "hero-startups",
    name: "Startup Program hero: The Launch",
    description:
      "A launch as data, with no rocket: a planet of points with its orbit, and a vector trail that leaves the orbit and climbs away, bright at its head. Replaces the site's startups-program.svg.",
    notes: [PROPOSAL, ENGINE, COLOR],
    Visual: centered(StartupsHero),
  },
  {
    id: "hero-partners",
    name: "Partners hero: The Network",
    description:
      "The partner network on a dotted globe that turns slowly: the partners' home cities lit with rings, arcs carrying a pulse between neighbors. Replaces the site's logo collage.",
    notes: [PROPOSAL, KIT, COLOR],
    Visual: centered(PartnersHero),
  },
]

export const getHeroVisual = (id: string) => [...heroVisuals, ...pageHeroVisuals].find((v) => v.id === id)
