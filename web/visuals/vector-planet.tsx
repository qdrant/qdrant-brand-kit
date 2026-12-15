"use client"

import { SceneCanvas, alpha, rgb, type CanvasScene, type Palette, type Pointer } from "./scene"
import { DustPainter } from "../patterns/explorations/dust"
import { rng } from "@qdrant/diagrams/rand"
import { TAU, isDark, prefersStill } from "@qdrant/diagrams/lib"

// The vector planet (home page hero, design lead, 2026-11-30): the hero lab's Vector galaxy (EX-01) rebuilt on the
// website's own canvas runner (visuals/scene.tsx) instead of three.js, so it adds nothing to the page's weight.
// A planet of points spread evenly over a sphere, lit from the upper left, smaller and darker toward the night side,
// in a ring of particles with a gap, tilted toward the viewer and rolled across the view, inner ones orbiting faster; the planet hides the ring behind it, and the
// ring's shadow crosses the planet. The planet turns slowly and leans toward the pointer.
// A query rests on the front of the ring, or follows the pointer around the planet, unseen: no crosshair since
// 2026-12-15, the page's cursor frame marks the pointer. Its 5 nearest points light up and connect to it. On the ring the pointer picks a particle as a vector, as on the dust patterns
// (patterns/explorations/dust.ts), and the page's cursor frame shows its vector beside it, with no spider drawn
// (design lead, 2026-12-15). The nearest point's tag, its id, score and vector in a dark box, is gone that day too.
// At rest (no pointer around the planet), the query stays still on the ring and searches nothing: no lines and no lit
// points (marketing designer, 2026-12-01); with reduced motion it shows the points it finds there instead (design
// lead, 2026-12-09). With no hover (a touch screen) or at a phone's width, there's no query at all, as
// a phone would show it: the planet and its ring alone.

const NS = 1000 // points on the sphere
const NR = 3400 // particles in the ring
const RING_IN = 1.45
const RING_OUT = 2.3
const GAP_IN = 1.82
const GAP_OUT = 1.9
// The ring's opening (how far we look down on it) and its roll across the view, lower left to upper right, like Saturn
// in a photograph (design lead, 2026-11-30).
const TILT = 0.42
const ROLL = 0.3
const ROLL_C = Math.cos(ROLL)
const ROLL_S = Math.sin(ROLL)
const K = 5
const LIGHT = (() => {
  const l = [-0.5, 0.62, 0.6]
  const n = Math.hypot(...l)
  return l.map((v) => v / n) as [number, number, number]
})()
// The planet's lit points, in this many steps of light, each drawn as one path.
const STEPS = 10
// Where the query rests on the ring, and how long it takes to glide back there.
const REST_A = Math.PI / 2 - 0.85
const REST_R = 2.02
const RETURN = 1.1
// The pointer works only inside this ellipse around the planet (in radii), so no line crosses the hero.
const NEAR_X = 2.6
const NEAR_Y = 1.5

type V3 = [number, number, number]

// A turn's sines and cosines, worked out once a frame for all its points (2026-12-15: four for every point before).
type Turn = { cy: number; sy: number; ct: number; st: number }
const turn = (yaw: number, tilt: number): Turn => ({ cy: Math.cos(yaw), sy: Math.sin(yaw), ct: Math.cos(tilt), st: Math.sin(tilt) })

// Turns a point into `out`, so the frame's thousands of points need no new arrays.
function orientBy(o: Turn, x: number, y: number, z: number, out: V3): V3 {
  const x1 = x * o.cy + z * o.sy
  const z1 = -x * o.sy + z * o.cy
  const y2 = y * o.ct - z1 * o.st
  // Then the whole system rolls across the view; the light stays where it is.
  out[0] = x1 * ROLL_C - y2 * ROLL_S
  out[1] = x1 * ROLL_S + y2 * ROLL_C
  out[2] = y * o.st + z1 * o.ct
  return out
}

