"use client"

import { SceneCanvas, alpha, clear, type CanvasScene, type Palette } from "./scene"

// The Partners hero (proposal, 2026-12-02): the partner network on a dotted globe, after the zone globe
// (zone-globe.tsx). The globe turns slowly; the home cities of the partners named on qdrant.tech's /partners/ light up
// as they come round (Warsaw, New York and Paris for Airnauts, Hyderabad, Sarajevo, Berlin, Seongnam, Israel, York,
// São José dos Campos, Hamamatsu, and tkxel's Portugal, Saudi Arabia and Pakistan), each with a ring, and arcs carry a
// pulse between neighbors. No labels: it's the hero's backdrop, the directory below names them. Holds still for
// reduced motion (the scene runtime draws t = 12). It fills the height of its box, square, so the canvas never runs
// past the box (the page hero's visual is 4:3).

const N = 1600
const TILT = 0.38
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const CITIES: [number, number][] = [
  [52.2, 21.0], [40.7, -74.0], [48.9, 2.3], [17.4, 78.5], [43.9, 18.4], [52.5, 13.4], [37.4, 127.1],
  [32.1, 34.8], [54.0, -1.1], [-23.2, -45.9], [34.7, 137.7], [38.7, -9.1], [24.7, 46.7], [31.5, 74.3],
]
// Arcs between neighbors, by index in CITIES.
const LINKS: [number, number][] = [
  [0, 5], [5, 2], [2, 8], [8, 1], [1, 9], [2, 11], [4, 0], [4, 7], [7, 12], [12, 13], [13, 3], [3, 6], [6, 10], [11, 9],
]

type V = [number, number, number]
// air: the glow gradient, made on the first frame after a setup (a resize or a theme change) and kept until the next.
type State = { w: number; h: number; p: Palette; dots: V[]; cities: V[]; air?: CanvasGradient }

// Strokes and dots are drawn in a few batches, one per step of opacity, so a frame is a handful of draw calls.
const STEPS = 8
// An arc segment's opacity is (its depth + 0.15) x 0.75, so the nearest reach 0.8625.
const ARC_TOP = 1.15 * 0.75

const fromLatLon = ([lat, lon]: readonly [number, number]): V => {
  const a = (lat * Math.PI) / 180
  const b = (lon * Math.PI) / 180
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]
}

