"use client"

import type { PatternNote } from "../types"
import { mulberry } from "./engine"
import { DustPainter, dustMove, dustStrength, dustWeight } from "./dust"
import { HOVER, MOTION, TAU, batch, clamp, cosmos, smooth, type Env } from "./cosmos"

// Vector flows (design lead, 2026-12-12, Home E, exploring): the Hex ribbon (references.tsx) as a family. Every shape is
// a fluid flow of small hexagons, each hexagon a vector, so a shape reads as data in motion: a ring, a wave, a
// closed orbit, a double helix, a stream. They share one engine:
// - A shape is a path through the section (a curve, open or closed) and how wide its band is. Thousands of hexagons
//   flow along the path, each at its own pace, gathered toward the band's middle and thinning to its edges.
// - The band's four strips in the website's colors that hold in both themes (glow, bright, glow, star), so the flow
//   reads in bands, as in the ribbon; the hexagons at the middle a little larger and stronger.
// - An open path fades in and out at its ends; a closed one turns with no ends. A shape can breathe, its path moving
//   slowly with time, so it stays fluid without moving fast.
// - Hover: the hexagons part around the pointer, as in the ribbon. The space set's text guard (cosmos.tsx) keeps every
//   shape clear of the section's text, icons and controls.
// Two materials (design lead, 2026-12-12): hex, the ribbon's small hexagons in four color bands; and dust, the
// Planet ring's particles (planet-ring.tsx), tiny squares in indigo mixed toward the bright tone, most of them faint
// and a few heavier and brighter, in fine bands across the flow with a thin gap, as in the ring. Home E's flows are
// in dust.
// Reduced motion: one still frame of the flow.

const VECTORS: PatternNote = {
  rule: "Hexagons are vectors",
  source: "Home E, design lead, 2026-12-12",
  text: "Every mark is a small hexagon standing for a vector, so each shape is a flow of vectors. Exploring.",
}

// A point on a shape's path and the path's normal there, for the band's width.
type At = { x: number; y: number; nx: number; ny: number; depth?: number }
type Shape = {
  // The path at u (0 to 1 along it), in px, at time t (seconds), for one strand (0 unless the shape has two).
  at: (u: number, w: number, h: number, t: number, strand: number) => { x: number; y: number; depth?: number }
  // Half the band's width, in px.
  band: (w: number, h: number) => number
  closed?: boolean
  // How fast the hexagons travel along the path, in path lengths per second at their usual pace.
  speed?: number
  // Hexagons per 1,000 px² of band (9 is the ribbon's), and how large they are (1 is the ribbon's).
  density?: number
  size?: number
  // For two strands (the helix): each hexagon on one of them.
  strands?: number
}

type Material = "hex" | "dust"
// Dust spreads wider than hexagons, as the ring does: its band 1.6 times as wide, with 2.6 times as many particles
// per area, since each is under 1.5px.
const DUST_BAND: Record<Material, number> = { hex: 1, dust: 1.6 }
// wgt: a dust particle's weight, 0 to 1, mostly light (the ring's rand^2.5): heavier ones larger and brighter.
type Vec = { u: number; v: number; j: number; s: number; k: number; wgt: number; ox: number; oy: number }
type Flow = { key: string; vecs: Vec[]; dust: DustPainter }

// The path's point and its normal, from two nearby points.
function pointAt(shape: Shape, u: number, w: number, h: number, t: number, strand: number): At {
  const a = shape.at(u, w, h, t, strand)
  const b = shape.at(u + 0.002, w, h, t, strand)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const d = Math.hypot(dx, dy) || 1
  return { x: a.x, y: a.y, nx: -dy / d, ny: dx / d, depth: a.depth }
}

// The path's length, to give every shape the same density of hexagons whatever its size.
function length(shape: Shape, w: number, h: number) {
  let total = 0
  let prev = shape.at(0, w, h, 0, 0)
  for (let i = 1; i <= 120; i += 1) {
    const next = shape.at(i / 120, w, h, 0, 0)
    total += Math.hypot(next.x - prev.x, next.y - prev.y)
    prev = next
  }
  return total
}

