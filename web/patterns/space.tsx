"use client"

import { SceneCanvas, alpha, type CanvasScene } from "../visuals/scene"
import { depthHaze } from "./depth-haze"
import { definePattern } from "./types"

// Space (design lead, 2026-11-30): the simple space behind the home page's hero, a tech version of a star field, on the
// website's own canvas runner (visuals/scene.tsx), not three.js. From the design lead's references (a dark star field
// with a few bright, colored stars, and a horizon of blue light):
// - Stars as little squares, crisp on the pixel grid like LEDs, sparse and placed at random, in three depths: faint dust,
//   plain stars, and a few bright ones with a soft halo in the palette's blues, indigo and purple. Only some of the
//   bright ones blink, slowly. A few out-of-focus discs, barely there, give depth.
// - A very subtle, dark light at the bottom, in the palette's blue, rising softly from the bottom edge.
// No star sits under the section's own text, buttons or prompt (web/guidelines.ts, "Patterns and illustrations may
// hold text"). Its colors are in web.css (.web-space), dark and light.

// One star for this many square pixels, per depth.
const DUST = 5200
const STARS = 20000
const BRIGHT = 80000
const BLURS = 220000

type Star = {
  x: number
  y: number
  s: number
  a: number
  color: string
  halo: number
  blink: number
  speed: number
  phase: number
}
type Blur = { x: number; y: number; r: number; a: number; color: string }
// low and highMax: how high the light reaches in the middle and at the sides at most, in px; high: at the sides, as a
// share of the height; below: how far under the bottom edge it starts (web.css, --web-horizon-*).
type Horizon = {
  deep: string
  glow: string
  core: string
  strength: number
  low: number
  high: number
  highMax: number
  below: number
  top: boolean
}
// The hover (the horizon variant): every star but the dust, each with its 3 nearest, and which one is lit.
type Links = {
  canvas: HTMLCanvasElement
  nodes: { x: number; y: number; near: number[] }[]
  zones: { x0: number; y0: number; x1: number; y1: number }[]
  color: string
  strength: number
  active: number
  fade: number
  last: number
}
// The shooting star (Home A, --web-space-meteor): every how many seconds, where it may fall (clear of the content),
// and its colors.
type Meteor = {
  every: number
  clear: (x: number, y: number) => boolean
  head: string
  trail: string
}
type State = {
  stars: Star[]
  blurs: Blur[]
  light: { deep: string; near: string; strength: number }
  horizon?: HTMLCanvasElement
  links?: Links
  meteor?: Meteor
}

// One window listener for every Space layer: the pattern takes no pointer events (it sits under the content), so the
// pointer is read from the window, as Hex parts does. It never detaches (cheap, one per page).
const mouse = { x: -1e4, y: -1e4 }
if (typeof window !== "undefined")
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    },
    { passive: true }
  )

