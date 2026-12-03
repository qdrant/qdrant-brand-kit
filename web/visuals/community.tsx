"use client"

import { threeVisual } from "../patterns/explorations/three"

// The Community hero visual (proposal, 2026-12-02): the galaxy scene (patterns/explorations/three/hero-community.tsx)
// on the shared three.js stage, in a 4:3 box for the hero's visual slot with visualFrame "none".
const Scene = threeVisual(() => import("../patterns/explorations/three/hero-community"))

export function CommunityHero() {
  return (
    <div role="img" aria-label="A galaxy of points on three spiral arms, some linked into constellations around a hexagon." className="relative aspect-[4/3] w-[560px] max-w-full">
      <Scene />
    </div>
  )
}
