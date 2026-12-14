"use client"

import { clamp, ease } from "@qdrant/diagrams/rand"
import { TAU, prefersStill } from "@qdrant/diagrams/lib"

import { SceneCanvas, alpha, label, type CanvasScene, type Palette } from "./scene"
import { box, lathe, merge, panel, path, place, sphere, type Part, type V } from "./polygons/kit"

// Hero options for the home page (proposal, PMM 2026-12-14), for the design lead and the reviewers to pick from.
// Why: Andrey's note on the visual direction thread (#proj-brand-website-refresh, Dec 14), "I don't like that our hero
// image is a diagram of a compromise": the radar chart reads as a trade-off, one axis up means another down. Each option
// here shows composable search as something you add to, never trade, in the polygon collection's Lines look
// (visuals/polygons, design lead 2026-12-11): label-color lines at most 28%, indigo 6px squares for vectors, vector
// labels in 10px mono. Daniel asked for the original triangle as one of the options; the page passes ShapeHero for it.
// ponytail: illustrative scenes, not measured; no numbers on them, so nothing to source beyond the stage names (docs:
// hybrid queries, filtering, multivectors, quantization, reranking).

export type HeroOption = "triangle" | "constellation" | "orbits" | "station" | "probe" | "collapse"

// ---- Shared drawing -------------------------------------------------------------------------------------------------

const LINE_MAX = 0.28
const SQUARE = 6

function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const vec = (...c: number[]) => `[${c.map((x) => x.toFixed(1)).join(", ")}]`

function square(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, o = 1, size = SQUARE) {
  ctx.globalAlpha = o
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
  ctx.globalAlpha = 1
}

function small(ctx: CanvasRenderingContext2D, p: Palette, text: string, x: number, y: number, o = 1, color = p.label) {
  ctx.save()
  ctx.globalAlpha = o
  ctx.font = `500 10px ${p.mono}`
  ctx.textBaseline = "middle"
  ctx.fillStyle = color
  ctx.fillText(text, Math.round(x), Math.round(y))
  ctx.restore()
}

// An orthographic view a little from above, turned by yaw about the vertical.
function project(v: V, yaw: number, unit: number, cx: number, cy: number, pitch = 0.5): [number, number, number] {
  const [x0, y0, z0] = v
  const x = x0 * Math.cos(yaw) + z0 * Math.sin(yaw)
  const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw)
  const y = y0 * Math.cos(pitch) - z1 * Math.sin(pitch)
  const z = y0 * Math.sin(pitch) + z1 * Math.cos(pitch)
  return [cx + x * unit, cy - y * unit, z]
}