// Near a star, it links to its 3 nearest stars with hairlines, like a nearest-neighbor search (2026-12-10, Home A):
// each line grows out from that star to its neighbor, nearest first, one a beat after the other, and draws back into
// it when the pointer leaves. Faint, so it never pulls the eye from the text, and never where the content sits.
function drawLinks(ctx: CanvasRenderingContext2D, l: Links, t: number) {
  // Timed in seconds, not frames, so it runs at the same pace on every screen.
  const dt = Math.min(0.1, Math.max(0, t - l.last))
  l.last = t
  const r = l.canvas.getBoundingClientRect()
  const px = mouse.x - r.left
  const py = mouse.y - r.top
  const reading = l.zones.some(
    (b) => px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1
  )
  let best = -1
  let bestD = 90 * 90
  if (!reading && px >= 0 && py >= 0 && px <= r.width && py <= r.height)
    l.nodes.forEach((n, i) => {
      const d = (n.x - px) ** 2 + (n.y - py) ** 2
      if (d < bestD) {
        best = i
        bestD = d
      }
    })
  // Fade out the old star before the new one fades in.
  if (best !== l.active) {
    l.fade = Math.max(0, l.fade - dt / 0.3)
    if (l.fade === 0) l.active = best
  } else if (best >= 0) l.fade = Math.min(1, l.fade + dt / 0.9)
  const from = l.nodes[l.active]
  if (!from || l.fade === 0) return
  const a = l.strength * l.fade
  ctx.save()
  ctx.lineWidth = 1
  const ease = (x: number) => 1 - (1 - x) ** 3
  from.near.forEach((j, k) => {
    const to = l.nodes[j]
    if (!to) return
    // How far this line has grown: each starts 0.15 after the one before and takes the rest of the fade.
    const grow = ease(Math.min(1, Math.max(0, (l.fade - k * 0.15) / 0.7)))
    if (grow <= 0) return
    const x = from.x + (to.x - from.x) * grow
    const y = from.y + (to.y - from.y) * grow
    const g = ctx.createLinearGradient(from.x, from.y, to.x, to.y)
    g.addColorStop(0, alpha(l.color, a))
    g.addColorStop(1, alpha(l.color, a * 0.35))
    ctx.strokeStyle = g
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(x, y)
    ctx.stroke()
  })
  ctx.restore()
}

// A shooting star (design lead, 2026-12-12, Home A's hero and closing call to action, in the style of a reference
// photo of one): a thin streak in the field's indigo (the hover's link color), fading out toward its tail and growing
// brighter and a little thicker toward its head, which is one of the field's bright stars, a 2px square in the star
// color with a soft indigo halo. It always falls the same way, from the upper left down to the right at 30 degrees,
// the angle of the hexagon's sides and of the hero chart's Freshness to Throughput line, so it runs with the shapes
// around it (design lead, 2026-12-12; 27 degrees, the reference photo's, before), its head crossing about 336px in 1s with up to 224px of streak behind it, at the same
// speed throughout (design lead, 2026-12-12: 300px, then 480px, then 30% less), fading in
// and out, once every --web-space-meteor seconds (8 on Home A), at a new place each time in the sky's right half, its
// whole path clear of the section's text and links; it may pass behind a visual, as the stars do (the hero's chart and
// its cube fill the right half). Reduced motion: none (the still frame falls between two). A dotted trail of
// 1px stars before, earlier that day.
const METEOR = { dir: { x: Math.cos(Math.PI / 6), y: Math.sin(Math.PI / 6) }, run: 336, tail: 224, time: 1, from: 2 }
function drawMeteor(ctx: CanvasRenderingContext2D, m: Meteor, t: number, width: number, height: number) {
  const since = t - METEOR.from
  if (since < 0) return
  const n = Math.floor(since / m.every)
  const u = (since - n * m.every) / METEOR.time
  if (u >= 1) return
  // Where this one falls: in the sky's right half (design lead, 2026-12-12: "close to the second half of the sky, so
  // mostly on the right side"), starting in its upper quarter so it ends above the content under it, its path clear of
  // the content (12 tries).
  const rand = mulberry(n * 7919 + 17)
  const { dir, run } = METEOR
  let start: { x: number; y: number } | null = null
  for (let i = 0; i < 12 && !start; i += 1) {
    const x = width * 0.5 + rand() * Math.max(0, width * 0.5 - run * dir.x - 24)
    const y = height * (0.03 + rand() * 0.22)
    let ok = x + dir.x * run < width && y + dir.y * run < height
    for (let k = 0; ok && k <= run; k += 8) ok = m.clear(x + dir.x * k, y + dir.y * k)
    if (ok) start = { x, y }
  }
  if (!start) return
  // In over the first 15%, out over the last 40%.
  const fade = Math.min(1, u / 0.15) * Math.min(1, (1 - u) / 0.4)
  const came = run * u
  const hx = start.x + dir.x * came
  const hy = start.y + dir.y * came
  const len = Math.min(came, METEOR.tail)
  const tx = hx - dir.x * len
  const ty = hy - dir.y * len
  // The streak: a sliver from nothing at the tail to 1.6px at the head, in a gradient from clear to the indigo, with
  // a faint glow.
  const nx = -dir.y
  const ny = dir.x
  const w = 0.8
  const g = ctx.createLinearGradient(tx, ty, hx, hy)
  g.addColorStop(0, alpha(m.trail, 0))
  g.addColorStop(0.7, alpha(m.trail, 0.35 * fade))
  g.addColorStop(1, alpha(m.trail, 0.9 * fade))
  ctx.save()
  ctx.fillStyle = g
  ctx.shadowColor = alpha(m.trail, 0.6 * fade)
  ctx.shadowBlur = 4
  ctx.beginPath()
  ctx.moveTo(tx, ty)
  ctx.lineTo(hx + nx * w, hy + ny * w)
  ctx.lineTo(hx - nx * w, hy - ny * w)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  // The head: a bright star with a soft halo, as the field's bright ones.
  const halo = ctx.createRadialGradient(hx, hy, 0, hx, hy, 8)
  halo.addColorStop(0, alpha(m.trail, 0.55 * fade))
  halo.addColorStop(0.35, alpha(m.trail, 0.18 * fade))
  halo.addColorStop(1, alpha(m.trail, 0))
  ctx.fillStyle = halo
  ctx.fillRect(hx - 8, hy - 8, 16, 16)
  ctx.globalAlpha = 0.95 * fade
  ctx.fillStyle = m.head
  ctx.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2)
  ctx.globalAlpha = 1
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