// Across the band: for dust, spread across it in fine bands with a thin gap, as in the Planet ring.
// A little denser toward the band's core, so the flow reads as a body with depth rather than a flat strip (design
// lead, 2026-12-12, after a reference of glowing star dust), but kept sparse there too (design lead, 2026-12-12: the
// core was too crowded, at 0.12 + 0.88 (1 - |v|)^2.2).
function dustAcross(rand: () => number) {
  let v: number
  do v = rand() * 2 - 1
  while ((v > 0.28 && v < 0.36) || rand() > (0.55 + 0.45 * Math.sin(v * 9) ** 2) * (0.45 + 0.55 * (1 - Math.abs(v)) ** 1.2))
  return v
}

function populate(shape: Shape, w: number, h: number, seed: number, material: Material): Vec[] {
  const rand = mulberry(seed)
  const area = length(shape, w, h) * shape.band(w, h) * DUST_BAND[material] * 2
  const count = Math.round(clamp((area / 1000) * (shape.density ?? 9) * (material === "dust" ? 2.6 : 1), 200, 16000))
  return Array.from({ length: count }, (_, i) => {
    // Across the band, gathered at its middle (hex), or in the ring's bands, denser at the core (dust).
    const v = material === "dust" ? dustAcross(rand) : (rand() + rand() + rand()) / 1.5 - 1
    // Dust: heavier, brighter particles toward the core.
    const core = 1 - Math.abs(v)
    return {
      u: rand(),
      v,
      wgt: material === "dust" ? dustWeight(rand(), core) : rand() ** 2.5,
      j: (rand() - 0.5) * 2,
      s: 0.5 + rand() * 0.9,
      k: shape.strands ? i % shape.strands : 0,
      ox: 0,
      oy: 0,
    }
  })
}


function flowSpec(shape: Shape, seed: number, material: Material) {
  return {
    init: (w: number, h: number): Flow => ({ key: `${w}x${h}`, vecs: populate(shape, w, h, seed, material), dust: new DustPainter() }),
    frame(ctx: CanvasRenderingContext2D, s: Flow, e: Env) {
      const { w, h, p, t } = e
      const key = `${w}x${h}`
      if (s.key !== key) {
        s.key = key
        s.vecs = populate(shape, w, h, seed, material)
      }
      const band = shape.band(w, h) * DUST_BAND[material]
      const speed = shape.speed ?? 0.008
      const size = shape.size ?? 1
      const layers = [batch(5), batch(5), batch(5), batch(5)]
      // Dust: painted by the shared painter (dust.ts), as the footer's wordmark is.
      if (material === "dust") s.dust.begin()
      s.vecs.forEach((q, id) => {
        // Pinned by the pointer (Home B, dust.ts): held at the pointer, not moving along the flow.
        const pin = material === "dust" ? s.dust.pin(id) : null
        if (!pin) q.u = (q.u + e.dt * speed * q.s) % 1
        const at = pointAt(shape, q.u, w, h, t, q.k)
        const off = q.v * band + q.j * band * 0.35 * Math.abs(q.v) ** 2
        let x = at.x + at.nx * off
        let y = at.y + at.ny * off
        // Hover: the vectors part around the pointer (a magnet on Home B, dust.ts).
        const [tx, ty] = dustMove(x - e.px, y - e.py, e.hover)
        q.ox = e.still ? tx : q.ox + (tx - q.ox) * clamp(e.dt * 6, 0, 1)
        q.oy = e.still ? ty : q.oy + (ty - q.oy) * clamp(e.dt * 6, 0, 1)
        if (pin) {
          q.ox = pin[0] - x
          q.oy = pin[1] - y
        }
        x += q.ox
        y += q.oy
        // An open path fades in over its first 10% and out over its last 10%.
        const ends = shape.closed ? 1 : smooth(0, 0.1, q.u) * smooth(1, 0.9, q.u)
        // depth (0 far, 1 near): a closed orbit's back half and a helix's far strand smaller and fainter.
        const depth = at.depth ?? 1
        const edge = 1 - Math.abs(q.v) * 0.55
        const k = q.v < -0.45 ? 0 : q.v < 0.05 ? 1 : q.v < 0.5 ? 2 : 3
        const r = (1 + 1.3 * q.s * edge) * size * (0.6 + 0.4 * depth)
        const a = (0.5 + 0.5 * edge) * ends * (0.35 + 0.65 * depth)
        if (x < -10 || y < -10 || x > w + 10 || y > h + 10) return
        if (material === "dust") {
          // Brighter toward the band's core and its near side, deeper at its fringe and far side.
          const core = (1 - Math.abs(q.v)) ** 1.4 * (0.5 + 0.5 * depth)
          const strength = dustStrength(q.wgt, core) * ends * (0.35 + 0.65 * depth)
          // The band's lower side in shadow: how far below the path the particle sits, in band widths.
          const below = (at.ny * off) / band
          s.dust.add(x, y, q.wgt, core, strength, size * (0.7 + 0.3 * depth), clamp(below * 1.3, 0, 1), id)
        } else layers[k]?.add(x, y, r, a)
      })
      if (material === "dust") {
        s.dust.end(ctx, p.glow, p.bright, { x: e.px, y: e.py, inside: e.inside, t, ink: p.star, indigo: p["series-1"], field: true, still: e.still })
        return
      }
      const colors = [p.glow, p.bright, p.glow, p.star]
      layers.forEach((b, i) => b.fill(ctx, colors[i] ?? p.glow))
    },
  }
}

