"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"
import { TAU, crosshair, isDark, prefersStill } from "@qdrant/diagrams/lib"
import { rng } from "@qdrant/diagrams/rand"

import { CopyButton } from "../lib/copy-button"
import { ScrambleText } from "../lib/scramble-text"
import { tabClass } from "../lib/tabs"
import { useReducedMotion } from "../lib/use-reduced-motion"
import { useCycle } from "./home-relaunch"
import { SceneCanvas, alpha, rgb, type CanvasScene, type Palette, type Pointer } from "./scene"

// The vector morph (Home B's hero, design lead, 2026-12-15): the hero lab's Vector Morph (variation 18) rebuilt on the
// vector planet (vector-planet.tsx) and the website's canvas runner, in the hero chart's place and frame: the same points
// seen three ways, switched by the chart's tabs, with the Qdrant call behind each view in the chart's code window.
//
// The data is kept true to Qdrant (documentation, 2026-12-15):
// - The collection is the sphere's points, 1,200 of them, each a unit vector standing in for an embedding, the rest of
//   its dimensions left out (as on the vector planet). The ring is dust, not data. Ids run from 1 to 1,200: a point's id
//   is an unsigned integer or a UUID (manage-data/points), so none is larger than the collection.
// - Scores are cosine similarities between the vectors themselves, larger is closer (search/search), never a distance
//   measured on the screen: the same points are the nearest in every view, whatever their place in it.
// - Sphere: the pointer is a query, and its 5 nearest points light up, joined to it (a query with limit 5).
// - Clusters: the points as a 2D map, grouped into 8 clusters, the way the Distance Matrix API is used for clustering and
//   for maps like UMAP (search/explore, articles/distance-based-exploration): each point's nearest neighbors, sampled
//   from the collection. The map keeps near vectors near, so a cluster is a slice of the sphere, and next to the slices
//   beside it. Hovering a point shows its row of the matrix: its 5 nearest neighbors and their scores.
// - Quantized: the same vectors as Qdrant stores them with scalar quantization, each float32 component as a uint8, 4x
//   smaller (manage-data/quantization), in id order, each cell shaded by its first code. Storage order isn't similarity:
//   hovering a cell shows that point's floats and their codes.
// Left alone the views take turns, every 7.5s like the hero chart's presets, until a tab is picked; the pointer over the
// visual holds the turn. At rest nothing is searched and the tag reads zero on the ring, as on the vector planet
// (marketing designer, 2026-12-01). No hover, or a phone's width: no query and no tag, the views alone. Reduced motion:
// one still frame of the picked view, the sphere's query showing what it finds at rest (design lead, 2026-12-09).

export const VIEWS = ["Sphere", "Clusters", "Quantized"] as const

// The call behind each view, in the chart's code window. The query's vector is shortened, as a 3D stand-in for an
// embedding; the scalar config is the documentation's (manage-data/quantization).
const CODE: Record<number, string[]> = {
  0: ["POST /collections/docs/points/query", '{ "query": [0.21, -0.48, 0.85, ...], "limit": 5 }'],
  1: ["POST /collections/docs/points/search/matrix/offsets", '{ "sample": 1200, "limit": 5 }'],
  2: ["PATCH /collections/docs", '{ "quantization_config": { "scalar": { "type": "int8" } } }'],
}

const NS = 1200 // points: the collection
const NR = 3000 // dust in the ring
const NC = 8 // clusters
const K = 5
const RING_IN = 1.45
const RING_OUT = 2.3
const GAP_IN = 1.82
const GAP_OUT = 1.9
const TILT = 0.42
const ROLL = 0.3
const ROLL_C = Math.cos(ROLL)
const ROLL_S = Math.sin(ROLL)
const LIGHT = (() => {
  const l = [-0.5, 0.62, 0.6]
  const n = Math.hypot(...l)
  return l.map((v) => v / n) as [number, number, number]
})()
const STEPS = 10
const REST_A = Math.PI / 2 - 0.85
const REST_R = 2.02
const MORPH = 2 // seconds from one view to the next (2.4 before, 20% faster: design lead, 2026-12-15)
const PATCH = 0.2 // a cluster's patch on the map, in the map's half-height
const COUNT = 0.35
const NEAR_X = 2.6
const NEAR_Y = 1.5