// Where the hero's content sits (the horizon variant): the box around its text and buttons and the one around its visual,
// each with 48px around it, so the stars thin out there and stay full in the open space around.
function contentZones(layer: HTMLElement | null) {
  const section = layer?.closest("section")
  if (!layer || !section) return []
  const origin = layer.getBoundingClientRect()
  const box = (els: Element[]) => {
    const rs = els
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width && r.height)
    if (!rs.length) return undefined
    return {
      x0: Math.min(...rs.map((r) => r.left)) - origin.left - 48,
      y0: Math.min(...rs.map((r) => r.top)) - origin.top - 48,
      x1: Math.max(...rs.map((r) => r.right)) - origin.left + 48,
      y1: Math.max(...rs.map((r) => r.bottom)) - origin.top + 48,
    }
  }
  const outside = (el: Element) => !el.closest(".web-pattern")
  const text = [...section.querySelectorAll("h1, h2, p, a, button")].filter(
    outside
  )
  const visuals = [...section.querySelectorAll("svg, canvas, img")].filter(
    (el) => outside(el) && el.getBoundingClientRect().width > 160
  )
  return [box(text), box(visuals)].filter(Boolean) as {
    x0: number
    y0: number
    x1: number
    y1: number
  }[]
}

// The section's text, buttons and prompt, as boxes in the layer's coordinates, with room around them.
function keepOut(layer: HTMLElement | null, which = "h1, h2, h3, p, li, a, button") {
  const section = layer?.closest("section")
  if (!layer || !section) return []
  const origin = layer.getBoundingClientRect()
  return [...section.querySelectorAll(which)].map(
    (el) => {
      const r = el.getBoundingClientRect()
      return {
        x0: r.left - origin.left - 12,
        y0: r.top - origin.top - 12,
        x1: r.right - origin.left + 12,
        y1: r.bottom - origin.top + 12,
      }
    }
  )
}

