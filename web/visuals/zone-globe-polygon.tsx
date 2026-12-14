"use client"

import { DustPainter, dustStrength, dustWeight } from "../patterns/explorations/dust"
import { SceneCanvas, type CanvasScene, type Palette } from "./scene"
import { geodesic } from "./vector-globe"

// Multi-AZ in Home A's polygon style (design lead, 2026-12-12, the Enterprise bento's Resilience tile): the same story
// as the dotted zone globe (visuals/zone-globe.tsx; Qdrant Cloud's Multi-AZ: three availability zones in one region,
// replicating to each other, a client request served by one of them; every ten seconds AZ-B goes down for four and the
// request reroutes to AZ-A), drawn on the CTA's vector globe (visuals/vector-globe.tsx): the geodesic mesh, faint at
// the back, the zones as the hero chart's 6px indigo squares, the links as 1px indigo lines, and the labels in the
// chart's label type, 10px mono, a little tracked, in the secondary text color, with no box.
// AZ-A's label above its square, clear of the client's link coming in from the left.
// The composition (design lead's sketch, 2026-12-12): a large globe filling the tile's top, cut by its top edge and
// sides, so only its lower part shows, its curve coming down from the top corners to just above the title. The zones
// sit on that lower part. It rocks a little either way; a zone that's down is gray (status, never amaranth).
// The mesh look sits in the polygon objects' glass (web.css, .web-glass-soft; design lead, 2026-12-14), cut to the
// sphere's outline, its fade running down the part in view.
// look "dust", Home B's (design lead, 2026-12-12: Home B in the particles style, not the polygons): the same globe,
// zones and links, its body the Planet ring's dust instead of the mesh, as Home B's CTA planet. Its indigo links at half
// the opacity, and each moving square or zone ring runs once, then rests (REST), so the effects come less often at the
// same speed (design lead, 2026-12-12: "much less contrast", "the frequency of effects"; every link and ring moving all
// the time before).

const SPLIT = 5
const SQUARE = 6
// The globe's height in the tile: the visual's 128px slot plus the tile's 20px top padding, which it fills to the edge.
const HEIGHT = 148
// The globe's bottom this far above the slot's bottom.
const LIFT = 8
const ZONES = [
  { label: "AZ-A", at: [-38, -17], side: "above" },
  { label: "AZ-B", at: [-36, 19], side: "right" },
  { label: "AZ-C", at: [-57, 2], side: "below" },
] as const
const CLIENT = [-35, -42]
const CYCLE = 10
const DOWN_FROM = 6
const REST = 4

// A run of rate passes per second that rests REST seconds between passes: its place, 0 to 1, or null while resting.
function sparse(t: number, rate: number, offset: number) {
  const cycle = 1 / rate + REST
  const local = (((t + offset) % cycle) + cycle) % cycle
  return local * rate < 1 ? local * rate : null
}

type V = [number, number, number]
type State = {
  p: Palette
  text: string
  pts: V[]
  edges: [number, number][]
  zones: V[]
  client: V
  dust: Dust
  // The mesh look's glass layer behind the canvas.
  glass: HTMLElement | null
}

const fromLatLon = ([lat = 0, lon = 0]: readonly number[]): V => {
  const a = (lat * Math.PI) / 180
  const b = (lon * Math.PI) / 180
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]
}

type Dust = { painter: DustPainter; sphere: Float32Array; key: string }

// The light on the dust globe: from the lower left and in front (y up), so the cap that shows is lit and its far
// right side falls into the two shadow shades.
const LIGHT = (() => {
  const v = [-0.45, -0.3, 0.84]
  const l = Math.hypot(v[0]!, v[1]!, v[2]!)
  return v.map((c) => c / l) as V
})()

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

// Points spread evenly over the sphere (a Fibonacci sphere), each nudged a little off it, as the dust planet's
// (visuals/dust-planet.tsx), about one per 80 px² of the disc, sparser than the planet's 26, as this globe is much
// larger and its labels sit on it.
function dustSphere(d: Dust, R: number) {
  const key = `${Math.round(R)}`
  if (d.key === key) return
  d.key = key
  const rand = mulberry(17)
  const n = Math.round(((Math.PI * R * R) / 80) * 2)
  d.sphere = new Float32Array(n * 4)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / n
    const r = Math.sqrt(1 - y * y)
    const a = i * golden + (rand() - 0.5) * 0.6
    const k = 1 + (rand() - 0.5) * 0.02
    d.sphere.set([Math.cos(a) * r * k, y * k, Math.sin(a) * r * k, rand()], i * 4)
  }
}