// ---- The shapes -------------------------------------------------------------------------------------------------------

// The dust shapes' line, the Stream's (wave-long's) band, so every shape reads at the same weight (design lead,
// 2026-12-14: the arcs read too thick next to the stream). A shape's band in its layer's height h, which runs half a
// section below its section (LONG); with density 9, the default, its particles per px of path match the stream's.
// Shapes of two or three strands share their count, so each strand is lighter and the shape as a whole matches.
const LONG = 1.5
const dustLine = (w: number, h: number) => clamp((h / LONG) * 0.1, 24, 80)

// Arc: the Hex ribbon's sweep, a wide arc on the right of a section, its center past the right edge.
const arc: Shape = {
  at: (u, w, h) => {
    const R = Math.max(h * 0.75, w * 0.32)
    const ang = Math.PI * (0.62 + 0.72 * u)
    return { x: w * 1.02 + Math.cos(ang) * R, y: h * 0.58 - Math.sin(ang) * R * 0.92 }
  },
  band: (w, h) => Math.max(h * 0.75, w * 0.32) * 0.28,
  closed: true,
}
// The arc in dust, at the stream's weight (the hex ribbon keeps its wide band).
const arcDust: Shape = { ...arc, band: dustLine }

// Arc, centered: the arc turned into a wide arch over the section's middle, its center under the bottom edge, rising
// from the bottom left over a centered heading and down to the bottom right (design lead, 2026-12-14: the arc as an
// option for centered headings).
const arcCentered: Shape = {
  at: (u, w, h) => {
    const R = Math.max(h * 1.05, w * 0.44)
    const ang = Math.PI * (0.9 - 0.8 * u)
    return { x: w * 0.5 + Math.cos(ang) * R, y: h * 1.25 - Math.sin(ang) * R * 0.95 }
  },
  band: dustLine,
}

// Wave: an S-curve (design lead, 2026-12-12, after two references sketched over the hero): its flat part under the
// section's bottom on the left, so only the band's upper fringe shows there; it comes in at the bottom at about 40% of
// the width, rises steeply through the middle, crossing half the height at about 63%, and eases off toward the top
// right, at about a fifth of the height at the right edge; breathing a little with time. A logistic curve centered at
// 55% of the width, from 124% of the height down to 18% (centered at 64%, flat along the bottom edge, earlier that
// day).
const wave: Shape = {
  at: (u, w, h, t) => {
    const x = -0.05 * w + u * 1.1 * w
    const rise = 1 / (1 + Math.exp(-(x / w - 0.55) / 0.13))
    return { x, y: h * (1.24 - 1.06 * rise) + Math.sin(u * TAU * 1.1 + t * 0.12) * h * 0.02 }
  },
  band: (w, h) => clamp(h * 0.1, 24, 80),
  speed: 0.006,
}

// The wave with its tail carried on past the section (Home E, design lead, 2026-12-12): its layer reaches half the
// section's height below it (web.css, [data-home-e]), so the page reads as one canvas, and the wave's flat left part,
// under the section's bottom, bends down again and leaves the page's left edge, behind the next section's content. In
// the section's own height it's the wave above. LONG is the layer's height over the section's.
const waveLong: Shape = {
  at: (u, w, H, t) => {
    const h = H / LONG
    const x = -0.05 * w + u * 1.1 * w
    const rise = 1 / (1 + Math.exp(-(x / w - 0.55) / 0.13))
    const drop = 1 / (1 + Math.exp((x / w - 0.12) / 0.08))
    return { x, y: h * (1.24 - 1.06 * rise + 0.12 * drop) + Math.sin(u * TAU * 1.1 + t * 0.12) * h * 0.02 }
  },
  band: dustLine,
  speed: 0.006,
}