// Space with a horizon (2026-12-10, from the design lead's references for Home A's hero): an indigo light rising from
// the bottom edge itself, brightest right at the edge with nothing dark under it. In the middle it's a low band along
// the bottom; toward the sides it rises higher, on a curve, so the hero's content above stays on the dark. All indigo:
// the palest at the bottom edge is a light indigo, never white. Drawn once per size into its own canvas, column by
// column, then copied each frame. Its colors are in web.css (.web-space-horizon). Its form changes with where it's
// used (design lead, 2026-12-12: "the gradient can have multiple forms depending on the context"): with
// --web-horizon-from: top it comes down from the top edge instead, the same curve turned over (the low band in the
// middle, deeper at the sides), as at the top of the homes' Security tile (web.css, .web-tile-pattern).
function renderHorizon(h: Horizon, width: number, height: number) {
  const img = document.createElement("canvas")
  img.width = Math.max(1, Math.round(width))
  img.height = Math.max(1, Math.round(height))
  const ctx = img.getContext("2d")
  if (!ctx) return img
  if (h.top) {
    ctx.translate(0, img.height)
    ctx.scale(1, -1)
  }
  // How high the light reaches: a low band in the middle, rising toward the sides.
  const low = Math.min(height * 0.16, h.low)
  const high = Math.min(height * h.high, h.highMax)
  // The light starts 40px under the bottom edge, so the whole of it sits a little lower and only its upper part
  // shows (design lead, 2026-12-10).
  const base = height + h.below
  const step = 2
  for (let x = 0; x < width; x += step) {
    const u = Math.abs(x + step / 2 - width / 2) / (width / 2)
    const reach = low + (high - low) * u ** 1.8
    // A little softer in the middle than at the sides.
    const a = h.strength * (0.7 + 0.3 * u ** 1.2)
    const g = ctx.createLinearGradient(0, base, 0, base - reach)
    g.addColorStop(0, alpha(h.core, a))
    g.addColorStop(0.12, alpha(h.glow, a * 0.85))
    g.addColorStop(0.4, alpha(h.glow, a * 0.4))
    g.addColorStop(0.7, alpha(h.deep, a * 0.25))
    g.addColorStop(1, alpha(h.deep, 0))
    ctx.fillStyle = g
    ctx.fillRect(x, base - reach, step, reach)
  }
  return img
}