// The globe's body in dust: its near side only, and only what the tile shows, painted like every dust pattern. Still
// under the pointer (design lead, 2026-12-12: the zones' routes are this tile's motion; pulled and pinned by it as on
// the dust planet before).
function drawDust(
  ctx: CanvasRenderingContext2D,
  s: State,
  t: number,
  g: { width: number; height: number; R: number; cx: number; cy: number; cs: number; sn: number }
) {
  const d = s.dust
  dustSphere(d, g.R)
  const painter = d.painter
  painter.begin()
  const n = d.sphere.length / 4
  for (let i = 0; i < n; i += 1) {
    const x0 = d.sphere[i * 4]!
    const y0 = d.sphere[i * 4 + 1]!
    const z0 = d.sphere[i * 4 + 2]!
    const x1 = x0 * g.cs + z0 * g.sn
    const z = -x0 * g.sn + z0 * g.cs
    if (z < 0) continue
    const x = g.cx + x1 * g.R
    const y = g.cy - y0 * g.R
    if (y < -8 || y > g.height + 8 || x < -8 || x > g.width + 8) continue
    const lit = x1 * LIGHT[0] + y0 * LIGHT[1] + z * LIGHT[2]
    const core = Math.min(1, 0.12 + Math.max(0, lit) * 0.6 + 0.5 * (1 - z) ** 3)
    const shadow = Math.max(0, Math.min(1, -lit * 1.6))
    const wgt = dustWeight(d.sphere[i * 4 + 3]!, core)
    // Quiet on its face and brighter toward its edge, a lit rim, so the globe's outline reads under the zones, as the
    // mesh's does on Home A.
    const strength = Math.min(1, dustStrength(wgt, core) * (0.4 + 1.4 * (1 - z) ** 3))
    painter.add(x, y, wgt, core, strength, 0.9 + 0.2 * z, shadow, i)
  }
  const { p } = s
  painter.end(ctx, p.glow, p.bright, { x: 0, y: 0, inside: false, t, ink: p.star, indigo: p["series-1"] })
}