// Stream: a thin flow along a cell, from left to right, gently waving; for the section titles' cells.
const stream: Shape = {
  at: (u, w, h, t) => ({
    x: -0.05 * w + u * 1.1 * w,
    y: h * 0.5 + Math.sin(u * TAU * 1.6 + t * 0.15) * h * 0.22,
  }),
  band: (w, h) => clamp(h * 0.16, 10, 40),
  speed: 0.005,
  density: 7,
  size: 0.85,
}

// Helix: two strands twisting around each other across the section, the far one smaller and fainter.
const helix: Shape = {
  at: (u, w, h, t, strand) => {
    const phase = u * TAU * 1.5 + t * 0.1 + strand * Math.PI
    return {
      x: -0.05 * w + u * 1.1 * w,
      y: h * 0.55 + Math.sin(phase) * h * 0.22,
      depth: 0.5 + 0.5 * Math.cos(phase),
    }
  },
  band: (w, h) => clamp(h * 0.06, 10, 36),
  speed: 0.005,
  strands: 2,
}

// The helix in dust, denser (design lead, 2026-12-14, in the Dust set): the count is set by one strand's length and
// shared by the two.
const helixDust: Shape = { ...helix, density: 20 }

// Orbit: a closed ring, slightly tilted, around the section's middle, like a planet's ring around a centered heading
// (the text guard keeps it off the letters); its near half larger and stronger, its far half smaller and fainter.
const orbit: Shape = {
  at: (u, w, h, t) => {
    const ang = u * TAU
    const rx = w * 0.4
    const ry = h * 0.36
    const tilt = -0.06 + Math.sin(t * 0.05) * 0.02
    const ex = Math.cos(ang) * rx
    const ey = Math.sin(ang) * ry
    return {
      x: w * 0.5 + ex * Math.cos(tilt) - ey * Math.sin(tilt),
      y: h * 0.5 + ex * Math.sin(tilt) + ey * Math.cos(tilt),
      depth: 0.5 + 0.5 * Math.sin(ang),
    }
  },
  band: (w, h) => clamp(h * 0.07, 12, 40),
  closed: true,
  // Slow, a turn in about 4 minutes (design lead, 2026-12-12: too fast at 0.01).
  speed: 0.004,
}

// The orbit in dust (design lead, 2026-12-14, in the Dust set: better aligned, its front fuller): level and centered in
// the section, with even room above and below, its far half fainter but still clearly a ring. The front, the near
// half, has two more strands, just outside and inside the ring, so it's thicker and denser there: each runs from the
// ring's upper left, under the front, to its upper right, three quarters of the way around, and its offset from the
// ring grows from nothing at its ends to the most at the front, so the thick part blends into the ring the same way on
// both sides (2026-12-14: the front strands stopped short at the sides, and the right side looked cut). The count is
// set by the ring's length and shared by the three strands. The ring wider than the section, its sides past its left
// and right edges, so it reads as part of something larger rather than a whole shape in a box (design lead,
// 2026-12-14).
const orbitDust: Shape = {
  at: (u, w, h, t, strand) => {
    const front = strand > 0
    const ang = front ? Math.PI / 2 + (u * 2 - 1) * Math.PI * 0.75 : u * TAU
    const swell = front ? Math.max(0, Math.sin(ang)) : 0
    const r = 1 + (strand === 1 ? 0.04 : strand === 2 ? -0.04 : 0) * swell
    const rx = w * 0.62 * r
    const ry = h * 0.3 * r
    const tilt = Math.sin(t * 0.05) * 0.01
    const ex = Math.cos(ang) * rx
    const ey = Math.sin(ang) * ry
    return {
      x: w * 0.5 + ex * Math.cos(tilt) - ey * Math.sin(tilt),
      y: h * 0.5 + ex * Math.sin(tilt) + ey * Math.cos(tilt),
      depth: 0.65 + 0.35 * Math.max(0, Math.sin(ang)),
    }
  },
  band: (w, h) => clamp(h * 0.06, 12, 36),
  speed: 0.004,
  strands: 3,
  density: 30,
}