type V3 = [number, number, number]

function orient(x: number, y: number, z: number, yaw: number, tilt: number): V3 {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const x1 = x * cy + z * sy
  const z1 = -x * sy + z * cy
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  const y2 = y * ct - z1 * st
  return [x1 * ROLL_C - y2 * ROLL_S, x1 * ROLL_S + y2 * ROLL_C, y * st + z1 * ct]
}
// Back from the view to the planet's own frame, so a query made on the screen is a vector in the collection.
function unorient(x: number, y: number, z: number, yaw: number, tilt: number): V3 {
  const x1 = x * ROLL_C + y * ROLL_S
  const y2 = -x * ROLL_S + y * ROLL_C
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  const yy = y2 * ct + z * st
  const z1 = -y2 * st + z * ct
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  return [x1 * cy - z1 * sy, yy, x1 * sy + z1 * cy]
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + ((b[i] ?? 0) - v) * t)
const css = ([r = 0, g = 0, b = 0]: number[], a = 1) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${a})`
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
// A float in [-1, 1] as scalar quantization stores it: a uint8, the range split in 256 steps.
const code = (v: number) => Math.max(0, Math.min(255, Math.round(((v + 1) / 2) * 255)))

type Found = { from: number; hits: [number, number][] } // the query's point (-1 for the pointer) and its hits, [index, score]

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
  cluster: Uint8Array
  seed: Float32Array
  // On the map: each point's place around its cluster's center, in the map box's half-height.
  local: Float32Array
  centers: [number, number][]
  shapes: { sx: number; sy: number; turn: number }[]
  counts: number[]
  ring: Float32Array
  // The map and the grid's box: center and half-size.
  box: { x: number; y: number; hw: number; hh: number }
  cell: number
  cols: number
  xs: Float32Array
  ys: Float32Array
  hi: Float32Array
  steps: string[]
  ringMain: number[]
  ringHot: number[]
  look: { yaw: number; tilt: number }
  view: { from: number; to: number; start: number; prog: number }
  found: Found
  shown: Map<number, number>
  tag: { x: number; y: number; ready: boolean; opacity: number }
  count: number
  counted: { i: number; score: number }
  last: number
  still: boolean
  noTag: boolean
}

function setup({ width: w, height: h }: { width: number; height: number }, p: Palette, view: number): State {
  const dark = isDark({ ...p, bg: p.bg === "transparent" ? p.surface : p.bg })
  const a = RING_OUT
  const b = RING_OUT * Math.sin(TILT)
  const across = Math.sqrt(a * a * ROLL_C * ROLL_C + b * b * ROLL_S * ROLL_S)
  const R = Math.max(40, Math.min(h * 0.36, (w * 0.96) / (2 * across)))
  const rand = rng(7)
  const dirs = new Float32Array(NS * 3)
  const cluster = new Uint8Array(NS)
  const seed = new Float32Array(NS)
  const local = new Float32Array(NS * 2)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < NS; i++) {
    const y = 1 - (2 * (i + 0.5)) / NS
    const r = Math.sqrt(1 - y * y)
    const x = Math.cos(i * golden) * r
    const z = Math.sin(i * golden) * r
    dirs.set([x, y, z], i * 3)
    // A cluster is a slice of the sphere, by longitude; on the map, the slice is opened flat around its center, its
    // longitude across and its latitude down, squeezed into a round patch, so neighbors on the sphere stay neighbors.
    const lon = (Math.atan2(z, x) + Math.PI) / TAU
    const k = Math.min(NC - 1, Math.floor(lon * NC))
    cluster[i] = k
    seed[i] = rand()
    const u = ((lon * NC - k) * 2 - 1) * 0.96
    const v = -y * 0.96
    const jx = (rand() - 0.5) * 0.16
    const jy = (rand() - 0.5) * 0.16
    local.set([u * Math.sqrt(1 - (v * v) / 2) + jx, v * Math.sqrt(1 - (u * u) / 2) + jy], i * 2)
  }
  // The clusters' centers on a loop, in slice order, so the slices next to each other on the sphere are next to each
  // other on the map, as a map of a sphere's surface comes out; unevenly, like a real map rather than a diagram: each
  // patch its own size, stretch and turn.
  const centers: [number, number][] = Array.from({ length: NC }, (_, k) => {
    // Half a step off the horizontal, so no two clusters stack at the map's sides, where the loop is tightest.
    const ang = ((k + 0.5) / NC) * TAU + (rand() - 0.5) * 0.12
    const r = 0.9 + rand() * 0.1
    return [Math.cos(ang) * 0.86 * r, Math.sin(ang) * 0.9 * r]
  })
  const shapes = Array.from({ length: NC }, () => ({ sx: 1 + rand() * 0.2, sy: 0.8 + rand() * 0.2, turn: rand() * TAU }))
  const counts = Array.from({ length: NC }, (_, k) => cluster.filter((c) => c === k).length)
  const ring = new Float32Array(NR * 4)
  for (let i = 0; i < NR; i++) {
    let r: number
    do r = RING_IN + rand() * (RING_OUT - RING_IN)
    while ((r > GAP_IN && r < GAP_OUT) || rand() > 0.55 + 0.45 * Math.sin(r * 23) ** 2)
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
  const box = { x: w * 0.5, y: h * 0.5, hw: Math.min(w * 0.44, 280), hh: h * 0.4 }
  const cell = Math.max(4, Math.sqrt((4 * box.hw * box.hh) / NS) * 0.94)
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
    cluster,
    seed,
    local,
    centers,
    shapes,
    counts,
    ring,
    box,
    cell,
    cols: Math.max(10, Math.floor((2 * box.hw) / cell)),
    xs: new Float32Array(NS),
    ys: new Float32Array(NS),
    hi: new Float32Array(NS),
    steps,
    ringMain: main,
    ringHot: hot,
    look: { yaw: 0, tilt: TILT },
    view: { from: view, to: view, start: -99, prog: 1 },
    found: { from: -1, hits: [] },
    shown: new Map(),
    tag: { x: 0, y: 0, ready: false, opacity: 0 },
    count: 0,
    counted: { i: -1, score: 0 },
    last: -1,
    still: prefersStill(),
    noTag: typeof window !== "undefined" && window.matchMedia("(hover: none), (max-width: 767px)").matches,
  }
}

function hex(path: Path2D, x: number, y: number, r: number) {
  if (r < 1.4) {
    path.rect(x - r, y - r, r * 2, r * 2)
    return
  }
  const hh = r * 0.866
  path.moveTo(x + r, y)
  path.lineTo(x + r / 2, y + hh)
  path.lineTo(x - r / 2, y + hh)
  path.lineTo(x - r, y)
  path.lineTo(x - r / 2, y - hh)
  path.lineTo(x + r / 2, y - hh)
  path.closePath()
}

// The k nearest points to a vector, by cosine similarity (the vectors are unit length, so a dot product), leaving out
// one point (the one asking, on the map).
function nearest(s: State, q: V3, skip = -1): [number, number][] {
  const best: [number, number][] = []
  for (let i = 0; i < NS; i++) {
    if (i === skip) continue
    const score = s.dirs[i * 3]! * q[0] + s.dirs[i * 3 + 1]! * q[1] + s.dirs[i * 3 + 2]! * q[2]
    if (best.length < K || score > best[best.length - 1]![1]) {
      best.push([i, score])
      best.sort((a, b) => b[1] - a[1])
      if (best.length > K) best.pop()
    }
  }
  return best
}

// A point's place in a view: x, y, how much of it shows (the sphere's far side doesn't), its light, and its size.
function place(s: State, view: number, i: number, t: number, out: number[]) {
  if (view === 0) {
    const v = orient(s.dirs[i * 3]!, s.dirs[i * 3 + 1]!, s.dirs[i * 3 + 2]!, s.look.yaw, s.look.tilt)
    const front = smooth(-0.02, 0.22, v[2])
    let lit = smooth(-0.3, 0.95, v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2])
    // The ring's shadow: follow the light from this point to the ring's plane.
    const n = orient(0, 1, 0, 0, s.look.tilt)
    const dn = LIGHT[0] * n[0] + LIGHT[1] * n[1] + LIGHT[2] * n[2]
    const tt = -(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / dn
    if (tt > 0) {
      const rr = Math.hypot(v[0] + tt * LIGHT[0], v[1] + tt * LIGHT[1], v[2] + tt * LIGHT[2])
      if (rr > RING_IN && rr < RING_OUT && !(rr > GAP_IN && rr < GAP_OUT)) lit *= 0.4
    }
    out[0] = s.cx + v[0] * s.R
    out[1] = s.cy - v[1] * s.R
    out[2] = front
    out[3] = lit * front
    out[4] = (0.16 + 0.84 * Math.pow(lit, 0.85)) * s.dot * (0.5 + 0.5 * front)
    return
  }
  const { box } = s
  if (view === 1) {
    const k = s.cluster[i]!
    // Each cluster turns slowly, every other one the other way.
    const shape = s.shapes[k]!
    const turn = shape.turn + t * 0.05 * ((k % 2) * 2 - 1)
    const lx = s.local[i * 2]! * PATCH * shape.sx
    const ly = s.local[i * 2 + 1]! * PATCH * shape.sy
    const c = s.centers[k]!
    out[0] = box.x + c[0] * box.hw + (Math.cos(turn) * lx - Math.sin(turn) * ly) * box.hh
    out[1] = box.y + c[1] * box.hh + (Math.sin(turn) * lx + Math.cos(turn) * ly) * box.hh
    out[2] = 1
    out[3] = 0.42 + 0.3 * s.seed[i]!
    out[4] = s.dot * 0.46
    return
  }
  const rows = Math.ceil(NS / s.cols)
  const col = i % s.cols
  const row = Math.floor(i / s.cols)
  out[0] = box.x + (col + 0.5) * s.cell - (s.cols * s.cell) / 2
  out[1] = box.y + (row + 0.5) * s.cell - (rows * s.cell) / 2
  out[2] = 1
  out[3] = 0.15 + 0.75 * (code(s.dirs[i * 3]!) / 255)
  out[4] = s.cell * 0.4
}

// The tag: an HTML chip over the canvas in the code window's own glass and type (10px mono, 16px lines, 4px apart, in
// the secondary text color; design lead, 2026-12-15), moved and filled in by the scene each frame. Its lines change
// only when their text does, and its size is read only when its longest line's length does (the font is mono).
type Tag = { el: HTMLDivElement | null; lines: string[]; chars: number; width: number; height: number }

function placeTag(tag: Tag, s: State, lines: string[], x: number, y: number, opacity: number) {
  const el = tag.el
  if (!el) return
  const rows = el.children
  lines.forEach((line, i) => {
    if (tag.lines[i] !== line) (rows[i] as HTMLElement).textContent = line
  })
  for (let i = lines.length; i < rows.length; i++) if (tag.lines[i]) (rows[i] as HTMLElement).textContent = ""
  tag.lines = lines
  const chars = Math.max(...lines.map((l) => l.length)) * 10 + lines.length
  if (chars !== tag.chars) {
    tag.chars = chars
    tag.width = el.offsetWidth
    tag.height = el.offsetHeight
  }
  const left = Math.round(Math.max(2, Math.min(x, s.w - tag.width - 2)))
  const top = Math.round(Math.max(2, Math.min(y - tag.height / 2, s.h - tag.height - 2)))
  el.style.transform = `translate3d(${left}px, ${top}px, 0)`
  el.style.opacity = String(opacity)
}

const floats = (v: number[], amount = 1) =>
  `[${v.map((n) => (Math.abs(n * amount).toFixed(2) === "0.00" ? "0.00" : (n * amount).toFixed(2))).join(", ")}, ...]`

function draw(ctx: CanvasRenderingContext2D, s: State, t: number, pointer: Pointer, want: number, chip: Tag) {
  const { p, cx, cy, R, w, h } = s
  const dt = s.last < 0 ? 1 / 60 : Math.min(0.1, Math.max(0, t - s.last))
  s.last = t
  ctx.clearRect(0, 0, w, h)

  // The view: a new pick starts a morph from where the points are now; one already under way finishes first.
  const vw = s.view
  if (s.still) {
    vw.from = vw.to = want
    vw.prog = 1
  } else if (vw.prog >= 1 && want !== vw.to) {
    vw.from = vw.to
    vw.to = want
    vw.start = t
    vw.prog = 0
  }
  if (vw.prog < 1) {
    vw.prog = Math.min(1, (t - vw.start) / MORPH)
    if (vw.prog >= 1) vw.from = vw.to
  }
  const settled = vw.prog >= 1
  const ep = smoother(vw.prog)
  const weight = (v: number) => (vw.from === v ? 1 - ep : 0) + (vw.to === v ? ep : 0)
  const planet = settled ? (vw.to === 0 ? 1 : 0) : weight(0)
  const map = settled ? (vw.to === 1 ? 1 : 0) : weight(1)

  // The planet turns slowly, and leans toward the pointer while it's around it.
  const near =
    !s.noTag &&
    pointer.inside &&
    (vw.to === 0
      ? ((pointer.x - cx) / (R * NEAR_X)) ** 2 + ((pointer.y - cy) / (R * NEAR_Y)) ** 2 < 1
      : Math.abs(pointer.x - s.box.x) < s.box.hw + 16 && Math.abs(pointer.y - s.box.y) < s.box.hh + 16)
  const k = 1 - Math.exp(-dt * 2)
  const px = near && vw.to === 0 ? (pointer.x - cx) / w : 0
  const py = near && vw.to === 0 ? (pointer.y - cy) / h : 0
  s.look.yaw += (t * 0.06 + px * 0.9 - s.look.yaw) * k
  s.look.tilt += (TILT + py * 0.25 - s.look.tilt) * k

  // The planet's light under it and its air, fading with the planet.
  if (planet > 0.01) {
    ctx.save()
    ctx.globalAlpha = planet
    const under = ctx.createRadialGradient(cx, cy + R * 0.2, R * 0.4, cx, cy + R * 0.2, Math.min(R * 1.8, h - cy - R * 0.2, cx))
    under.addColorStop(0, alpha(p.violet, s.dark ? 0.4 : 0.45))
    under.addColorStop(1, alpha(p.violet, 0))
    ctx.fillStyle = under
    ctx.fillRect(0, 0, w, h)
    const air = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.85, cx, cy, R * 1.18)
    air.addColorStop(0, alpha(p.glow, s.dark ? 0.22 : 0.18))
    air.addColorStop(1, alpha(p.glow, 0))
    ctx.fillStyle = air
    ctx.beginPath()
    ctx.arc(cx, cy, R * 1.2, 0, TAU)
    ctx.fill()
    ctx.fillStyle = s.dark ? alpha(p.surface, 0.6) : alpha(p.haze, 0.9)
    ctx.beginPath()
    ctx.arc(cx, cy, R * 1.01, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  // The points: each from its place in one view to its place in the next, in a wave from left to right, a little
  // apart from each other, lifting on the way. Hexagons on the sphere and the map, squares in the grid.
  const paths = Array.from({ length: STEPS }, () => new Path2D())
  const a = [0, 0, 0, 0, 0]
  const b = [0, 0, 0, 0, 0]
  for (let i = 0; i < NS; i++) {
    place(s, vw.from, i, t, a)
    let x = a[0]!
    let y = a[1]!
    let show = a[2]!
    let lit = a[3]!
    let size = a[4]!
    let square = vw.from === 2
    if (!settled) {
      place(s, vw.to, i, t, b)
      const delay = 0.4 * smooth(0, w, a[0]!) + 0.2 * s.seed[i]!
      const e = smoother(Math.min(1, Math.max(0, vw.prog * 1.6 - delay)))
      x = lerp(a[0]!, b[0]!, e)
      y = lerp(a[1]!, b[1]!, e) - Math.sin(Math.PI * e) * (s.seed[i]! - 0.5) * R * 0.5
      show = lerp(a[2]!, b[2]!, e)
      lit = lerp(a[3]!, b[3]!, e)
      size = lerp(a[4]!, b[4]!, e)
      square = (e < 0.5 ? vw.from : vw.to) === 2
    }
    s.xs[i] = x
    s.ys[i] = y
    if (show <= 0.01) continue
    const hi = s.hi[i]!
    const step = Math.min(STEPS - 1, Math.floor(Math.min(1, lit + hi * 0.4) * STEPS))
    const r = Math.max(0.6, size * (1 + 0.5 * hi))
    if (square) paths[step]!.rect(x - r, y - r, r * 2, r * 2)
    else hex(paths[step]!, x, y, r)
  }
  paths.forEach((path, step) => {
    ctx.fillStyle = s.steps[step]!
    ctx.fill(path)
  })

  // The ring's dust, hidden behind the planet and dark in its shadow, leaving with the planet: it opens outward as it
  // fades.
  if (planet > 0.01) {
    const shades = 6
    const ringPaths = Array.from({ length: shades * 2 }, () => new Path2D())
    const spread = 1 + 0.35 * (1 - planet)
    for (let j = 0; j < NR; j++) {
      const r = s.ring[j * 4]! * spread
      const ang = s.ring[j * 4 + 1]! + (t * 0.2) / Math.pow(s.ring[j * 4]!, 1.5)
      const v = orient(r * Math.cos(ang), s.ring[j * 4 + 2]!, r * Math.sin(ang), 0, s.look.tilt)
      if (v[2] < 0 && Math.hypot(v[0], v[1]) < 1) continue
      const pl = v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2]
      const shadow = pl < 0 && Math.hypot(v[0] - pl * LIGHT[0], v[1] - pl * LIGHT[1], v[2] - pl * LIGHT[2]) < 1 ? 0.1 : 1
      const wgt = s.ring[j * 4 + 3]!
      const shade = Math.min(shades - 1, Math.floor(Math.min(1, shadow * (0.32 + 0.68 * wgt)) * shades))
      const size = (1.3 + 1.6 * wgt) / 2
      ringPaths[shade + (wgt > 0.5 ? shades : 0)]!.rect(cx + v[0] * R - size / 2, cy - v[1] * R - size / 2, size, size)
    }
    ctx.save()
    ctx.globalAlpha = planet
    ringPaths.forEach((path, idx) => {
      const color = idx >= shades ? mix(s.ringMain, s.ringHot, 0.8) : mix(s.ringMain, s.ringHot, 0.35)
      ctx.fillStyle = css(color, ((idx % shades) + 0.5) / shades)
      ctx.fill(path)
    })
    ctx.restore()
  }

  // The clusters' names and sizes over the map: C1 to C8 and how many points each holds.
  if (map > 0.01) {
    ctx.save()
    ctx.globalAlpha = map
    ctx.font = `500 11px ${p.mono}`
    ctx.textAlign = "center"
    ctx.textBaseline = "bottom"
    s.centers.forEach(([x0, y0], c) => {
      const x = s.box.x + x0 * s.box.hw
      // Over the patch, clear of its widest reach.
      const y = s.box.y + y0 * s.box.hh - s.box.hh * PATCH * Math.max(s.shapes[c]!.sx, s.shapes[c]!.sy) - 6
      ctx.fillStyle = p.label
      ctx.fillText(`C${c + 1}`, x - 14, y)
      ctx.fillStyle = p.star
      ctx.fillText(String(s.counts[c]), x + 14, y)
    })
    ctx.restore()
  }

  // The search, only once the points have arrived, and only while the pointer is over the visual (at rest the query
  // searches nothing; with reduced motion the sphere's query shows what it finds at rest).
  const rest = orient(REST_R * Math.cos(REST_A), 0, REST_R * Math.sin(REST_A), 0, TILT)
  const restX = cx + rest[0] * R
  const restY = cy - rest[1] * R
  let qx = restX
  let qy = restY
  let found: Found = { from: -1, hits: [] }
  let inspect = -1
  if (settled && !s.noTag) {
    const view = vw.to
    if (view === 0 && (near || s.still)) {
      // The pointer (or the rest spot) as a direction from the planet's center, on its near side, back in the planet's
      // own frame: a query vector.
      if (near) {
        qx = pointer.x
        qy = pointer.y
      }
      const vx = (qx - cx) / R
      const vy = -(qy - cy) / R
      const vz = Math.sqrt(Math.max(0, 1 - vx * vx - vy * vy)) + (near ? 0 : 0.3)
      const l = Math.hypot(vx, vy, vz) || 1
      const q = unorient(vx / l, vy / l, vz / l, s.look.yaw, s.look.tilt)
      found = { from: -1, hits: nearest(s, q) }
    } else if (view !== 0 && near) {
      // The point under the pointer, within 16px.
      let pick = -1
      let d = 16 * 16
      for (let i = 0; i < NS; i++) {
        const d2 = (s.xs[i]! - pointer.x) ** 2 + (s.ys[i]! - pointer.y) ** 2
        if (d2 < d) {
          d = d2
          pick = i
        }
      }
      if (pick >= 0) {
        qx = s.xs[pick]!
        qy = s.ys[pick]!
        if (view === 1) found = { from: pick, hits: nearest(s, [s.dirs[pick * 3]!, s.dirs[pick * 3 + 1]!, s.dirs[pick * 3 + 2]!], pick) }
        else inspect = pick
      }
    }
  }
  s.found = found
  const ids = new Set(found.hits.map(([i]) => i))
  if (inspect >= 0) ids.add(inspect)
  for (const i of [...s.shown.keys()]) if (!ids.has(i)) s.shown.delete(i)
  for (const i of ids) if (!s.shown.has(i)) s.shown.set(i, t)
  const e = s.still ? 1 : 1 - Math.exp(-dt * 10)
  for (let i = 0; i < NS; i++) {
    const target = ids.has(i) ? 1 : 0
    if (s.hi[i] !== target) s.hi[i] = Math.abs(target - s.hi[i]!) < 0.01 ? target : s.hi[i]! + (target - s.hi[i]!) * e
  }

  // Lines out to each hit, and rings settling around them.
  ctx.save()
  ctx.lineWidth = 1
  found.hits.forEach(([i], rank) => {
    const prog = s.still ? 1 : Math.min(1, (t - (s.shown.get(i) ?? t)) / 0.28)
    const ease = 1 - (1 - prog) ** 3
    ctx.strokeStyle = rank === 0 ? p.bright : p.glow
    ctx.globalAlpha = 0.75 - rank * 0.1
    ctx.beginPath()
    ctx.moveTo(qx, qy)
    ctx.lineTo(qx + (s.xs[i]! - qx) * ease, qy + (s.ys[i]! - qy) * ease)
    ctx.stroke()
    ctx.globalAlpha = (0.8 - rank * 0.1) * ease
    ctx.strokeStyle = p.bright
    ctx.beginPath()
    ctx.arc(s.xs[i]!, s.ys[i]!, 4 + 6 * (1 - ease) + (rank === 0 ? 1.5 : 0), 0, TAU)
    ctx.stroke()
  })
  ctx.restore()

  // The crosshair: the query on the sphere (resting on the ring), or the point asked about on the map and the grid.
  const sphereRest = settled && vw.to === 0
  if (!s.noTag && (sphereRest || found.hits.length || inspect >= 0)) crosshair(ctx, p, qx, qy, 0.95)

  // The tag: the nearest hit's id, score and vector; on the grid, the point's floats as stored codes. On the sphere it
  // always shows (at zero while nothing is found); elsewhere only while it has something to say.
  const first = found.hits[0]
  const tag = s.tag
  const anchorX = first ? s.xs[first[0]]! : qx
  const anchorY = first ? s.ys[first[0]]! : qy
  const tk = tag.ready ? 1 - Math.exp(-dt * 8) : 1
  tag.x += (anchorX + 58 - tag.x) * tk
  tag.y += (anchorY + 40 - tag.y) * tk
  tag.ready = true
  const showTag = !s.noTag && (sphereRest || first !== undefined || inspect >= 0)
  tag.opacity += ((showTag ? 1 : 0) - tag.opacity) * (s.still ? 1 : 1 - Math.exp(-dt * 10))
  if (first) s.counted = { i: first[0], score: first[1] }
  s.count = s.still ? (first ? 1 : 0) : Math.min(1, Math.max(0, s.count + ((first ? 1 : -1) * dt) / COUNT))
  const opacity = tag.opacity > 0.02 ? tag.opacity : 0
  if (inspect >= 0) {
    // On the grid: the point's floats, and the uint8 codes Qdrant stores for them.
    const v = [s.dirs[inspect * 3]!, s.dirs[inspect * 3 + 1]!, s.dirs[inspect * 3 + 2]!]
    placeTag(chip, s, [`id ${inspect + 1}`, `float32 ${floats(v)}`, `uint8   [${v.map(code).join(", ")}, ...]`], qx + 58, qy + 40, opacity)
  } else {
    const amount = 1 - (1 - s.count) ** 3
    const i = s.count > 0 ? s.counted.i : -1
    const v = i < 0 ? [0, 0, 0] : [s.dirs[i * 3]!, s.dirs[i * 3 + 1]!, s.dirs[i * 3 + 2]!]
    const score = (i < 0 ? 0 : Math.min(0.999, s.counted.score) * amount).toFixed(3)
    placeTag(chip, s, [`id ${i < 0 ? 0 : i + 1}  score ${score}`, floats(v, i < 0 ? 1 : amount)], tag.x, tag.y, opacity)
  }
}

// The hero's visual: the canvas over the chart's tabs and code window, in the hero chart's 560px column.
export function VectorMorph() {
  const [hover, setHover] = React.useState(false)
  const { index, pick } = useCycle(VIEWS.length, hover ? 0 : 7500)
  const still = useReducedMotion()
  const want = React.useRef(index)
  React.useEffect(() => {
    want.current = index
  }, [index])
  // The tag, an element the scene moves and fills in (placeTag).
  const chip = React.useRef<Tag>({ el: null, lines: [], chars: -1, width: 0, height: 0 })
  // One scene for the visual's life; it reads the picked view each frame.
  const scene = React.useMemo<CanvasScene<State>>(
    () => ({
      setup: (size, p) => setup(size, p, want.current),
      draw: (ctx, s, t, pointer) => draw(ctx, s, t, pointer, want.current, chip.current),
      animate: true,
    }),
    []
  )
  const lines = CODE[index] ?? []
  return (
    <div className="w-[560px] max-w-full font-mono text-xs" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <div
        role="img"
        aria-label={`${NS.toLocaleString("en-US")} vectors as a ringed planet, a map of 8 clusters, and scalar-quantized storage. In each, the pointer finds the 5 nearest vectors by cosine similarity and shows the nearest one's id, score and vector.`}
        // Its own query takes the pointer here, not the page's cursor frame (visuals/dust-cursor.tsx).
        data-dust-pointer="off"
        className="relative aspect-[5/4] w-full [--web-scene-bg:transparent]"
      >
        {/* With reduced motion the scene draws one frame, so a new view draws a new one. */}
        <SceneCanvas key={still ? index : "live"} scene={scene} />
        {/* The tag, in the code window's glass edge and type, tighter (14px lines 2px apart, 10px by 6px inside) and
            darker: the page's background at 88% over the full blur, so the text reads over the planet and the bright
            quantized grid (design lead, 2026-12-15). */}
        <div
          aria-hidden
          ref={(el) => {
            chip.current.el = el
            chip.current.chars = -1
          }}
          data-pattern-through="all"
          style={{ background: "color-mix(in oklab, var(--background) 88%, transparent)" }}
          className="web-shape-glass pointer-events-none absolute top-0 left-0 flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 text-[10px]/3.5 whitespace-pre text-muted-foreground opacity-0 [&>span:empty]:hidden"
        >
          <span />
          <span />
          <span />
        </div>
      </div>
      {/* The hero chart's tabs, connector and code window (visuals/home-relaunch.tsx, ShapeHero), under the visual. */}
      <div className="relative -mt-2.5 flex flex-col items-center">
        <div
          role="tablist"
          aria-label="View the vectors as"
          data-pattern-through="all"
          className="web-shape-glass web-glass-clear flex flex-wrap justify-center gap-1 rounded-lg border border-(--web-shape-glass-edge) p-0.5 font-sans"
        >
          {VIEWS.map((view, i) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => pick(i)}
              className={tabClass(i === index, "rounded-[calc(var(--radius-lg)-2px)] px-2 py-1 text-xs")}
            >
              {view}
            </button>
          ))}
        </div>
        <span aria-hidden className="relative h-4 w-px bg-(--web-shape-glass-edge)">
          <span className="absolute -bottom-[1.5px] left-1/2 size-[3px] -translate-x-1/2 bg-(--web-scene-label)" />
        </span>
        <div
          data-pattern-through="all"
          className="web-shape-glass web-glass-clear flex w-fit max-w-full items-start gap-1 rounded-lg py-2 pr-2 pl-4"
        >
          <div className={cn("flex min-h-10 min-w-0 flex-col gap-1 overflow-x-auto py-1 text-[10px]/4 text-muted-foreground")} aria-live="polite">
            {lines.map((line, i) => (
              <ScrambleText key={i} text={line} className="whitespace-pre" />
            ))}
          </div>
          <CopyButton text={lines.join("\n")} label="Copy the request" />
        </div>
      </div>
    </div>
  )
}