const scene: CanvasScene<State> = {
  setup({ width, height }, p, canvas) {
    const layer = canvas.parentElement
    const css = layer ? getComputedStyle(layer) : null
    const read = (name: string, fallback: string) =>
      css?.getPropertyValue(name).trim() || fallback
    const rand = mulberry(301)
    const tints = [1, 2, 3, 4].map((i) => read(`--web-space-tint-${i}`, p.glow))
    const tint = () => tints[Math.floor(rand() * tints.length)] ?? p.glow
    const strength = Number(read("--web-space-light-strength", "0.2"))
    const boxes = keepOut(layer)
    // The horizon variant keeps about one star in five where the content sits, and no bright ones there (2026-12-10).
    const horizonMode = layer?.classList.contains("web-space-horizon")
    const zones = horizonMode ? contentZones(layer) : []
    const inZone = (x: number, y: number) =>
      zones.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)
    const clear = (x: number, y: number) =>
      !boxes.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)
    const area = width * height
    const stars: Star[] = []
    const add = (n: number, make: () => Omit<Star, "x" | "y">) => {
      for (let i = 0; i < n; i += 1) {
        const x = Math.round(rand() * width)
        const y = Math.round(rand() * height)
        const star = make()
        if (inZone(x, y) && (star.halo || rand() > 0.2)) continue
        if (clear(x, y)) stars.push({ x, y, ...star })
      }
    }
    const still = { halo: 0, blink: 0, speed: 0, phase: 0 }
    // Faint dust, 1px.
    add(Math.round(area / DUST), () => ({
      s: 1,
      a: 0.12 + rand() * 0.2,
      color: p.star,
      ...still,
    }))
    // Plain stars, 1 or 2px, now and then tinted.
    add(Math.round(area / STARS), () => ({
      s: rand() < 0.3 ? 2 : 1,
      a: 0.5 + rand() * 0.5,
      color: rand() < 0.3 ? tint() : p.star,
      ...still,
    }))
    // A few bright ones, 2px with a soft halo of 5 to 9px, about half of them blinking. No 3px star, and smaller halos
    // than the first 7 to 14px: they read too large (design lead, 2026-12-01).
    add(Math.max(3, Math.round(area / BRIGHT)), () => ({
      s: 2,
      a: 0.85 + rand() * 0.15,
      color: rand() < 0.35 ? p.star : tint(),
      halo: 5 + rand() * 4,
      blink: rand() < 0.5 ? 1 : 0,
      speed: 0.35 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
    }))
    // Out-of-focus discs, barely there.
    const blurs: Blur[] = []
    for (let i = 0; i < Math.max(2, Math.round(area / BLURS)); i += 1) {
      const x = rand() * width
      const y = rand() * height
      if (clear(x, y))
        blurs.push({
          x,
          y,
          r: 3 + rand() * 4,
          a: 0.06 + rand() * 0.08,
          color: tint(),
        })
    }
    const light = {
      deep: read("--web-space-light", p.glow),
      near: read("--web-space-light-edge", p.bright),
      strength,
    }
    // Space, haze (Home C) keeps the horizon variant's stars and hover but draws no light of its own: the haze is under it.
    const ownLight = !layer?.classList.contains("web-space-haze")
    const horizon =
      horizonMode && ownLight
        ? renderHorizon(
            {
              deep: read("--web-horizon-deep", p.glow),
              glow: read("--web-horizon-glow", p.glow),
              core: read("--web-horizon-core", p.bright),
              strength: Number(read("--web-horizon-strength", "0.5")),
              low: Number(read("--web-horizon-low", "110")),
              high: Number(read("--web-horizon-high", "0.8")),
              highMax: Number(read("--web-horizon-high-max", "640")),
              below: Number(read("--web-horizon-below", "40")),
              top: read("--web-horizon-from", "bottom") === "top",
            },
            width,
            height
          )
        : undefined
    // The stars the hover links: all but the dust, each with its 3 nearest among them.
    const linked = stars.filter(
      (q) => q.color !== p.star || q.a >= 0.5 || q.halo
    )
    const nodes = linked.map((q, i) => ({
      x: q.x,
      y: q.y,
      near: linked
        .map((o, j) => ({ j, d: (o.x - q.x) ** 2 + (o.y - q.y) ** 2 }))
        .filter(({ j }) => j !== i)
        .sort((m, n) => m.d - n.d)
        .slice(0, 3)
        .map(({ j }) => j),
    }))
    const links =
      horizonMode && canvas
        ? {
            canvas,
            nodes,
            zones,
            color: read("--web-space-link", p.glow),
            strength: Number(read("--web-space-link-strength", "0.2")),
            active: -1,
            fade: 0,
            last: 0,
          }
        : undefined
    // The shooting star keeps clear of the section's text and links, not its buttons: a visual's own (the hero chart's
    // cube) would leave it no room in the right half, and it passes behind them as the stars do.
    const every = Number(read("--web-space-meteor", "0"))
    const words = every > 0 ? keepOut(layer, "h1, h2, h3, p, li, a") : []
    const meteor =
      every > 0
        ? {
            every,
            clear: (x: number, y: number) => !words.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1),
            head: p.star,
            trail: read("--web-space-link", p.glow),
          }
        : undefined
    return { stars, blurs, light, horizon, links, meteor }
  },
  draw(ctx, s, t, _pointer, { width, height }) {
    ctx.clearRect(0, 0, width, height)
    if (s.horizon) ctx.drawImage(s.horizon, 0, 0, width, height)
    // The light at the bottom: the palette's blue rising from the bottom edge over the lower 60% (480px at most), on a
    // smoothstep curve so it starts softly and reaches its full strength at the bottom edge without a band; the
    // brighter edge color only blends in over the lower half (design lead, 2026-12-01: subtler and more gradual,
    // still blue at the very bottom; it was the lower 45%, 300px at most, at full strength in the edge color).
    const top = s.links ? height : height - Math.min(height * 0.6, 480)
    const { deep, near, strength } = s.light
    const ease = (x: number) => x * x * (3 - 2 * x)
    const light = ctx.createLinearGradient(0, top, 0, height)
    const edge = ctx.createLinearGradient(0, top, 0, height)
    for (let i = 0; i <= 20; i += 1) {
      const x = i / 20
      light.addColorStop(x, alpha(deep, strength * ease(x)))
      edge.addColorStop(
        x,
        alpha(near, strength * 0.5 * ease(Math.max(0, (x - 0.5) / 0.5)))
      )
    }
    ctx.fillStyle = light
    ctx.fillRect(0, top, width, height - top)
    ctx.fillStyle = edge
    ctx.fillRect(0, top, width, height - top)
    for (const b of s.blurs) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
      g.addColorStop(0, alpha(b.color, b.a))
      g.addColorStop(1, alpha(b.color, 0))
      ctx.fillStyle = g
      ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2)
    }
    for (const q of s.stars) {
      // A blinking star dims and comes back now and then; most of its cycle it holds.
      const dip = q.blink
        ? Math.max(0, Math.sin(t * q.speed + q.phase)) ** 8
        : 0
      const a = q.a * (1 - 0.75 * dip)
      if (q.halo) {
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.halo)
        g.addColorStop(0, alpha(q.color, 0.5 * a))
        g.addColorStop(0.3, alpha(q.color, 0.16 * a))
        g.addColorStop(1, alpha(q.color, 0))
        ctx.fillStyle = g
        ctx.fillRect(q.x - q.halo, q.y - q.halo, q.halo * 2, q.halo * 2)
      }
      ctx.globalAlpha = a
      ctx.fillStyle = q.color
      // Squares on whole pixels, crisp like LEDs.
      ctx.fillRect(
        q.x - Math.floor(q.s / 2),
        q.y - Math.floor(q.s / 2),
        q.s,
        q.s
      )
    }
    ctx.globalAlpha = 1
    if (s.meteor) drawMeteor(ctx, s.meteor, t, width, height)
    if (s.links) drawLinks(ctx, s.links, t)
  },
}

