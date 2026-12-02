"use client"

import { SceneCanvas, alpha, clear, type CanvasScene, type Palette } from "./scene"

// The Partners hero (proposal, 2026-12-02): the partner network on a dotted globe, after the zone globe
// (zone-globe.tsx). The globe turns slowly; the home cities of the partners named on qdrant.tech's /partners/ light up
// as they come round (Warsaw, New York and Paris for Airnauts, Hyderabad, Sarajevo, Berlin, Seongnam, Israel, York,
// São José dos Campos, Hamamatsu, and tkxel's Portugal, Saudi Arabia and Pakistan), each with a ring, and arcs carry a
// pulse between neighbors. No labels: it's the hero's backdrop, the directory below names them. Holds still for
// reduced motion (the scene runtime draws t = 12).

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
type State = { w: number; h: number; p: Palette; dots: V[]; cities: V[] }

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
    const project = ([x, y, z]: V, lift = 1) => {
      const x1 = x * cy0 + z * sy0
      const z1 = -x * sy0 + z * cy0
      const y2 = y * cx0 - z1 * sx0
      const z2 = y * sx0 + z1 * cx0
      return { x: cx + x1 * R * lift, y: cy - y2 * R * lift, z: z2 }
    }

    clear(ctx, p, w, h)

    const air = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.3)
    air.addColorStop(0, alpha(p.glow, 0))
    air.addColorStop(0.25, alpha(p.glow, 0.12))
    air.addColorStop(1, alpha(p.glow, 0))
    ctx.fillStyle = air
    ctx.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8)
    ctx.strokeStyle = p.line
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()

    for (const dot of s.dots) {
      const { x, y, z } = project(dot)
      if (z < 0) {
        ctx.globalAlpha = 0.06
        ctx.fillStyle = p.dim
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1)
        continue
      }
      ctx.globalAlpha = 0.12 + 0.6 * z
      ctx.fillStyle = p.star
      ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2)
    }
    ctx.globalAlpha = 1

    // An arc between two points, lifted off the sphere, with a pulse at u.
    const arc = (a: V, b: V, u: number) => {
      const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
      const height = 0.08 + angle * 0.12
      const point = (k: number) => {
        const ka = Math.sin((1 - k) * angle) / Math.sin(angle)
        const kb = Math.sin(k * angle) / Math.sin(angle)
        return project([a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb], 1 + Math.sin(Math.PI * k) * height)
      }
      ctx.strokeStyle = p.glow
      let prev = point(0)
      for (let k = 1; k <= 32; k++) {
        const next = point(k / 32)
        ctx.globalAlpha = Math.max(0, Math.min(prev.z, next.z) + 0.15) * 0.75
        ctx.beginPath()
        ctx.moveTo(prev.x, prev.y)
        ctx.lineTo(next.x, next.y)
        ctx.stroke()
        prev = next
      }
      const at = point(u)
      if (at.z > 0) {
        ctx.globalAlpha = Math.min(1, at.z + 0.3)
        ctx.fillStyle = p.bright
        ctx.fillRect(at.x - 1.5, at.y - 1.5, 3, 3)
      }
      ctx.globalAlpha = 1
    }
    LINKS.forEach(([i, j], n) => arc(s.cities[i]!, s.cities[j]!, (t * 0.22 + n * 0.17) % 1))

    // The cities: a bright square and a ring that grows and fades.
    s.cities.forEach((city, n) => {
      const { x, y, z } = project(city)
      if (z < 0.05) return
      ctx.globalAlpha = Math.min(1, z * 1.4)
      ctx.fillStyle = p.bright
      ctx.fillRect(x - 2, y - 2, 4, 4)
      const ring = (t * 0.4 + n * 0.13) % 1
      ctx.globalAlpha = (1 - ring) * z * 0.8
      ctx.strokeStyle = p.bright
      ctx.beginPath()
      ctx.arc(x, y, 4 + ring * 12, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1
    })
  },
}

// The Partners hero visual, square, with no background of its own.
export function PartnersHero() {
  return (
    <div
      role="img"
      aria-label="A dotted globe turning slowly, the partners' home cities lit and linked by arcs."
      className="relative aspect-square w-[520px] max-w-full [--web-scene-bg:transparent]"
    >
      <SceneCanvas scene={scene} />
    </div>
  )
}
