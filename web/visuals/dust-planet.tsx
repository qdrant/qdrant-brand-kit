"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import { DustPainter, dustMove, dustStrength, dustWeight } from "../patterns/explorations/dust"
import { SceneCanvas, type CanvasScene } from "./scene"

// The dust planet (design lead, 2026-12-12, Home E's CTA, in the place of Home A's vector globe): the vector planet
// (vector-planet.tsx) remade in the Planet ring's dust, painted like every dust pattern (patterns/explorations/dust.ts):
// a sphere of tiny squares turning slowly, lit from the upper left, its lit side brighter and its far, lower right side
// in the two shadow shades, and a ring of dust around it with the Planet ring's bands and gap, opened toward the viewer
// and rolled across the view as on the vector planet, its inner particles orbiting faster, hidden where the sphere is
// in front of it. Only the sphere's near side shows. Under the pointer the particles part around it and settle back
// when it leaves, like every dust pattern. Reduced motion: still.

// The sphere's radius, a share of the box's height, and the ring's radii and gap, in sphere radii (planet-ring.tsx's,
// a little narrower so it stays in the box).
const SIZE = 0.28
const RING_IN = 1.3
const RING_OUT = 1.95
const GAP_IN = 1.6
const GAP_OUT = 1.66
const TILT = 0.42
const ROLL = 0.3
// The sphere's turn and the ring's orbit, in radians a second (the globe's 0.06; the ring as planet-ring.tsx's).
const TURN = 0.05
const ORBIT = 0.1
// Particles: on the sphere, about one per 26 px² of its disc, and in the ring.
const SPHERE_DENSITY = 1 / 26
const RING_COUNT = 3800
// The light, from the upper left and a little in front.
const NO_MOVE: [number, number] = [0, 0]
const LIGHT = (() => {
  const v = [-0.55, -0.6, 0.58]
  const l = Math.hypot(v[0]!, v[1]!, v[2]!)
  return v.map((c) => c / l) as [number, number, number]
})()

type Planet = {
  painter: DustPainter
  glow: string
  star: string
  indigo: string
  bright: string
  key: string
  // Sphere: x, y, z on the unit sphere and a weight; ring: radius, angle, height and a weight.
  sphere: Float32Array
  ring: Float32Array
  // The pointer's offsets, sphere then ring, x and y.
  off: Float32Array
  // This frame's ring on screen, worked out once for both its halves (2026-12-15: twice before): x, y and depth.
  ringNow: Float64Array
  last: number
  hover: number
}

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function layout(s: Planet, width: number, height: number) {
  const key = `${width}x${height}`
  if (s.key === key) return
  s.key = key
  const rand = mulberry(11)
  const R = height * SIZE
  // Points spread evenly over the sphere (a Fibonacci sphere), each nudged a little off it, so it reads as dust.
  const n = Math.round(Math.PI * R * R * SPHERE_DENSITY * 2)
  s.sphere = new Float32Array(n * 4)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / n
    const r = Math.sqrt(1 - y * y)
    const a = i * golden + (rand() - 0.5) * 0.6
    const k = 1 + (rand() - 0.5) * 0.025
    s.sphere.set([Math.cos(a) * r * k, y * k, Math.sin(a) * r * k, rand()], i * 4)
  }
  s.ring = new Float32Array(RING_COUNT * 4)
  for (let i = 0; i < RING_COUNT; i += 1) {
    let r: number
    do r = RING_IN + rand() * (RING_OUT - RING_IN)
    while ((r > GAP_IN && r < GAP_OUT) || rand() > 0.55 + 0.45 * Math.sin(r * 23) ** 2)
    s.ring.set([r, rand() * Math.PI * 2, (rand() - 0.5) * 0.03, rand()], i * 4)
  }
  s.off = new Float32Array((n + RING_COUNT) * 2)
  s.ringNow = new Float64Array(RING_COUNT * 3)
}

