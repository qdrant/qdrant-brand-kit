"use client"

import { rng } from "@qdrant/diagrams/rand"
import { TAU } from "@qdrant/diagrams/lib"

import { SceneCanvas, rgb, type CanvasScene } from "../../visuals/scene"
import { definePattern } from "../types"

// The vector planet's ring alone (design lead, 2026-12-10, Home C's "Filter, Fuse, and Rerank" header band, to try
// against Home A's LED ring): the ring of particles from visuals/vector-planet.tsx, with its bands and its gap, the
// same opening toward the viewer (0.42 radians) and the same roll across the view, lower left to upper right (0.3
// radians), its inner particles orbiting faster, centered on the band's bottom right corner so only its upper left quarter
// shows, with no planet. Its colors are the planet ring's: indigo mixed toward the bright tone, heavier particles brighter. Reduced
// motion: still.

// The planet ring's numbers (vector-planet.tsx): particles, radii in planet radii, and its gap. Thicker than the
// planet's, its inner edge at 1.1 planet radii instead of 1.45, with more particles to keep it as dense (design lead,
// 2026-12-10).
const NR = 4400
const RING_IN = 1.1
const RING_OUT = 2.3
const GAP_IN = 1.82
const GAP_OUT = 1.9
const TILT = 0.42
const ROLL = 0.3
const [RC, RS] = [Math.cos(ROLL), Math.sin(ROLL)]
// The ring's half-extents on screen, in planet radii, once opened and rolled.
const A = RING_OUT
const B = RING_OUT * Math.sin(TILT)
const HALF_W = Math.sqrt(A * A * RC * RC + B * B * RS * RS)
const HALF_H = Math.sqrt(A * A * RS * RS + B * B * RC * RC)
// Its center on the band's bottom right corner (design lead, 2026-12-10; whole, on the band's right, before), so the
// band shows its upper left quarter: half its height reaches 90% of the band's height, and its left end at most half
// the band's width in, clear of the header's text.
const FILL = 0.9
// Its orbit, half the planet ring's speed (design lead, 2026-12-10).
const SPEED = 0.1

type Ring = { ring: Float32Array; main: number[]; hot: number[] }

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i]! - v) * k)
const css = (c: number[], o: number) => `rgb(${c.map(Math.round).join(" ")} / ${o})`

const scene: CanvasScene<Ring> = {
  setup: (_size, p) => {
    const rand = rng(3)
    const ring = new Float32Array(NR * 4)
    for (let i = 0; i < NR; i++) {
      let r: number
      do r = RING_IN + rand() * (RING_OUT - RING_IN)
      while ((r > GAP_IN && r < GAP_OUT) || rand() > 0.55 + 0.45 * Math.sin(r * 23) ** 2) // bands and the gap
      ring.set([r, rand() * TAU, (rand() - 0.5) * 0.03, Math.pow(rand(), 2.5)], i * 4)
    }
    return { ring, main: rgb(p.glow), hot: rgb(p.bright) }
  },
  draw(ctx, s, t, _pointer, { width, height }) {
    ctx.clearRect(0, 0, width, height)
    // A planet radius in px, and the ring's center on the band's bottom right corner.
    const R = Math.max(20, Math.min((height * FILL) / HALF_H, (width * 0.5) / HALF_W))
    const cx = width
    const cy = height
    const [ct, st] = [Math.cos(TILT), Math.sin(TILT)]
    const shades = 6
    const paths = Array.from({ length: shades * 2 }, () => new Path2D())
    for (let j = 0; j < NR; j++) {
      const r = s.ring[j * 4]!
      const a = s.ring[j * 4 + 1]! + (t * SPEED) / Math.pow(r, 1.5) // inner particles orbit faster
      const x = r * Math.cos(a)
      const y = s.ring[j * 4 + 2]!
      const z = r * Math.sin(a)
      // Opened toward the viewer, then rolled across the view, as the planet does it.
      const y2 = y * ct - z * st
      const px = cx + (x * RC - y2 * RS) * R
      const py = cy - (x * RS + y2 * RC) * R
      const wgt = s.ring[j * 4 + 3]!
      const strength = Math.min(1, 0.32 + 0.68 * wgt)
      const shade = Math.min(shades - 1, Math.floor(strength * shades))
      const size = (1.3 + 1.6 * wgt) / 2
      paths[shade + (wgt > 0.5 ? shades : 0)]!.rect(px - size / 2, py - size / 2, size, size)
    }
    paths.forEach((path, idx) => {
      const shade = idx % shades
      const color = idx >= shades ? mix(s.main, s.hot, 0.8) : mix(s.main, s.hot, 0.35)
      ctx.fillStyle = css(color, (shade + 0.5) / shades)
      ctx.fill(path)
    })
  },
  animate: true,
}

export const planetRing = definePattern({
  id: "planet-ring",
  name: "Planet ring, band",
  kind: "background",
  status: "exploring",
  description:
    "The vector planet's ring of particles alone, with its bands and gap, tilted and rolled as on the planet and slowly orbiting, centered on the band's bottom right corner.",
  notes: [
    {
      rule: "Alive motion is stepped",
      source: "web/guidelines.ts, Nodes",
      text: "The ring's particles orbit smoothly and slowly, as on the hero's planet; the website's model for alive motion is the nodes' hard step. It sits on the band's right, behind the header's button.",
    },
  ],
  Layer: () => (
    <div className="pointer-events-none absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