const scene: CanvasScene<State> = {
  setup({ width: w, height: h }, p) {
    const dots: V[] = []
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      dots.push([Math.cos(GOLDEN * i) * r, y, Math.sin(GOLDEN * i) * r])
    }
    return { w, h, p, dots, cities: CITIES.map(fromLatLon) }
  },
  draw(ctx, s, t) {
    const { p, w, h } = s
    const R = Math.min(w, h) * 0.4
    const cx = w * 0.5
    const cy = h * 0.5
    // Europe in front at rest, turning slowly east.
    const yaw = (-20 * Math.PI) / 180 - t * 0.06
    const cy0 = Math.cos(yaw)
    const sy0 = Math.sin(yaw)
    const cx0 = Math.cos(TILT)
    const sx0 = Math.sin(TILT)
    // Projects into one scratch point, so the dots and the arcs' points allocate nothing; read it before projecting
    // again. A frame still makes its 16 paths (8 for the dots, 8 for the arcs) and a few small closures.
    const o = { x: 0, y: 0, z: 0 }
    const project = (x: number, y: number, z: number, lift = 1) => {
      const x1 = x * cy0 + z * sy0
      const z1 = -x * sy0 + z * cy0
      o.x = cx + x1 * R * lift
      o.y = cy - (y * cx0 - z1 * sx0) * R * lift
      o.z = y * sx0 + z1 * cx0
      return o
    }

    clear(ctx, p, w, h)

    if (!s.air) {
      s.air = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.3)
      s.air.addColorStop(0, alpha(p.glow, 0))
      s.air.addColorStop(0.25, alpha(p.glow, 0.12))
      s.air.addColorStop(1, alpha(p.glow, 0))
    }
    ctx.fillStyle = s.air
    ctx.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8)
    ctx.strokeStyle = p.line
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()

    // The dots on the near side, brighter toward the viewer (the far side, nearly invisible, isn't drawn): each dot
    // is projected once and goes into the path for its step of opacity, and each path is filled once.
    const specks = Array.from({ length: STEPS }, () => new Path2D())
    for (const [x, y, z] of s.dots) {
      const at = project(x, y, z)
      if (at.z < 0) continue
      specks[Math.min(STEPS - 1, Math.floor(at.z * STEPS))]!.rect(at.x - 0.6, at.y - 0.6, 1.2, 1.2)
    }
    ctx.fillStyle = p.star
    specks.forEach((path, step) => {
      // Each step drawn at its top, so the nearest dots reach 0.72, as when each dot had its own opacity.
      ctx.globalAlpha = 0.12 + 0.6 * ((step + 1) / STEPS)
      ctx.fill(path)
    })

    // The arcs between neighbors, lifted off the sphere, fading where they pass behind it: every segment of every
    // arc goes into the path for its step of opacity, and each path is stroked once. Each arc carries a pulse.
    const SEGMENTS = 32
    const paths = Array.from({ length: STEPS }, () => new Path2D())
    const pulses: number[] = []
    LINKS.forEach(([i, j], n) => {
      const a = s.cities[i]!
      const b = s.cities[j]!
      const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
      const height = 0.08 + angle * 0.12
      const point = (k: number) => {
        const ka = Math.sin((1 - k) * angle) / Math.sin(angle)
        const kb = Math.sin(k * angle) / Math.sin(angle)
        return project(a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb, 1 + Math.sin(Math.PI * k) * height)
      }
      let { x: px, y: py, z: pz } = point(0)
      for (let k = 1; k <= SEGMENTS; k++) {
        const { x, y, z } = point(k / SEGMENTS)
        const opacity = Math.max(0, Math.min(pz, z) + 0.15) * 0.75
        if (opacity > 0) {
          const path = paths[Math.min(STEPS - 1, Math.floor((opacity / ARC_TOP) * STEPS))]!
          path.moveTo(px, py)
          path.lineTo(x, y)
        }
        px = x
        py = y
        pz = z
      }
      const at = point((t * 0.22 + n * 0.17) % 1)
      if (at.z > 0) pulses.push(at.x, at.y, Math.min(1, at.z + 0.3))
    })
    ctx.strokeStyle = p.glow
    paths.forEach((path, step) => {
      // Each step drawn at its top, so the nearest segments reach ARC_TOP, as when each had its own opacity.
      ctx.globalAlpha = ((step + 1) / STEPS) * ARC_TOP
      ctx.stroke(path)
    })
    ctx.fillStyle = p.bright
    for (let k = 0; k < pulses.length; k += 3) {
      ctx.globalAlpha = pulses[k + 2]!
      ctx.fillRect(pulses[k]! - 1.5, pulses[k + 1]! - 1.5, 3, 3)
    }
    ctx.globalAlpha = 1

    // The cities: a bright square and a ring that grows and fades.
    ctx.strokeStyle = p.bright
    s.cities.forEach(([cx1, cy1, cz1], n) => {
      const { x, y, z } = project(cx1, cy1, cz1)
      if (z < 0.05) return
      ctx.globalAlpha = Math.min(1, z * 1.4)
      ctx.fillRect(x - 2, y - 2, 4, 4)
      const ring = (t * 0.4 + n * 0.13) % 1
      ctx.globalAlpha = (1 - ring) * z * 0.8
      ctx.beginPath()
      ctx.arc(x, y, 4 + ring * 12, 0, Math.PI * 2)
      ctx.stroke()
    })
    ctx.globalAlpha = 1
  },
}

// The Partners hero visual, square, with no background of its own.
export function PartnersHero() {
  return (
    <div
      role="img"
      aria-label="A dotted globe turning slowly, the partners' home cities lit and linked by arcs."
      className="relative aspect-square h-full max-h-[520px] max-w-full [--web-scene-bg:transparent]"
    >
      <SceneCanvas scene={scene} />
    </div>
  )
}