const scene: CanvasScene<Planet> = {
  setup: (_size, p) => ({
    painter: new DustPainter(),
    glow: p.glow,
    star: p.star,
    indigo: p["series-1"],
    bright: p.bright,
    key: "",
    sphere: new Float32Array(0),
    ring: new Float32Array(0),
    off: new Float32Array(0),
    ringNow: new Float64Array(0),
    last: -1,
    hover: 0,
  }),
  draw(ctx, s, t, pointer, { width, height }) {
    layout(s, width, height)
    ctx.clearRect(0, 0, width, height)
    const dt = s.last < 0 ? 0 : Math.min(Math.max(t - s.last, 0), 0.1)
    s.last = t
    s.hover += ((pointer.inside ? 1 : 0) - s.hover) * (1 - Math.exp(-dt * 4))
    const ease = Math.min(1, dt * 6)
    const R = height * SIZE
    const cx = width / 2
    const cy = height / 2
    const p = s.painter
    p.begin()
    // Moves a particle by the pointer's push, eased, and paints it.
    const put = (i: number, x: number, y: number, wgt: number, core: number, strength: number, scale: number, shadow: number) => {
      // The pointer's push, as the vector flows' (a magnet on Home B, dust.ts); none, and no work, once it has left.
      const [tx, ty] = s.hover < 0.01 ? NO_MOVE : dustMove(x - pointer.x, y - pointer.y, s.hover)
      const ox = (s.off[i * 2] ?? 0) + (tx - (s.off[i * 2] ?? 0)) * ease
      const oy = (s.off[i * 2 + 1] ?? 0) + (ty - (s.off[i * 2 + 1] ?? 0)) * ease
      // Pinned by the pointer (Home B, dust.ts): held at the pointer.
      const pin = p.pin(i)
      s.off[i * 2] = pin ? pin[0] - x : ox
      s.off[i * 2 + 1] = pin ? pin[1] - y : oy
      p.add(pin ? pin[0] : x + ox, pin ? pin[1] : y + oy, wgt, core, strength, scale, shadow, i)
    }
    // The ring: opened toward the viewer, then rolled across the view; first its far half, behind the sphere.
    const [ct, st, rc, rs] = [Math.cos(TILT), Math.sin(TILT), Math.cos(ROLL), Math.sin(ROLL)]
    const now = s.ringNow
    for (let j = 0; j < RING_COUNT; j += 1) {
      const r = s.ring[j * 4]!
      const a = s.ring[j * 4 + 1]! + (t * ORBIT) / Math.pow(r, 1.5)
      const x = r * Math.cos(a)
      const y0 = s.ring[j * 4 + 2]!
      const z = r * Math.sin(a)
      const y2 = y0 * ct - z * st
      now[j * 3] = cx + (x * rc - y2 * rs) * R
      now[j * 3 + 1] = cy - (x * rs + y2 * rc) * R
      now[j * 3 + 2] = y0 * st + z * ct
    }
    const nSphere = s.sphere.length / 4
    const ring = (front: boolean) => {
      for (let j = 0; j < RING_COUNT; j += 1) {
        const qx = now[j * 3]!
        const qy = now[j * 3 + 1]!
        if (now[j * 3 + 2]! > 0 !== front) continue
        // Behind the sphere: hidden where the sphere covers it.
        if (!front && (qx - cx) ** 2 + (qy - cy) ** 2 < R * R) continue
        const r = s.ring[j * 4]!
        const wgt = s.ring[j * 4 + 3]! ** 2.5
        // Brighter at the ring's middle radii; its far half and its outer edge deeper.
        const core = (1 - Math.abs((r - (RING_IN + RING_OUT) / 2) / ((RING_OUT - RING_IN) / 2))) * (front ? 1 : 0.5)
        const shadow = Math.max(0, Math.min(1, (qy - cy) / (R * 1.4)))
        put(nSphere + j, qx, qy, wgt, core, dustStrength(wgt, core) * (front ? 1 : 0.6), 1, shadow)
      }
    }
    ring(false)
    // The sphere, turning about an axis tilted toward the viewer; only its near side.
    const a = t * TURN
    const [ca, sa, cT, sT] = [Math.cos(a), Math.sin(a), Math.cos(0.38), Math.sin(0.38)]
    for (let i = 0; i < nSphere; i += 1) {
      const x0 = s.sphere[i * 4]!
      const y0 = s.sphere[i * 4 + 1]!
      const z0 = s.sphere[i * 4 + 2]!
      const x1 = x0 * ca + z0 * sa
      const z1 = -x0 * sa + z0 * ca
      const y = y0 * cT - z1 * sT
      const z = y0 * sT + z1 * cT
      if (z < 0) continue
      // Lit from the upper left: lit 1 facing the light, 0 side-on; the rest of it in shadow.
      const lit = x1 * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]
      // A little brighter than the ring, so the sphere stands out from it (design lead, 2026-12-12): a floor of 0.12
      // and a fifth more strength.
      const core = Math.min(1, 0.12 + Math.max(0, lit) * (0.45 + 0.6 * z))
      const shadow = Math.max(0, Math.min(1, -lit * 1.6))
      const wgt = dustWeight(s.sphere[i * 4 + 3]!, core)
      // The limb fades a little, so the sphere's edge is soft.
      const strength = Math.min(1, dustStrength(wgt, core) * (0.45 + 0.55 * Math.sqrt(z)) * 1.2)
      put(i, cx + x1 * R, cy + y * R, wgt, core, strength, 0.9 + 0.2 * z, shadow)
    }
    ring(true)
    p.end(ctx, s.glow, s.bright, { x: pointer.x, y: pointer.y, inside: pointer.inside, t, ink: s.star, indigo: s.indigo })
  },
  animate: true,
}

export function DustPlanet({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-auto relative", className)}>
      <SceneCanvas scene={scene} />
    </div>
  )
}
