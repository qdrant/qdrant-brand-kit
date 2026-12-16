"use client"

import * as React from "react"

import type { PatternDefinition } from "./types"

export * from "./types"

// The studio's full list of patterns (allPatterns, getPattern, the Builder's pickers) is in ./registry. This file is
// what the website's pages import, so it names no pattern: each layer's code loads only where a page draws it
// (2026-12-15; every exploration's code was on every page until then).

// The families the pages draw, each loaded on its own. Any other id loads the full registry, so a pattern a page
// starts using works before it's listed here.
const families: { has: (id: string) => boolean; load: () => Promise<PatternDefinition[]> }[] = [
  { has: (id) => id.startsWith("glow-"), load: () => import("./glow").then((m) => m.glows) },
  { has: (id) => id.startsWith("flow-"), load: () => import("./explorations/vector-flow").then((m) => m.vectorFlows) },
  { has: (id) => id === "depth-haze", load: () => import("./depth-haze").then((m) => [m.depthHaze]) },
  {
    has: (id) => id === "space" || id === "space-haze" || id === "space-horizon",
    load: () => import("./space").then((m) => [m.space, m.spaceHaze, m.spaceHorizon]),
  },
  {
    has: (id) => id === "dust-planet" || id === "dust-planet-side",
    load: () => import("./dust-planet").then((m) => [m.dustPlanet, m.dustPlanetSide]),
  },
]

// Each id's pattern, loaded once and kept, so a page's re-renders and later pages reuse it.
const loaded = new Map<string, Promise<PatternDefinition | undefined>>()
function load(id: string) {
  let pattern = loaded.get(id)
  if (!pattern) {
    const family = families.find((f) => f.has(id))
    pattern = (async () =>
      (family && (await family.load()).find((p) => p.id === id)) ?? (await import("./registry")).getPattern(id))()
    loaded.set(id, pattern)
  }
  return pattern
}

function PatternLayer({ id }: { id: string }) {
  const pattern = React.use(load(id))
  return pattern ? <pattern.Layer /> : null
}

// Pixel drift without its own fade, for a tile whose text sits above it (the bento's checklist, design lead,
// 2026-12-01). From here, a client module, so a server section can render it.
const PixelDriftOpen = React.lazy(() =>
  import("./explorations/pixel-drift").then((m) => ({ default: m.pixelDriftOpen.Layer })),
)
export function PixelDriftOpenLayer() {
  return (
    <React.Suspense fallback={null}>
      <PixelDriftOpen />
    </React.Suspense>
  )
}

// One or more patterns as layers filling their parent.
export function PatternLayers({ ids }: { ids?: string[] | string }) {
  const list = (Array.isArray(ids) ? ids : ids ? [ids] : []).filter(Boolean)
  if (!list.length) return null
  return (
    <div aria-hidden className="web-pattern pointer-events-none absolute inset-0 overflow-hidden">
      <React.Suspense fallback={null}>
        {list.map((id) => (
          <PatternLayer key={id} id={id} />
        ))}
      </React.Suspense>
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
