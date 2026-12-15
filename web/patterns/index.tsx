"use client"

import * as React from "react"

import { depthHaze } from "./depth-haze"
import { explorations, pixelDriftOpen } from "./explorations"
import { dustPlanet, dustPlanetSide } from "./dust-planet"
import { glows } from "./glow"
import { space, spaceHaze, spaceHorizon } from "./space"
import type { PatternDefinition } from "./types"

export * from "./types"

// Every pattern, backgrounds first. Add a new one here. The design lead adds them by hand, one at a time (2026-11-22).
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

// Pixel drift without its own fade, for a tile whose text sits above it (the bento's checklist, design lead,
// 2026-12-01). From here, a client module, so a server section can render it.
export function PixelDriftOpenLayer() {
  return <pixelDriftOpen.Layer />
}

// One or more patterns as layers filling their parent.
export function PatternLayers({ ids }: { ids?: string[] | string }) {
  const list = (Array.isArray(ids) ? ids : ids ? [ids] : []).map(getPattern).filter(Boolean) as PatternDefinition[]
  if (!list.length) return null
  return (
    <div aria-hidden className="web-pattern pointer-events-none absolute inset-0 overflow-hidden">
      {list.map((p) => (
        <p.Layer key={p.id} />
      ))}
    </div>
  )
}

// The surface pattern for the cards inside a section, set by Section and read by Plate.
const CardPatternContext = React.createContext<string | undefined>(undefined)

export function CardPatternProvider({ value, children }: { value?: string; children: React.ReactNode }) {
  return <CardPatternContext.Provider value={value}>{children}</CardPatternContext.Provider>
}

export function useCardPattern() {
  return React.useContext(CardPatternContext)
}