// Swirl: a small closed loop, a vortex of vectors, for a box such as the testimonial's logo.
const swirl: Shape = {
  at: (u, w, h, t) => {
    const ang = u * TAU
    const r = Math.min(w, h) * (0.36 + 0.04 * Math.sin(ang * 3 + t * 0.2))
    return { x: w * 0.5 + Math.cos(ang) * r * 1.25, y: h * 0.5 + Math.sin(ang) * r, depth: 0.5 + 0.5 * Math.sin(ang) }
  },
  band: (w, h) => Math.min(w, h) * 0.09,
  closed: true,
  speed: 0.012,
  density: 10,
  size: 0.8,
}

// ---- The Dust set's new shapes (design lead, 2026-12-14: a set of at least ten dust shapes for Visuals, Dust, the
// home's stream first). Dust only, in the same engine as the shapes above. ------------------------------------------

// Infinity: a figure of eight lying across the section's middle, closed, the flow running through its crossing; one
// loop nearer, larger and stronger, the other farther, breathing a little. Wider than the section, its loops' ends past
// its left and right edges, so it isn't a whole shape in a box (design lead, 2026-12-14).
const infinity: Shape = {
  at: (u, w, h, t) => {
    const ang = u * TAU
    const d = 1 + Math.sin(ang) ** 2
    const A = w * 0.64
    const B = h * 0.8 * (1 + 0.04 * Math.sin(t * 0.1))
    return { x: w * 0.5 + (A * Math.cos(ang)) / d, y: h * 0.5 + (B * Math.sin(ang) * Math.cos(ang)) / d, depth: 0.75 + 0.25 * Math.cos(ang) }
  },
  band: dustLine,
  closed: true,
  speed: 0.004,
}

// Swell: one long, low wave along the section's lower third, a soft dip and a crest across the width, drifting slowly
// to the right; calm enough to sit under a hero's heading.
const swell: Shape = {
  at: (u, w, h, t) => {
    const x = -0.05 * w + u * 1.1 * w
    return { x, y: h * 0.74 + Math.sin((x / w) * TAU * 1 - t * 0.04) * h * 0.07 }
  },
  band: dustLine,
  speed: 0.004,
}

// Cradle: a wide, shallow curve dipping under the section's middle, its two ends rising off the sides, like a bowl
// under a centered heading.
const cradle: Shape = {
  at: (u, w, h, t) => {
    const k = u * 2 - 1
    return { x: -0.05 * w + u * 1.1 * w, y: h * (0.9 - 0.5 * k * k) + Math.sin(t * 0.05) * h * 0.01 }
  },
  band: dustLine,
  speed: 0.004,
}

// Corner: a quarter circle around the section's top-right corner, framing it, clear of a heading on the left.
const corner: Shape = {
  at: (u, w, h, t) => {
    const r = Math.min(w * 0.36, h * 0.8) * (1 + 0.015 * Math.sin(t * 0.06))
    const ang = Math.PI / 2 + u * (Math.PI / 2) * 1.2 - 0.1
    return { x: w + Math.cos(ang) * r, y: Math.sin(ang) * r }
  },
  band: dustLine,
  speed: 0.004,
}

// Lanes: three thin, even curves side by side, never crossing, like orbits seen edge on. Two versions to compare
// (design lead, 2026-12-14: the first lanes, a lopsided rise flattening at the right, read neither organic nor
// symmetric).
// Organic: one long, soft wave across the section, rising from its lower left, through a gentle crest and dip, and off
// its right edge, the lanes' spacing slowly opening and closing along it, each lane breathing on its own.
const lanes: Shape = {
  at: (u, w, h, t, strand) => {
    const x = -0.05 * w + u * 1.1 * w
    const k = strand - 1
    const mid = h * (0.8 - 0.3 * u) - Math.sin(u * Math.PI * 1.6 + 0.3) * h * 0.15
    const gap = h * (0.085 + 0.035 * Math.sin(u * Math.PI * 2 + t * 0.03))
    return { x, y: mid + k * gap + Math.sin(t * 0.05 + strand * 1.7) * h * 0.004 }
  },
  band: (w, h) => clamp(h * 0.012, 3, 8),
  speed: 0.004,
  strands: 3,
  // The count is set by one lane's length and shared by the three.
  density: 48,
}

