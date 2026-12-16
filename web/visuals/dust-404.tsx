"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { DustPainter, dustStrength, dustWeight } from "../patterns/explorations/dust"
import { sampleMask, textMask, type Mask } from "../patterns/explorations/engine"
import { SceneCanvas, type CanvasScene } from "./scene"

// The 404 in dust, with a ship (design lead, 2026-12-16; "Fly through", picked from five small games): the code
// drawn in the dust pattern (patterns/explorations/dust.ts, painted like the footer's dust wordmark), its shape from
// the site's sans, heavy (the mono's slashed zero read as a 6 in dust), and a small ship following the pointer;
// the dust parts around it and settles back. With no pointer it flies a figure of eight through
// the 404. No library and one canvas: the particles are typed arrays on a spring to their place in the digits, with
// no per-frame allocation. Reduced motion: the 404 still and the ship parked beside it.

// The ship: a graphite delta wing, drawn as code after a reference the design lead picked (2026-12-16, in place of
// Lucide's rocket, then of the brand's RKT-01 rocket): two facets a side, lit on one side and shaded on the other, a
// rim light on the leading edges, the spine with its canopy, two canted tail fins, red lights along the wings and two
// engines glowing indigo. Graphite in both themes. Drawn nose to +x, length 1 (nose 0.5, tail -0.5), y across.
const ENGINES = [0.075, -0.075]
const TAIL = -0.42
const HULL = {
  facetLit: "#555b69", facetDark: "#353943", outerLit: "#474c59", outerDark: "#2b2e37",
  rim: "#d6dbea", rimDim: "#7a8090", edge: "rgba(8, 10, 18, 0.7)", line: "rgba(10, 12, 20, 0.45)",
  spineLit: "#8a909f", spine: "#5d6371", spineDark: "#30333c", glass: "#07080d", fin: "#3c404b", finLit: "#6a7080",
}

