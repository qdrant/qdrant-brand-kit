"use client"

import { depthHaze } from "./depth-haze"
import { explorations } from "./explorations"
import { dustPlanet, dustPlanetSide } from "./dust-planet"
import { glows } from "./glow"
import { space, spaceHaze, spaceHorizon } from "./space"
import type { PatternDefinition } from "./types"

// Every pattern, for the studio (the Patterns tab, the Builder's pickers, the frames' previews). The website's pages
// don't import this file: PatternLayers (./index.tsx) loads only the patterns a page draws, so a page doesn't carry
// every exploration's code (2026-12-15).

// The approved patterns, backgrounds first. Add a new one here. The design lead adds them by hand, one at a time
// (2026-11-22).
export const patterns: PatternDefinition[] = [space, depthHaze]

// The approved patterns, then the ones being explored (web/patterns/explorations), for the studio's Patterns tab.
// The Builder's pickers read backgroundPatterns() and surfacePatterns(), which list approved patterns only.
export const allPatterns = (): PatternDefinition[] => [
  ...patterns.map((p) => ({ ...p, status: p.status ?? ("approved" as const) })),
  ...explorations,
  spaceHorizon,
  spaceHaze,
  ...glows,
  dustPlanet,
  dustPlanetSide,
]

// Finds approved and explored patterns alike, so the Patterns tab's previews can draw an exploration.
export const getPattern = (id: string) =>
  [...patterns, ...explorations, spaceHorizon, spaceHaze, ...glows, dustPlanet, dustPlanetSide].find((p) => p.id === id)
export const backgroundPatterns = () => patterns.filter((p) => p.kind === "background")
export const surfacePatterns = () => patterns.filter((p) => p.kind === "surface")