// Symmetric: three concentric, shallow arcs low in the section, cresting at its center and falling evenly to both
// sides, their ends past the left and right edges, the inner arc the brightest.
const lanesSymmetric: Shape = {
  at: (u, w, h, t, strand) => {
    const rx = w * (0.6 + 0.06 * strand)
    const ry = h * (0.4 + 0.11 * strand)
    const ang = Math.PI * (0.94 - 0.88 * u)
    return {
      x: w * 0.5 + Math.cos(ang) * rx,
      y: h * 1.12 - Math.sin(ang) * ry + Math.sin(t * 0.05) * h * 0.004,
      depth: 1 - 0.15 * strand,
    }
  },
  band: (w, h) => clamp(h * 0.012, 3, 8),
  speed: 0.004,
  strands: 3,
  density: 48,
}

const flow = (id: string, name: string, description: string, shape: Shape, seed: number, material: Material = "hex") =>
  cosmos({ id, name, kind: "background", description, notes: [VECTORS, HOVER, MOTION], seed, spec: flowSpec(shape, seed, material) })

const hexFlows = [
  flow(
    "flow-arc",
    "Vector flow, arc",
    "The Hex ribbon as a vector flow: a wide arc of small hexagons on the right of a section, flowing along it. Hover: they part around the pointer.",
    arc,
    41
  ),
  flow(
    "flow-wave",
    "Vector flow, wave",
    "A long, slow wave of small hexagons in an S-curve, flat along a section's bottom on the left, rising steeply through its middle and leveling off near its top on the right, breathing with time. Hover: they part around the pointer.",
    wave,
    43
  ),
  flow(
    "flow-helix",
    "Vector flow, helix",
    "Two strands of small hexagons twisting around each other across a section, the far one smaller and fainter. Hover: they part around the pointer.",
    helix,
    47
  ),
  flow(
    "flow-orbit",
    "Vector flow, orbit",
    "A ring of small hexagons around a section's middle, slightly tilted and turning, its near half larger and stronger. Hover: they part around the pointer.",
    orbit,
    53
  ),
  flow(
    "flow-stream",
    "Vector flow, stream",
    "A thin, gently waving stream of small hexagons along a cell, for a section title's band. Hover: they part around the pointer.",
    stream,
    59
  ),
  flow(
    "flow-swirl",
    "Vector flow, swirl",
    "A small loop of hexagons turning in a box, for the testimonial's logo. Hover: they part around the pointer.",
    swirl,
    61
  ),
]

// The same shapes in the Planet ring's dust (design lead, 2026-12-12, Home E).
const dustShapes: [string, string, Shape, number][] = [
  ["arc", "a wide arc on the right of a section", arcDust, 41],
  ["arc-centered", "a wide arch over a section's middle, for a centered heading", arcCentered, 109],
  ["wave", "a long, slow wave in an S-curve, flat along a section's bottom on the left, rising steeply through its middle and leveling off near its top on the right", wave, 43],
  ["wave-long", "the wave, its tail carried on below the section and off the page's left edge (its layer half the section's height taller)", waveLong, 43],
  ["helix", "two strands twisting around each other across a section, the far one fainter", helixDust, 47],
  ["orbit", "a level ring around a section's middle, its front thicker and denser", orbitDust, 53],
  ["stream", "a thin, gently waving stream along a cell, for a section title's band", stream, 59],
  ["swirl", "a small loop turning in a box, for the testimonial's logo", swirl, 61],
  ["infinity", "a figure of eight lying across a section's middle, one loop nearer than the other", infinity, 79],
  ["swell", "one long, low wave along a section's lower third, a soft dip and a crest across it", swell, 89],
  ["cradle", "a wide, shallow curve dipping under a section's middle, its ends rising off the sides", cradle, 97],
  ["corner", "a quarter circle around a section's top-right corner", corner, 101],
  ["lanes", "three thin, even curves in one long, soft wave across a section, their spacing opening and closing", lanes, 107],
  ["lanes-symmetric", "three concentric, shallow arcs low in a section, cresting at its center, their ends past the sides", lanesSymmetric, 113],
]
const dustFlows = dustShapes.map(([key, what, shape, seed]) =>
  flow(
    `flow-${key}-dust`,
    `Vector flow, ${key}, dust`,
    `The Planet ring's particles as ${what}, in its fine bands, most of them faint and a few brighter. Hover: they part around the pointer.`,
    shape,
    seed,
    "dust"
  )
)

export const vectorFlows = [...hexFlows, ...dustFlows]