function orient(x: number, y: number, z: number, yaw: number, tilt: number): V3 {
  return orientBy(turn(yaw, tilt), x, y, z, [0, 0, 0])
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + ((b[i] ?? 0) - v) * t)
const css = ([r = 0, g = 0, b = 0]: number[], a = 1) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${a})`
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

type State = {
  p: Palette
  dark: boolean
  w: number
  h: number
  cx: number
  cy: number
  R: number
  dot: number
  dirs: Float32Array
  ring: Float32Array
  // Screen positions and 3D directions of every point this frame (sphere first, then ring), and which can be found.
  xs: Float32Array
  ys: Float32Array
  vs: Float32Array
  ok: Uint8Array
  hi: Float32Array
  // The light steps' colors, and the ring's two colors.
  steps: string[]
  ringMain: number[]
  ringHot: number[]
  look: { yaw: number; tilt: number }
  query: { x: number; y: number; ready: boolean; near: boolean; fromX: number; fromY: number; since: number }
  shown: Map<number, number>
  last: number
  // Reduced motion: one finished frame.
  still: boolean
  // The dust's pick on the ring's particles, for the cursor frame's vector (patterns/explorations/dust.ts; design lead,
  // 2026-12-15).
  dust: DustPainter
  // No hover, or a phone's width: no query (2026-12-01).
  noQuery: boolean
}

function setup({ width: w, height: h }: { width: number; height: number }, p: Palette): State {
  const dark = isDark({ ...p, bg: p.bg === "transparent" ? p.surface : p.bg })
  // The ring always fits the width, with room on the right (for the tag until 2026-12-15).
  // As large as the canvas allows: the rolled ring's width fits it, with that room kept.
  const a = RING_OUT
  const b = RING_OUT * Math.sin(TILT)
  const across = Math.sqrt(a * a * ROLL_C * ROLL_C + b * b * ROLL_S * ROLL_S)
  const R = Math.max(40, Math.min(h * 0.36, (w * 0.94) / (2 * across)))
  const dirs = new Float32Array(NS * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < NS; i++) {
    const y = 1 - (2 * (i + 0.5)) / NS
    const r = Math.sqrt(1 - y * y)
    dirs.set([Math.cos(i * golden) * r, y, Math.sin(i * golden) * r], i * 3)
  }
  const rand = rng(3)
  const ring = new Float32Array(NR * 4)
  for (let i = 0; i < NR; i++) {
    let r: number
    do r = RING_IN + rand() * (RING_OUT - RING_IN)
    while ((r > GAP_IN && r < GAP_OUT) || rand() > 0.55 + 0.45 * Math.sin(r * 23) ** 2) // bands and the gap
    ring.set([r, rand() * TAU, (rand() - 0.5) * 0.03, Math.pow(rand(), 2.5)], i * 4)
  }
  const deep = rgb(p.violet)
  const main = rgb(p.glow)
  const hot = rgb(p.bright)
  const steps = Array.from({ length: STEPS }, (_, s) => {
    const lit = (s + 0.5) / STEPS
    const c = mix(mix(deep, main, smooth(0.04, 0.45, lit)), hot, smooth(0.5, 1, lit) * 0.8)
    return css(c, 0.12 + 0.88 * lit)
  })
  const N = NS + NR
  return {
    p,
    dark,
    w,
    h,
    cx: w * 0.5,
    cy: h * 0.5,
    R,
    dot: R * Math.sqrt((4 * Math.PI) / NS) * 0.42,
    dirs,
    ring,
    dust: new DustPainter(),
    xs: new Float32Array(N),
    ys: new Float32Array(N),
    vs: new Float32Array(N * 3),
    ok: new Uint8Array(N),
    hi: new Float32Array(N),
    steps,
    ringMain: main,
    ringHot: hot,
    look: { yaw: 0, tilt: TILT },
    query: { x: 0, y: 0, ready: false, near: false, fromX: 0, fromY: 0, since: 0 },
    shown: new Map(),
    last: -1,
    still: prefersStill(),
    noQuery: typeof window !== "undefined" && window.matchMedia("(hover: none), (max-width: 767px)").matches,
  }
}

// A flat-top hexagon into the current path.
function hex(path: Path2D, x: number, y: number, r: number) {
  if (r < 1.4) {
    path.rect(x - r, y - r, r * 2, r * 2)
    return
  }
  const h = r * 0.866
  path.moveTo(x + r, y)
  path.lineTo(x + r / 2, y + h)
  path.lineTo(x - r / 2, y + h)
  path.lineTo(x - r, y)
  path.lineTo(x - r / 2, y - h)
  path.lineTo(x + r / 2, y - h)
  path.closePath()
}

function draw(ctx: CanvasRenderingContext2D, s: State, t: number, pointer: Pointer) {
  const { p, cx, cy, R, w, h } = s
  const dt = s.last < 0 ? 1 / 60 : Math.min(0.1, Math.max(0, t - s.last))
  s.last = t
  ctx.clearRect(0, 0, w, h)

  // The planet turns slowly, and leans toward the pointer while it's around the planet.
  const near =
    !s.noQuery &&
    pointer.inside &&
    ((pointer.x - cx) / (R * NEAR_X)) ** 2 + ((pointer.y - cy) / (R * NEAR_Y)) ** 2 < 1
  const k = 1 - Math.exp(-dt * 2)
  const px = near ? (pointer.x - cx) / w : 0
  const py = near ? (pointer.y - cy) / h : 0
  s.look.yaw += (t * 0.06 + px * 0.9 - s.look.yaw) * k
  s.look.tilt += (TILT + py * 0.25 - s.look.tilt) * k
  const { yaw, tilt } = s.look

  // A soft light under the planet and its atmosphere, in the data's colors.
  // It fades out inside the canvas, so it never shows an edge.
  const under = ctx.createRadialGradient(cx, cy + R * 0.2, R * 0.4, cx, cy + R * 0.2, Math.min(R * 1.8, h - cy - R * 0.2, cx))
  under.addColorStop(0, alpha(p.violet, s.dark ? 0.4 : 0.45))
  under.addColorStop(1, alpha(p.violet, 0))
  ctx.fillStyle = under
  ctx.fillRect(0, 0, w, h)
  // The inner circle stays inside the outer one (0.28 off center + 0.85 < 1.18): when it pokes out, canvas draws the
  // gradient as a cone, with a hard curved line at the top-left (2026-12-01).
  const air = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.85, cx, cy, R * 1.18)
  air.addColorStop(0, alpha(p.glow, s.dark ? 0.22 : 0.18))
  air.addColorStop(1, alpha(p.glow, 0))
  ctx.fillStyle = air
  ctx.beginPath()
  ctx.arc(cx, cy, R * 1.2, 0, TAU)
  ctx.fill()
  // The planet's body hides the stars behind it.
  ctx.fillStyle = s.dark ? alpha(p.surface, 0.6) : alpha(p.haze, 0.9)
  ctx.beginPath()
  ctx.arc(cx, cy, R * 1.01, 0, TAU)
  ctx.fill()

  // The sphere's points, by light step.
  const paths = Array.from({ length: STEPS }, () => new Path2D())
  const n = orient(0, 1, 0, 0, tilt)
  const sphereTurn = turn(yaw, tilt)
  const ringTurn = turn(0, tilt)
  const v: V3 = [0, 0, 0]
  for (let i = 0; i < NS; i++) {
    orientBy(sphereTurn, s.dirs[i * 3]!, s.dirs[i * 3 + 1]!, s.dirs[i * 3 + 2]!, v)
    const x = cx + v[0] * R
    const y = cy - v[1] * R
    s.xs[i] = x
    s.ys[i] = y
    s.vs[i * 3] = v[0]
    s.vs[i * 3 + 1] = v[1]
    s.vs[i * 3 + 2] = v[2]
    s.ok[i] = v[2] > 0.08 ? 1 : 0
    const front = smooth(-0.02, 0.22, v[2])
    if (front <= 0) continue
    let lit = smooth(-0.3, 0.95, v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2])
    // The ring's shadow: follow the light from this point to the ring's plane.
    const dn = LIGHT[0] * n[0] + LIGHT[1] * n[1] + LIGHT[2] * n[2]
    const tt = -(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / dn
    if (tt > 0) {
      const rr = Math.sqrt((v[0] + tt * LIGHT[0]) ** 2 + (v[1] + tt * LIGHT[1]) ** 2 + (v[2] + tt * LIGHT[2]) ** 2)
      if (rr > RING_IN && rr < RING_OUT && !(rr > GAP_IN && rr < GAP_OUT)) lit *= 0.4
    }
    const hi = s.hi[i]!
    const step = Math.min(STEPS - 1, Math.floor((lit * front + hi * 0.4) * STEPS))
    const size = (0.16 + 0.84 * Math.pow(lit, 0.85)) * s.dot * (0.5 + 0.5 * front) * (1 + 0.5 * hi)
    hex(paths[step]!, x, y, Math.max(0.6, size))
  }
  paths.forEach((path, step) => {
    ctx.fillStyle = s.steps[step]!
    ctx.fill(path)
  })

  // The ring's particles, in a few shades: hidden behind the planet, dark in its shadow.
  const shades = 6
  const ringPaths = Array.from({ length: shades * 2 }, () => new Path2D())
  s.dust.begin()
  for (let j = 0; j < NR; j++) {
    const r = s.ring[j * 4]!
    const a = s.ring[j * 4 + 1]! + (t * 0.2) / Math.pow(r, 1.5) // inner particles orbit faster
    orientBy(ringTurn, r * Math.cos(a), s.ring[j * 4 + 2]!, r * Math.sin(a), v)
    const i = NS + j
    const x = cx + v[0] * R
    const y = cy - v[1] * R
    s.xs[i] = x
    s.ys[i] = y
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    s.vs[i * 3] = v[0] / len
    s.vs[i * 3 + 1] = v[1] / len
    s.vs[i * 3 + 2] = v[2] / len
    const hidden = v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1
    s.ok[i] = hidden ? 0 : 1
    if (hidden) continue
    const pl = v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2]
    const shadow =
      pl < 0 && (v[0] - pl * LIGHT[0]) ** 2 + (v[1] - pl * LIGHT[1]) ** 2 + (v[2] - pl * LIGHT[2]) ** 2 < 1 ? 0.1 : 1
    const wgt = s.ring[j * 4 + 3]!
    // The brighter lit particles are vectors the pointer can pick, as the dust's are.
    if (wgt > 0.5 && shadow === 1) s.dust.pick(x, y, j)
    const hi = s.hi[i]!
    const strength = Math.min(1, shadow * (0.32 + 0.68 * wgt) + hi)
    const shade = Math.min(shades - 1, Math.floor(strength * shades))
    const size = (1.3 + 1.6 * wgt + hi * 3) / 2
    ringPaths[shade + (wgt > 0.5 ? shades : 0)]!.rect(x - size / 2, y - size / 2, size, size)
  }
  ringPaths.forEach((path, idx) => {
    const shade = idx % shades
    const color = idx >= shades ? mix(s.ringMain, s.ringHot, 0.8) : mix(s.ringMain, s.ringHot, 0.35)
    ctx.fillStyle = css(color, (shade + 0.5) / shades)
    ctx.fill(path)
  })
  // The pointer picks a ring particle as a vector for the page's cursor frame, with no spider drawn (bare).
  s.dust.spider(ctx, { x: pointer.x, y: pointer.y, inside: pointer.inside && !s.noQuery, t, ink: p.star, indigo: p["series-1"], still: s.still, bare: true })

  // The query: the pointer while it's around the planet, or its rest spot on the front of the ring.
  const q = s.query
  const rest = orient(REST_R * Math.cos(REST_A), 0, REST_R * Math.sin(REST_A), 0, TILT)
  const restX = cx + rest[0] * R
  const restY = cy - rest[1] * R
  if (near) {
    const qk = q.ready ? 1 - Math.exp(-dt * 7) : 1
    q.x += (pointer.x - q.x) * qk
    q.y += (pointer.y - q.y) * qk
  } else {
    if (q.near || !q.ready) {
      q.fromX = q.ready ? q.x : restX
      q.fromY = q.ready ? q.y : restY
      q.since = t
    }
    const back = inOut(Math.min(1, (t - q.since) / RETURN))
    q.x = q.fromX + (restX - q.fromX) * back
    q.y = q.fromY + (restY - q.fromY) * back
  }
  q.near = near
  q.ready = true

  // Its nearest points, within reach (0.9 radii), nearest first: only while the pointer is around the planet. At rest
  // the query searches nothing, so nothing changes on its own as the planet turns under it (2026-12-01). With reduced
  // motion the planet holds still, so the query at rest shows a found point, its lines and lit neighbors
  // (design lead, 2026-12-09: a tag that never left its zeros read as broken; the tag is gone since 2026-12-15).
  const searching = near || s.still
  const reach = (R * 0.9) ** 2
  const best: [number, number][] = []
  for (let i = 0; searching && i < NS + NR; i++) {
    if (!s.ok[i]) continue
    const d2 = (s.xs[i]! - q.x) ** 2 + (s.ys[i]! - q.y) ** 2
    if (d2 > reach) continue
    if (best.length < K || d2 < best[best.length - 1]![0]) {
      best.push([d2, i])
      best.sort((a, b) => a[0] - b[0])
      if (best.length > K) best.pop()
    }
  }
  const ids = new Set(best.map(([, i]) => i))
  for (const i of [...s.shown.keys()]) if (!ids.has(i)) s.shown.delete(i)
  for (const i of ids) if (!s.shown.has(i)) s.shown.set(i, t)
  const e = s.still ? 1 : 1 - Math.exp(-dt * 10)
  for (let i = 0; i < NS + NR; i++) {
    const target = ids.has(i) ? 1 : 0
    if (s.hi[i] !== target) s.hi[i] = Math.abs(target - s.hi[i]!) < 0.01 ? target : s.hi[i]! + (target - s.hi[i]!) * e
  }

  // Lines draw out to each neighbor, and rings settle around them.
  ctx.save()
  ctx.lineWidth = 1
  best.forEach(([, i], rank) => {
    const prog = s.still ? 1 : Math.min(1, (t - (s.shown.get(i) ?? t)) / 0.28)
    const ease = 1 - (1 - prog) ** 3
    const x = q.x + (s.xs[i]! - q.x) * ease
    const y = q.y + (s.ys[i]! - q.y) * ease
    ctx.strokeStyle = rank === 0 ? p.bright : p.glow
    ctx.globalAlpha = 0.75 - rank * 0.1
    ctx.beginPath()
    ctx.moveTo(q.x, q.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.globalAlpha = (0.8 - rank * 0.1) * ease
    ctx.strokeStyle = p.bright
    ctx.beginPath()
    ctx.arc(s.xs[i]!, s.ys[i]!, 4 + 6 * (1 - ease) + (rank === 0 ? 1.5 : 0), 0, TAU)
    ctx.stroke()
  })
  ctx.restore()
}

const scene: CanvasScene<State> = { setup, draw, animate: true }

export function VectorPlanet({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="A planet of vectors in a ring of points: a query finds its five nearest points"
      // From lg the planet takes the right column and reaches into the page's margin on the right (up to 112px) and
      // into the hero's padding above and below (48px each), so it's larger without coming nearer the text.
      className={
        className ??
        "relative aspect-[4/3] w-[37rem] max-w-full [--web-scene-bg:transparent] lg:-my-12 lg:w-[calc(100%+clamp(0px,(100vw-1200px)/2-24px,112px))] lg:max-w-none"
      }
    >
      <SceneCanvas scene={scene} />
    </div>
  )
}