// The Lines look: faint at the back, clearer at the front.
function wire(ctx: CanvasRenderingContext2D, p: Palette, part: Part, yaw: number, unit: number, cx: number, cy: number, o = 1) {
  const pr = part.pts.map((v) => project(v, yaw, unit, cx, cy))
  const zs = pr.map((q) => q[2])
  const lo = Math.min(...zs)
  const span = Math.max(...zs) - lo || 1
  ctx.lineWidth = 1
  ctx.strokeStyle = p.label
  for (const [i, j] of part.edges) {
    const a = pr[i]!
    const b = pr[j]!
    const d = ((a[2] + b[2]) / 2 - lo) / span
    ctx.globalAlpha = o * LINE_MAX * (0.3 + 0.7 * d)
    ctx.beginPath()
    ctx.moveTo(a[0], a[1])
    ctx.lineTo(b[0], b[1])
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return pr
}

type Base = { p: Palette; still: boolean }
const base = (p: Palette): Base => ({ p, still: prefersStill() })

// ---- 1. Constellation: a query hops the graph, and its nearest neighbors light up as a constellation -----------------

type Star = { x: number; y: number; v: [number, number] }
type ConstellationState = Base & { stars: Star[]; links: [number, number][] }

const constellation: CanvasScene<ConstellationState> = {
  setup(_size, p) {
    const r = rng(7)
    const stars: Star[] = Array.from({ length: 64 }, () => {
      const x = 0.06 + r() * 0.88
      const y = 0.08 + r() * 0.84
      return { x, y, v: [x, 1 - y] }
    })
    // The graph: each star to its two nearest, the way HNSW keeps a few links per point.
    const links: [number, number][] = []
    stars.forEach((s, i) => {
      const near = stars
        .map((o, j) => ({ j, d: Math.hypot(o.x - s.x, o.y - s.y) }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
      for (const n of near) if (i < n.j) links.push([i, n.j])
    })
    return { ...base(p), stars, links }
  },
  draw(ctx, s, t, _pointer, { width: w, height: h }) {
    const { p } = s
    ctx.clearRect(0, 0, w, h)
    const time = s.still ? 7 : t % 10
    const P = (st: Star) => [st.x * w, st.y * h] as const
    // The query sits left of center; its target region upper right.
    const q = { x: 0.22, y: 0.62 }
    const target = { x: 0.7, y: 0.32 }
    const byTarget = s.stars.map((st, i) => ({ i, d: Math.hypot(st.x - target.x, st.y - target.y) })).sort((a, b) => a.d - b.d)
    const top = byTarget.slice(0, 5).map((o) => o.i)

    // The graph, faint.
    ctx.strokeStyle = p.label
    ctx.lineWidth = 1
    for (const [i, j] of s.links) {
      const [ax, ay] = P(s.stars[i]!)
      const [bx, by] = P(s.stars[j]!)
      ctx.globalAlpha = 0.12
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(bx, by)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    for (const st of s.stars) {
      const [x, y] = P(st)
      ctx.globalAlpha = 0.5
      ctx.fillStyle = p.dim
      ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2)
    }
    ctx.globalAlpha = 1

    // Hops: greedy steps from the query toward the target, one every 0.5s from 1s.
    const hops: { x: number; y: number }[] = [q]
    let cur = q
    for (let k = 0; k < 6; k++) {
      const next = s.stars
        .filter((st) => Math.hypot(st.x - target.x, st.y - target.y) < Math.hypot(cur.x - target.x, cur.y - target.y))
        .sort((a, b) => Math.hypot(a.x - cur.x, a.y - cur.y) - Math.hypot(b.x - cur.x, b.y - cur.y))[0]
      if (!next) break
      hops.push(next)
      cur = next
    }
    const shown = clamp((time - 1) / 0.5, 0, hops.length - 1)
    ctx.strokeStyle = p.glow
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(q.x * w, q.y * h)
    for (let k = 1; k <= Math.floor(shown); k++) ctx.lineTo(hops[k]!.x * w, hops[k]!.y * h)
    const f = shown % 1
    if (Math.floor(shown) < hops.length - 1 && f > 0) {
      const a = hops[Math.floor(shown)]!
      const b = hops[Math.floor(shown) + 1]!
      ctx.lineTo((a.x + (b.x - a.x) * f) * w, (a.y + (b.y - a.y) * f) * h)
    }
    ctx.globalAlpha = 0.9
    ctx.stroke()
    ctx.globalAlpha = 1

    // The constellation: the top five joined, from 5s.
    const c = ease(clamp((time - 5) / 1))
    if (c > 0) {
      const ring = top.map((i) => P(s.stars[i]!)).sort((a, b) => Math.atan2(a[1] - target.y * h, a[0] - target.x * w) - Math.atan2(b[1] - target.y * h, b[0] - target.x * w))
      ctx.strokeStyle = p.glow
      ctx.lineWidth = 1
      ctx.globalAlpha = 0.6 * c
      ctx.beginPath()
      ring.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.closePath()
      ctx.stroke()
      ctx.globalAlpha = 1
      top.forEach((i, k) => {
        const st = s.stars[i]!
        const [x, y] = P(st)
        square(ctx, p.glow, x, y, c)
        if (k < 3) small(ctx, p, vec(...st.v), x + 8, y - 10, c, p.label)
      })
      label(ctx, p, "TOP 5", target.x * w, target.y * h - Math.min(w, h) * 0.2, { align: "center", backing: true, opacity: c })
    }
    square(ctx, p.accent, q.x * w, q.y * h, 1, 8)
    label(ctx, p, "QUERY", q.x * w, q.y * h + 20, { align: "center", backing: true })
  },
}

// ---- 2. Orbits: each stage of a query is an orbit you add around the engine ------------------------------------------

const STAGES = ["DENSE", "SPARSE", "FILTER", "RERANK"]
type OrbitState = Base & { core: Part }

const orbits: CanvasScene<OrbitState> = {
  setup(_size, p) {
    return { ...base(p), core: sphere(2.2) }
  },
  draw(ctx, s, t, _pointer, { width: w, height: h }) {
    const { p } = s
    ctx.clearRect(0, 0, w, h)
    const time = s.still ? 9 : t % 12
    const unit = Math.min(w, h) / 13
    const cx = w / 2
    const cy = h / 2
    wire(ctx, p, s.core, t * 0.15, unit, cx, cy)
    STAGES.forEach((name, k) => {
      const on = ease(clamp((time - 1 - k * 1.8) / 0.8))
      if (on <= 0) return
      const rx = unit * (3.2 + k * 0.9)
      const ry = rx * 0.34
      const tilt = -0.25 + k * 0.12
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(tilt)
      ctx.strokeStyle = k === STAGES.length - 1 ? p.glow : p.label
      ctx.globalAlpha = (k === STAGES.length - 1 ? 0.7 : LINE_MAX) * on
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU * on)
      ctx.stroke()
      // A satellite on the orbit, carrying vectors in.
      const a = t * (0.5 - k * 0.07) + k * 1.7
      const sx = Math.cos(a) * rx
      const sy = Math.sin(a) * ry
      ctx.restore()
      const gx = cx + sx * Math.cos(tilt) - sy * Math.sin(tilt)
      const gy = cy + sx * Math.sin(tilt) + sy * Math.cos(tilt)
      square(ctx, k === 1 ? p["series-2"] ?? p.glow : p.glow, gx, gy, on)
      const lx = cx + rx * Math.cos(tilt)
      const ly = cy + rx * Math.sin(tilt)
      label(ctx, p, name, lx, ly, { align: "center", backing: true, opacity: on })
    })
  },
}

// ---- 3. Station: modules dock one by one; the engine grows with what you add ----------------------------------------

const MODULES: { name: string; part: () => Part; at: V }[] = [
  { name: "DENSE", part: () => place(lathe([[0, -1.3], [1, -1.3], [1, 1.3], [0, 1.3]], 8), { rot: [0, 0, Math.PI / 2] }), at: [-3.6, 0, 0] },
  { name: "SPARSE", part: () => place(panel(3.8, 1.6), { rot: [Math.PI / 2, 0, 0] }), at: [0, 2.4, 0] },
  { name: "MULTIVECTOR", part: () => box(1.4, 1.4, 1.4), at: [3.6, 0, 0] },
  { name: "FILTERS", part: () => place(panel(3.8, 1.6), { rot: [Math.PI / 2, 0, 0] }), at: [0, -2.4, 0] },
  { name: "QUANTIZATION", part: () => sphere(0.9), at: [0, 0, 3.2] },
  { name: "RERANK", part: () => place(lathe([[0, -0.9], [0.9, 0], [0, 0.9]], 8), {}), at: [0, 0, -3.2] },
]
type StationState = Base & { truss: Part; modules: Part[] }

const station: CanvasScene<StationState> = {
  setup(_size, p) {
    const truss = merge(
      path([[-2.6, 0, 0], [2.6, 0, 0]]),
      path([[0, -1.6, 0], [0, 1.6, 0]]),
      path([[0, 0, -2.2], [0, 0, 2.2]]),
      box(1.2, 1.2, 1.2)
    )
    return { ...base(p), truss, modules: MODULES.map((m) => m.part()) }
  },
  draw(ctx, s, t, _pointer, { width: w, height: h }) {
    const { p } = s
    ctx.clearRect(0, 0, w, h)
    const time = s.still ? 11 : t % 14
    const yaw = 0.6 + t * 0.12
    const unit = Math.min(w, h) / 13
    const cx = w / 2
    const cy = h / 2
    wire(ctx, p, s.truss, yaw, unit, cx, cy)
    MODULES.forEach((m, k) => {
      const d = ease(clamp((time - 0.8 - k * 1.5) / 1.1))
      if (d <= 0) return
      // Slides in from three times as far out.
      const k3 = 1 + 2 * (1 - d)
      const at: V = [m.at[0] * k3, m.at[1] * k3, m.at[2] * k3]
      const moved = place(s.modules[k]!, { at })
      wire(ctx, p, moved, yaw, unit, cx, cy, d)
      const [x, y] = project(at, yaw, unit, cx, cy)
      square(ctx, p.glow, x, y, d)
      if (d > 0.95) label(ctx, p, m.name, x, y + 18, { align: "center", backing: true })
    })
  },
}

// ---- 4. Probe: a search shape sweeps a sphere of vectors; what falls inside it lights up -----------------------------

type ProbeState = Base & { pts: V[] }

const probe: CanvasScene<ProbeState> = {
  setup(_size, p) {
    const r = rng(11)
    const pts: V[] = Array.from({ length: 260 }, () => {
      const u = r() * 2 - 1
      const a = r() * TAU
      const rad = Math.cbrt(r()) * 4
      const q = Math.sqrt(1 - u * u)
      return [rad * q * Math.cos(a), rad * u, rad * q * Math.sin(a)]
    })
    return { ...base(p), pts }
  },
  draw(ctx, s, t, _pointer, { width: w, height: h }) {
    const { p } = s
    ctx.clearRect(0, 0, w, h)
    const time = s.still ? 6 : t
    const yaw = time * 0.1
    const unit = Math.min(w, h) / 11
    const cx = w / 2
    const cy = h / 2
    // The search shape: a cone from the probe toward a point that drifts over the sphere.
    const aim: V = [Math.cos(time * 0.3) * 1.6, Math.sin(time * 0.23) * 1.2, Math.sin(time * 0.3) * 1.6]
    const from: V = [-7, 5, 2]
    const dir = aim.map((c, i) => c - from[i]!) as V
    const dl = Math.hypot(...dir)
    const inside = (v: V) => {
      const rel = v.map((c, i) => c - from[i]!) as V
      const along = (rel[0] * dir[0] + rel[1] * dir[1] + rel[2] * dir[2]) / dl
      const off = Math.hypot(...rel.map((c, i) => c - (dir[i]! / dl) * along))
      return off < 0.12 * along
    }
    const pr = s.pts.map((v) => ({ v, q: project(v, yaw, unit, cx, cy), hit: inside(v) }))
    // The sphere's outline, so the cloud reads as one space.
    ctx.strokeStyle = p.label
    ctx.globalAlpha = LINE_MAX * 0.6
    ctx.beginPath()
    ctx.arc(cx, cy, unit * 4.1, 0, TAU)
    ctx.stroke()
    ctx.globalAlpha = 1
    for (const { q, hit } of pr) {
      if (hit) continue
      ctx.globalAlpha = 0.25 + 0.35 * clamp((q[2] + 4) / 8)
      ctx.fillStyle = p.dim
      ctx.fillRect(Math.round(q[0] - 1), Math.round(q[1] - 1), 2, 2)
    }
    ctx.globalAlpha = 1
    // The beam.
    const [fx, fy] = project(from, yaw, unit, cx, cy)
    const [ax, ay] = project(aim, yaw, unit, cx, cy)
    const len = Math.hypot(ax - fx, ay - fy)
    const nx = -(ay - fy) / len
    const ny = (ax - fx) / len
    const spread = len * 0.12 * 1.6
    const ex = fx + ((ax - fx) / len) * len * 1.6
    const ey = fy + ((ay - fy) / len) * len * 1.6
    ctx.fillStyle = alpha(p.glow, 0.08)
    ctx.strokeStyle = alpha(p.glow, 0.5)
    ctx.beginPath()
    ctx.moveTo(fx, fy)
    ctx.lineTo(ex + nx * spread, ey + ny * spread)
    ctx.lineTo(ex - nx * spread, ey - ny * spread)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    const hits = pr.filter((o) => o.hit).sort((a, b) => b.q[2] - a.q[2])
    hits.forEach(({ v, q }, k) => {
      square(ctx, p.glow, q[0], q[1])
      if (k < 2) small(ctx, p, vec(v[0] / 4, v[1] / 4, v[2] / 4), q[0] + 8, q[1] - 10)
    })
    square(ctx, p.accent, fx, fy, 1, 8)
    label(ctx, p, "QUERY", fx, fy - 18, { align: "center", backing: true })
  },
}

// ---- 5. Collapse: dense and sparse readings of each point, fused into one ranked list --------------------------------

type Particle = { d: [number, number]; s: [number, number]; score: number }
type CollapseState = Base & { parts: Particle[] }

const collapse: CanvasScene<CollapseState> = {
  setup(_size, p) {
    const r = rng(23)
    const parts = Array.from({ length: 36 }, () => {
      const x = 0.12 + r() * 0.5
      const y = 0.12 + r() * 0.76
      return { d: [x, y] as [number, number], s: [x + (r() - 0.5) * 0.18, y + (r() - 0.5) * 0.18] as [number, number], score: r() }
    })
    return { ...base(p), parts }
  },
  draw(ctx, s, t, _pointer, { width: w, height: h }) {
    const { p } = s
    ctx.clearRect(0, 0, w, h)
    const time = s.still ? 7 : t % 10
    const fuse = ease(clamp((time - 2.5) / 1.5))
    const rank = ease(clamp((time - 4.5) / 1.5))
    const ranked = [...s.parts].sort((a, b) => b.score - a.score)
    const top = new Set(ranked.slice(0, 5))
    const teal = p["series-2"] ?? p.bright
    // The ranked list's slots, on the right.
    const lx = w * 0.8
    for (let k = 0; k < 5; k++) {
      const y = h * (0.26 + k * 0.12)
      ctx.strokeStyle = p.label
      ctx.globalAlpha = LINE_MAX * rank
      ctx.beginPath()
      ctx.moveTo(lx - 12, y)
      ctx.lineTo(w * 0.94, y)
      ctx.stroke()
      ctx.globalAlpha = 1
      small(ctx, p, `${k + 1}`, lx - 26, y, rank)
    }
    s.parts.forEach((pt) => {
      const wob = Math.sin(t * 1.3 + pt.score * 9) * 0.006 * (1 - fuse)
      const dx = pt.d[0] * w
      const dy = (pt.d[1] + wob) * h
      const sx = pt.s[0] * w
      const sy = (pt.s[1] - wob) * h
      const mx = dx + (sx - dx) / 2
      const my = dy + (sy - dy) / 2
      if (fuse < 1) {
        // Both readings, joined: the point before fusion.
        ctx.strokeStyle = p.label
        ctx.globalAlpha = LINE_MAX * (1 - fuse)
        ctx.beginPath()
        ctx.moveTo(dx, dy)
        ctx.lineTo(sx, sy)
        ctx.stroke()
        ctx.globalAlpha = 1
        square(ctx, p.glow, dx + (mx - dx) * fuse, dy + (my - dy) * fuse, 1 - fuse * 0.5, 4)
        square(ctx, teal, sx + (mx - sx) * fuse, sy + (my - sy) * fuse, 1 - fuse * 0.5, 4)
      }
      if (fuse > 0) {
        const i = ranked.indexOf(pt)
        let x = mx
        let y = my
        if (top.has(pt)) {
          x = mx + (lx - mx) * rank
          y = my + (h * (0.26 + i * 0.12) - my) * rank
        }
        square(ctx, top.has(pt) ? p.glow : p.dim, x, y, top.has(pt) ? fuse : fuse * (1 - rank * 0.6))
        if (top.has(pt) && rank > 0.9) small(ctx, p, vec(pt.d[0], 1 - pt.d[1]), x + 10, y, rank)
      }
    })
    label(ctx, p, fuse < 0.5 ? "DENSE + SPARSE" : "FUSED", w * 0.37, h * 0.06 + 6, { align: "center", backing: true })
  },
}

// ---- The component ---------------------------------------------------------------------------------------------------

const SCENES = { constellation, orbits, station, probe, collapse } as const

export function HeroOptionVisual({ option }: { option: keyof typeof SCENES }) {
  // A square stage, the hero chart's width.
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[440px]" role="img" aria-label={ARIA[option]}>
      <SceneCanvas key={option} scene={SCENES[option] as CanvasScene<unknown>} />
    </div>
  )
}

const ARIA: Record<keyof typeof SCENES, string> = {
  constellation: "Stars as vectors: a query hops the graph to its nearest neighbors, which join into a constellation",
  orbits: "The engine with an orbit added for each stage of a query: dense, sparse, filter and rerank",
  station: "A station that grows as modules dock: dense, sparse, multivector, filters, quantization and rerank",
  probe: "A sphere of vectors swept by a search shape from a probe; the vectors inside it light up",
  collapse: "Dense and sparse readings of each point fuse, and the top five move into a ranked list",
}