function ship(ctx: CanvasRenderingContext2D, size: number, red: string, glow: string) {
  const lw = (px: number) => px / size
  const poly = (pts: [number, number][]) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
  }
  const line = (pts: [number, number][], width: number, color: string) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.lineWidth = lw(width)
    ctx.strokeStyle = color
    ctx.stroke()
  }
  const sides = [1, -1]
  // The wing, a side at a time: the whole half in the outer facet's tone, the inner facet along the spine over it.
  for (const s of sides) {
    const lit = s < 0
    poly([[0.5, 0], [-0.34, 0.44 * s], [-0.25, 0.3 * s], [-0.44, 0.17 * s], [-0.36, 0.06 * s], [-0.43, 0]])
    ctx.fillStyle = lit ? HULL.outerLit : HULL.outerDark
    ctx.fill()
    line([[-0.34, 0.44 * s], [-0.25, 0.3 * s], [-0.44, 0.17 * s], [-0.36, 0.06 * s], [-0.43, 0]], 0.8, HULL.edge)
    poly([[0.5, 0], [-0.326, 0.248 * s], [-0.44, 0.17 * s], [-0.36, 0.06 * s], [-0.43, 0]])
    ctx.fillStyle = lit ? HULL.facetLit : HULL.facetDark
    ctx.fill()
    line([[0.3, 0.035 * s], [-0.326, 0.248 * s]], 0.6, HULL.line)
    line([[0.5, 0], [-0.34, 0.44 * s]], 1.2, lit ? HULL.rim : HULL.rimDim)
  }
  // The engines, glowing.
  ctx.fillStyle = glow
  for (const s of sides) {
    ctx.beginPath()
    ctx.ellipse(TAIL + 0.01, ENGINES[0]! * s, 0.018, 0.022, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  // The spine.
  ctx.beginPath()
  ctx.moveTo(0.46, 0)
  ctx.quadraticCurveTo(0.2, 0.05, -0.1, 0.052)
  ctx.lineTo(-0.45, 0.04)
  ctx.lineTo(-0.45, -0.04)
  ctx.lineTo(-0.1, -0.052)
  ctx.quadraticCurveTo(0.2, -0.05, 0.46, 0)
  ctx.closePath()
  const g = ctx.createLinearGradient(0, -0.052, 0, 0.052)
  g.addColorStop(0, HULL.spineLit)
  g.addColorStop(0.45, HULL.spine)
  g.addColorStop(1, HULL.spineDark)
  ctx.fillStyle = g
  ctx.fill()
  ctx.lineWidth = lw(0.6)
  ctx.strokeStyle = HULL.edge
  ctx.stroke()
  // The canopy, with a glint.
  ctx.beginPath()
  ctx.ellipse(0.22, 0, 0.09, 0.02, 0, 0, Math.PI * 2)
  ctx.fillStyle = HULL.glass
  ctx.fill()
  line([[0.28, -0.009], [0.17, -0.012]], 0.9, "rgba(255, 255, 255, 0.45)")
  // The tail fins, canted out: slivers with a lit edge.
  for (const s of sides) {
    poly([[-0.06, 0.15 * s], [-0.37, 0.2 * s], [-0.4, 0.165 * s], [-0.16, 0.135 * s]])
    ctx.fillStyle = s < 0 ? HULL.finLit : HULL.fin
    ctx.fill()
    line([[-0.06, 0.15 * s], [-0.37, 0.2 * s]], 1, s < 0 ? HULL.rim : HULL.rimDim)
  }
  // The red lights: dashes just inside the leading edges, and one at each tip.
  ctx.lineCap = "round"
  for (const s of sides) {
    for (const t of [0.3, 0.5, 0.7]) {
      const x = 0.5 - t * 0.84 - 0.008
      const y = (t * 0.44 - 0.02) * s
      line([[x, y], [x - 0.038, y + 0.02 * s]], 1.6, red)
    }
    line([[-0.3, 0.39 * s], [-0.27, 0.33 * s]], 1.6, red)
  }
}

// The 404's share of the box, wide and tall.
const FIT_W = 0.92
const FIT_H = 0.84
// As the footer's dust wordmark (wordmark-dust.tsx): particles per px² at a stroke's middle (the share kept, KEEP),
// the share scattered just outside, a stroke's core and how far past the edges the strokes are filled, in mask units.
const DENSITY = 0.038
const KEEP = 0.8
const HALO = 0.12
const CORE = 0.045
const THICKEN = 0.012
const MAX = 8000
// The spring that holds a particle in its place, and its damping.
const K = 70
const DAMP = 11
// The ship's wake: how far it reaches and how hard it pushes; its top speed, in px a second; its length, in px.
const WAKE = 44
const PUSH = 1500
const SPEED = 480
const SIZE = 56
const SIZE_SMALL = 42
const EXHAUST = 160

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

// The ink's box in mask units.
function bounds({ n, sdf, unit }: Mask) {
  let [x0, y0, x1, y1] = [n, n, -1, -1]
  for (let i = 0; i < n * n; i += 1)
    if ((sdf[i] ?? 1) < 0) {
      const x = i % n
      const y = (i / n) | 0
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  const u = (v: number) => (v + 0.5) / unit - 2
  return x1 < 0 ? null : { x0: u(x0), y0: u(y0), x1: u(x1), y1: u(y1) }
}

type State = {
  painter: DustPainter
  glow: string
  bright: string
  ink: string
  bg: string
  red: string
  engine: string
  key: string
  n: number
  // Each particle: its place in the digits, where it is, its velocity and its look.
  hx: Float32Array
  hy: Float32Array
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  wgt: Float32Array
  core: Float32Array
  shadow: Float32Array
  // The ship: place, velocity, heading, length.
  rx: number
  ry: number
  rvx: number
  rvy: number
  rh: number
  size: number
  // The exhaust: a ring of short-lived particles.
  ex: Float32Array
  ey: Float32Array
  evx: Float32Array
  evy: Float32Array
  el: Float32Array
  ei: number
  last: number
  rand: () => number
}

const ease = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, k)
const turnTo = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k)

