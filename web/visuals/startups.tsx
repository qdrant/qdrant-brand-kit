"use client"

import { threeVisual } from "../patterns/explorations/three"

// The Startup Program hero visual (proposal, 2026-12-02): the launch scene (patterns/explorations/three/hero-launch.tsx)
// on the shared three.js stage, in a 4:3 box for the hero's visual slot with visualFrame "none".
const Scene = threeVisual(() => import("../patterns/explorations/three/hero-launch"))

export function StartupsHero() {
  return (
    <div role="img" aria-label="A planet of points with an orbit, and a trail of light climbing away from it." className="relative aspect-[4/3] w-[560px] max-w-full">
      <Scene />
    </div>
  )
}