const makeScene = (look: "mesh" | "dust"): CanvasScene<State> => ({
  setup: (_size, p, canvas) => {
    const { pts, edges } = geodesic(SPLIT)
    const text = getComputedStyle(canvas).getPropertyValue("--muted-foreground").trim() || p.label
    const dust: Dust = { painter: new DustPainter(), sphere: new Float32Array(0), key: "" }
    const glass = canvas.parentElement?.querySelector<HTMLElement>("[data-polygon-glass]") ?? null
    return { p, text, pts, edges, zones: ZONES.map((z) => fromLatLon(z.at)), client: fromLatLon(CLIENT), dust, glass }
  },
  draw: (ctx, s, t, _pointer, { width, height }) => {
    ctx.clearRect(0, 0, width, height)
    const { p } = s
    const R = Math.min(width * 0.62, 300)
    const cx = width / 2
    const cy = height - LIFT - R
    const yaw = Math.sin(t * 0.18) * 0.22
    const [cs, sn] = [Math.cos(yaw), Math.sin(yaw)]
    const project = ([x, y, z]: V, lift = 1) => {
      const x1 = x * cs + z * sn
      const z1 = -x * sn + z * cs
      return { x: cx + x1 * R * lift, y: cy - y * R * lift, z: z1 }
    }
    if (look === "dust") drawDust(ctx, s, t, { width, height, R, cx, cy, cs, sn })
    else {
      // The polygon objects' glass (web.css, .web-glass-soft) in the sphere's outline, its fade down the part in view.
      if (s.glass) s.glass.style.clipPath = `circle(${R}px at ${cx}px ${cy}px)`
      const at = s.pts.map((v) => project(v))
      // The mesh, as the vector globe's: faint at the back, clearer at the front.
      ctx.lineWidth = 1
      ctx.strokeStyle = p.label
      for (const [i, j] of s.edges) {
        const m = at[i]
        const n = at[j]
        if (!m || !n) continue
        const depth = ((m.z + n.z) / 2 + 1) / 2
        // As the vector globe's lines, at most 18% (design lead, 2026-12-14; 28% before).
        ctx.globalAlpha = 0.025 + 0.155 * depth ** 1.6
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(n.x, n.y)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    ctx.lineWidth = 1

    const quiet = look === "dust"
    const soft = quiet ? 0.5 : 1
    // A moving square or ring's place: phase, its place in the run as before; stagger, seconds apart from the others
    // when they rest between runs (Home B).
    const run = (rate: number, phase: number, stagger: number) =>
      quiet ? sparse(t, rate, phase / rate + stagger) : (t * rate + phase) % 1
    const phase = t % CYCLE
    const down = phase >= DOWN_FROM ? 1 : -1
    const target = down === 1 ? 0 : 1

    // A link between two points on the sphere, lifted off it, with a small square running along it (or none).
    const arc = (a: V, b: V, height: number, color: string, opacity: number, pulse: number | null) => {
      const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
      const point = (u: number) => {
        const ka = Math.sin((1 - u) * angle) / Math.sin(angle)
        const kb = Math.sin(u * angle) / Math.sin(angle)
        const v: V = [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]
        return project(v, 1 + Math.sin(Math.PI * u) * height)
      }
      ctx.strokeStyle = color
      ctx.globalAlpha = opacity * soft
      ctx.beginPath()
      for (let k = 0; k <= 32; k++) {
        const q = point(k / 32)
        if (k === 0) ctx.moveTo(q.x, q.y)
        else ctx.lineTo(q.x, q.y)
      }
      ctx.stroke()
      if (pulse !== null) {
        const q = point(pulse)
        ctx.globalAlpha = 1
        ctx.fillStyle = p.bright
        ctx.fillRect(Math.round(q.x - 1.5), Math.round(q.y - 1.5), 3, 3)
      }
      ctx.globalAlpha = 1
    }
    const pairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 0],
    ]
    pairs.forEach(([i, j], n) => {
      const off = i === down || j === down
      arc(s.zones[i]!, s.zones[j]!, 0.06, off ? p.line : p.glow, off ? 0.6 : 0.9, off ? null : run(0.45, n * 0.33, n * 2))
    })
    arc(s.client, s.zones[target]!, 0.14, p.glow, 0.7, run(0.35, 0, 1))

    ctx.font = `10px ${p.mono}`
    ctx.letterSpacing = "0.5px"
    ctx.textBaseline = "middle"
    // The client: a small square in the text color, its label above it.
    const c = project(s.client)
    ctx.fillStyle = p.star
    ctx.fillRect(Math.round(c.x - 2), Math.round(c.y - 2), 4, 4)
    ctx.fillStyle = s.text
    ctx.textAlign = "center"
    ctx.fillText("CLIENT REQUEST", c.x, c.y - 12)

    // The zones: indigo squares with a square ring going out, or gray while down.
    s.zones.forEach((zone, n) => {
      const { x, y } = project(zone)
      const isDown = n === down
      ctx.fillStyle = isDown ? p.line : p.glow
      ctx.fillRect(Math.round(x - SQUARE / 2), Math.round(y - SQUARE / 2), SQUARE, SQUARE)
      const ring = isDown ? null : run(0.6, n * 0.21, n * 1.5)
      if (ring !== null) {
        const r = SQUARE / 2 + 2 + ring * 8
        ctx.globalAlpha = (1 - ring) * soft
        ctx.strokeStyle = p.glow
        ctx.strokeRect(Math.round(x - r) + 0.5, Math.round(y - r) + 0.5, Math.round(r * 2) - 1, Math.round(r * 2) - 1)
        ctx.globalAlpha = 1
      }
      const side = ZONES[n]!.side
      ctx.fillStyle = isDown ? p.dim : s.text
      ctx.textAlign = side === "right" ? "left" : "center"
      ctx.fillText(ZONES[n]!.label, side === "right" ? x + 10 : x, side === "below" ? y + 14 : side === "above" ? y - 14 : y)
    })
    ctx.letterSpacing = "0px"
  },
  animate: true,
})
const scenes = { mesh: makeScene("mesh"), dust: makeScene("dust") }

// In a compact bento tile's 128px visual slot (sections/bento.tsx), reaching out over the tile's 20px padding to its
// top edge and sides, which cut the globe.
export function ZoneGlobePolygon({ look = "mesh" }: { look?: "mesh" | "dust" }) {
  return (
    <div
      role="img"
      aria-label="Three availability zones in one region, replicating to each other. When one zone goes down, requests go to another zone."
      className="relative -mx-5 -mt-5 w-[calc(100%+40px)] shrink-0 overflow-hidden rounded-t-xl"
      style={{ height: HEIGHT }}
    >
      {/* The mesh in the polygon objects' glass, as the CTA's vector globe (design lead, 2026-12-14). */}
      {look === "mesh" && (
        <div data-polygon-glass="" className="web-shape-glass web-glass-clear web-glass-soft absolute inset-0 border-0" />
      )}
      <SceneCanvas scene={scenes[look]} />
    </div>
  )
}