function layout(s: State, code: string, W: number, H: number) {
  const key = `${W}x${H}|${document.fonts?.status ?? ""}`
  if (s.key === key) return
  s.key = key
  s.n = 0
  const font = getComputedStyle(document.documentElement).getPropertyValue("--qd-font-family-sans").trim() || "sans-serif"
  const mask = textMask(code, font)
  const box = mask && bounds(mask)
  if (!mask || !box) return
  const bw = box.x1 - box.x0
  const bh = box.y1 - box.y0
  const scale = Math.min((W * FIT_W) / bw, (H * FIT_H) / bh)
  const ox = W / 2 - ((box.x0 + box.x1) / 2) * scale
  const oy = H / 2 - ((box.y0 + box.y1) / 2) * scale
  const rand = mulberry(404)
  const pad = 0.04
  const tries = Math.min(Math.round((bw + pad * 2) * (bh + pad * 2) * scale * scale * DENSITY * 2.4), MAX * 3)
  const hx: number[] = []
  const hy: number[] = []
  const wgt: number[] = []
  const core: number[] = []
  const shadow: number[] = []
  for (let i = 0; i < tries && hx.length < MAX; i += 1) {
    const mx = box.x0 - pad + rand() * (bw + pad * 2)
    const my = box.y0 - pad + rand() * (bh + pad * 2)
    const d = sampleMask(mask, mx, my)
    const e = d - THICKEN
    const c = e < 0 ? Math.min(1, -e / CORE) : 0
    const keep = (e < 0 ? 0.9 + 0.1 * c : e < 0.05 ? HALO * (1 - e / 0.05) : 0) * KEEP
    if (rand() >= keep) continue
    // A stroke's lower side in shadow, as the dust wordmark's.
    const down = sampleMask(mask, mx, my + 2 / scale) - d
    hx.push(ox + mx * scale)
    hy.push(oy + my * scale)
    wgt.push(dustWeight(rand(), c))
    core.push(c)
    shadow.push(Math.min(1, Math.max(0, (down / (2 / scale)) * 1.4) * (1 - c * 0.6)))
  }
  const n = hx.length
  s.n = n
  s.hx = Float32Array.from(hx)
  s.hy = Float32Array.from(hy)
  s.x = Float32Array.from(hx)
  s.y = Float32Array.from(hy)
  s.vx = new Float32Array(n)
  s.vy = new Float32Array(n)
  s.wgt = Float32Array.from(wgt)
  s.core = Float32Array.from(core)
  s.shadow = Float32Array.from(shadow)
  s.rx = W * 0.08
  s.ry = H * 0.5
}

// One exhaust particle, from one of the engines.
function emit(s: State) {
  const c = Math.cos(s.rh)
  const sn = Math.sin(s.rh)
  const i = s.ei++ % EXHAUST
  const j = ((ENGINES[i % ENGINES.length] ?? 0) + (s.rand() - 0.5) * 0.04) * s.size
  const back = -TAIL * s.size
  s.ex[i] = s.rx - c * back - sn * j
  s.ey[i] = s.ry - sn * back + c * j
  const v = 70 + s.rand() * 70
  s.evx[i] = -c * v + s.rvx * 0.3 + (s.rand() - 0.5) * 40
  s.evy[i] = -sn * v + s.rvy * 0.3 + (s.rand() - 0.5) * 40
  s.el[i] = 0.45 + s.rand() * 0.35
}

function step(s: State, dt: number, tx: number, ty: number) {
  // The ship: toward the target, at most at its top speed, its heading following its way, the exhaust behind it.
  let vx = (tx - s.rx) * 3
  let vy = (ty - s.ry) * 3
  const v = Math.hypot(vx, vy)
  if (v > SPEED) {
    vx *= SPEED / v
    vy *= SPEED / v
  }
  s.rvx = ease(s.rvx, vx, dt * 3)
  s.rvy = ease(s.rvy, vy, dt * 3)
  s.rx += s.rvx * dt
  s.ry += s.rvy * dt
  const speed = Math.hypot(s.rvx, s.rvy)
  if (speed > 12) s.rh = turnTo(s.rh, Math.atan2(s.rvy, s.rvx), dt * 8)
  if (speed > 50 && s.rand() < speed / 300) emit(s)
  // The particles: pushed out of the ship's way, then back to their places on their springs.
  const push = PUSH * dt
  for (let i = 0; i < s.n; i += 1) {
    const x = s.x[i] ?? 0
    const y = s.y[i] ?? 0
    let pvx = s.vx[i] ?? 0
    let pvy = s.vy[i] ?? 0
    const dx = x - s.rx
    const dy = y - s.ry
    const d2 = dx * dx + dy * dy
    if (d2 < WAKE * WAKE && d2 > 0.01) {
      const d = Math.sqrt(d2)
      const f = (1 - d / WAKE) * push
      pvx += (dx / d) * f
      pvy += (dy / d) * f
    }
    pvx += (((s.hx[i] ?? 0) - x) * K - pvx * DAMP) * dt
    pvy += (((s.hy[i] ?? 0) - y) * K - pvy * DAMP) * dt
    s.vx[i] = pvx
    s.vy[i] = pvy
    s.x[i] = x + pvx * dt
    s.y[i] = y + pvy * dt
  }
  for (let i = 0; i < EXHAUST; i += 1) {
    if ((s.el[i] ?? 0) <= 0) continue
    s.el[i] = (s.el[i] ?? 0) - dt
    s.ex[i] = (s.ex[i] ?? 0) + (s.evx[i] ?? 0) * dt
    s.ey[i] = (s.ey[i] ?? 0) + (s.evy[i] ?? 0) * dt
  }
}