export const space = definePattern({
  id: "space",
  name: "Space",
  kind: "background",
  description:
    "A sparse star field of little squares, a few bright ones haloed in the palette's blues and blinking slowly, over a faint, dark blue light at the bottom. Behind the home page's hero.",
  Layer: () => (
    <div className="web-space absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})

export const spaceHorizon = definePattern({
  id: "space-horizon",
  name: "Space, horizon",
  kind: "background",
  description:
    "Space's star field over an indigo light rising from the bottom edge: a low band in the middle, higher toward the sides, so the content stays on the dark. Behind Home A's hero.",
  status: "exploring",
  Layer: () => (
    <div className="web-space web-space-horizon absolute inset-0">
      <SceneCanvas scene={scene} />
    </div>
  ),
})

// Space with the haze (2026-12-10, Home C, the design lead): Home A's hero background with Depth haze in place of the
// indigo light. The same stars, thinned where the content sits, and the same hover; under them, the website's Depth
// haze (patterns/depth-haze.tsx) turned over so it's lit from the bottom, kept out of the content: up the two outer
// sides and in a thin strip along the bottom edge (web.css, .web-space-haze-light).
export const spaceHaze = definePattern({
  id: "space-haze",
  name: "Space, haze",
  kind: "background",
  description:
    "Space's star field over Depth haze lit from the bottom, rising up the two outer sides and in a thin strip along the bottom edge, so the content stays on the dark. Behind Home C's hero and closing call to action.",
  status: "exploring",
  Layer: () => (
    <div className="web-space web-space-horizon web-space-haze absolute inset-0">
      <div className="web-space-haze-light absolute inset-0">
        <depthHaze.Layer />
      </div>
      <SceneCanvas scene={scene} />
    </div>
  ),
})