function drawShip(ctx: CanvasRenderingContext2D, s: State) {
  ctx.save()
  ctx.translate(s.rx, s.ry)
  ctx.rotate(s.rh)
  ctx.scale(s.size, s.size)
  ship(ctx, s.size, s.red, s.engine)
  ctx.restore()
}

const makeScene = (code: string): CanvasScene<State> => ({
  setup: (_size, p) => ({
    painter: new DustPainter(),
    glow: p.glow,
    bright: p.bright,
    ink: p.star,
    bg: p.bg,
    red: p.brand,
    engine: p["series-1"],
    key: "",
    n: 0,
    hx: new Float32Array(0),
    hy: new Float32Array(0),
    x: new Float32Array(0),
    y: new Float32Array(0),
    vx: new Float32Array(0),
    vy: new Float32Array(0),
    wgt: new Float32Array(0),
    core: new Float32Array(0),
    shadow: new Float32Array(0),
    rx: 0,
    ry: 0,
    rvx: 0,
    rvy: 0,
    rh: 0,
    size: SIZE,
    ex: new Float32Array(EXHAUST),
    ey: new Float32Array(EXHAUST),
    evx: new Float32Array(EXHAUST),
    evy: new Float32Array(EXHAUST),
    el: new Float32Array(EXHAUST),
    ei: 0,
    last: -1,
    rand: mulberry(7),
  }),
  draw(ctx, s, t, pointer, { width: W, height: H }) {
    layout(s, code, W, H)
    s.size = W < 480 ? SIZE_SMALL : SIZE
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const dt = s.last < 0 || still ? 0 : Math.min(Math.max(t - s.last, 0), 0.05)
    s.last = t
    if (still) {
      s.rx = W * 0.9
      s.ry = H * 0.22
      s.rh = -Math.PI / 4
    } else if (dt > 0) {
      // The pointer, or with none, a figure of eight through the 404.
      const tx = pointer.inside ? pointer.x : W / 2 + W * 0.4 * Math.cos(t * 0.4)
      const ty = pointer.inside ? pointer.y : H / 2 + H * 0.3 * Math.sin(t * 0.8)
      step(s, dt, tx, ty)
    }
    ctx.clearRect(0, 0, W, H)
    const p = s.painter
    p.begin()
    for (let i = 0; i < s.n; i += 1) {
      const wgt = s.wgt[i] ?? 0
      const core = s.core[i] ?? 0
      p.add(s.x[i] ?? 0, s.y[i] ?? 0, wgt, core, dustStrength(wgt, core), 1, s.shadow[i] ?? 0, -1)
    }
    for (let i = 0; i < EXHAUST; i += 1) {
      const l = s.el[i] ?? 0
      if (l > 0) p.add(s.ex[i] ?? 0, s.ey[i] ?? 0, 0.3 + l, Math.min(1, l * 1.5), Math.min(1, l * 1.6), 1, 0, -1)
    }
    p.end(ctx, s.glow, s.bright)
    drawShip(ctx, s)
  },
  animate: true,
})

// The code (404 by default) in dust with its ship, filling its parent's width, and how to fly it under it. The box takes the pointer;
// the page's dust cursor stays off it (data-dust-pointer="off"), as over the vector morph's query. On a phone the
// ship follows a finger dragged over the box, which doesn't scroll the page.
export function Dust404({ code = "404", hint, className }: { code?: string; hint?: string; className?: string }) {
  const scene = React.useMemo(() => makeScene(code), [code])
  return (
    <figure className={cn("flex w-full flex-col items-center gap-3", className)}>
      <div aria-hidden data-dust-pointer="off" className="pointer-events-auto relative aspect-[2/1] w-full touch-none select-none sm:aspect-[12/5]">
        <SceneCanvas scene={scene} />
      </div>
      {hint && <figcaption className="font-mono text-xs text-muted-foreground motion-reduce:hidden">{hint}</figcaption>}
    </figure>
  )
}
