"use client"

import * as React from "react"

import {
  DASH,
  RADIUS,
  brandFor,
  brandWidth,
  brandmark,
  chip,
  connector,
  defaultStyle,
  flow,
  isDark,
  measure,
  port,
  series,
  solid,
  text,
  type BrandName,
  type DiagramStyle,
} from "@qdrant/diagrams/kit"
import { prefersStill, type Pt } from "@qdrant/diagrams/lib"
import { ASSETS } from "../lib/assets"
import { SceneCanvas, alpha, type CanvasScene, type Palette } from "./scene"

// Home B's bento graphics drawn with the diagram system (design lead, 2026-12-12: "made with the diagram system so they
// look very similar to the diagram components, including materials, colors, supporting elements", keeping the bento's
// layout; the Resilience tile keeps its dust globe). Each is a canvas scene drawn by the kit (diagrams/kit) in its
// default style, Plated, as the website's diagrams are: filled chips in the mono, a brandmark before a tool's name (Qdrant's in amaranth), dot ports, curved connectors with dots of light
// running along them, dashed lines for what's checked or compared, and color by role (a tenant is a group, so it takes
// a series color; Qdrant is the one amaranth mark). The neutral chips sit one level lower than the kit's filled chip,
// and every chip, tag, tile and badge has a faint edge a step brighter than its fill (design lead, 2026-12-12; ground,
// edge). Screen readers get the same content as a list beside each canvas.

const STYLE = defaultStyle
const STILL_T = 2.4

type Base = { w: number; h: number; p: Palette; still: boolean }
const base = (w: number, h: number, p: Palette): Base => ({ w, h, p, still: prefersStill() })
const time = (s: Base, t: number) => (s.still ? STILL_T : t)

// The indigo lines, at much less contrast than the kit's (its glow at 70%): 30% (design lead, 2026-12-12: "much less
// contrast"); the SSO connectors the kit's own, drawn at 45% opacity.
const LINE = 0.3
const LINK_OPACITY = 0.45
// A dot of light runs along a line at the kit's speed, then the line rests for REST seconds before the next one, so the
// effects come less often (design lead, 2026-12-12: "the speed is good, it's the frequency"; a dot on every line all the
// time before). offset: where in the cycle a line starts, so the lines take turns. Reduced motion: the still frame's.
const REST = 5
function sparseFlow(ctx: CanvasRenderingContext2D, p: Palette, pts: Pt[], now: number, offset: number, opacity = 1) {
  let total = 0
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y)
  const pass = Math.max(80, total) / 60
  const local = (((now + offset) % (pass + REST)) + pass + REST) % (pass + REST)
  if (local < pass) flow(ctx, p, STYLE, pts, local, opacity)
}

// The points of a smooth curve through knots, with flat tangents at the ends (a Catmull-Rom spline), sampled.
function spline(knots: Pt[], steps = 16): Pt[] {
  const out: Pt[] = [knots[0]!]
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 2] ?? knots[i - 1]!
    const b = knots[i - 1]!
    const c = knots[i]!
    const d = knots[i + 1] ?? c
    const c1 = { x: b.x + (c.x - a.x) / 6, y: i === 1 ? b.y : b.y + (c.y - a.y) / 6 }
    const c2 = { x: c.x - (d.x - b.x) / 6, y: i === knots.length - 1 ? c.y : c.y - (d.y - b.y) / 6 }
    for (let j = 1; j <= steps; j++) {
      const u = j / steps
      const v = 1 - u
      out.push({
        x: v * v * v * b.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * c.x,
        y: v * v * v * b.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * c.y,
      })
    }
  }
  return out
}

function stroke(ctx: CanvasRenderingContext2D, pts: Pt[], color: string, dash?: number[]) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.lineCap = "round"
  if (dash) ctx.setLineDash(dash)
  ctx.beginPath()
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)))
  ctx.stroke()
  ctx.restore()
}

// A chip's width before it's drawn, as the kit's chip measures it (its brandmark, its parts two spaces apart, 8px sides).
function chipWidth(ctx: CanvasRenderingContext2D, p: Palette, s: DiagramStyle, parts: string[], brand?: Parameters<typeof brandWidth>[0]) {
  const gap = measure(ctx, p, s, "  ")
  const text = parts.reduce((sum, t) => sum + measure(ctx, p, s, t), 0) + gap * (parts.length - 1)
  return Math.ceil(text + (brand ? brandWidth(brand, 12) + 6 : 0)) + 16
}

// A neutral chip's ground, one level lower than the kit's filled chip (draw.ts, chip: the scene's line at 55% on dark
// and 45% on light over the solid surface): 35% and 30% (design lead, 2026-12-12: the chips read too raised); with a
// 1px edge one step lighter than its fill on dark and one step darker on light, as a raised card's edge stands out from
// its face, very low contrast (design lead, 2026-12-12: an edge on every part of the bento; the cards' own line color,
// --web-line, earlier that day, which read no brighter than the chips' fill). radius: the chips' 4px, or half the size for the round badges.
function ground(ctx: CanvasRenderingContext2D, p: Palette, b: { x: number; y: number; w: number; h: number }, radius: number = RADIUS.chip) {
  const x = Math.round(b.x)
  const y = Math.round(b.y)
  const w = Math.round(b.w)
  const h = Math.round(b.h)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.fillStyle = solid(p)
  ctx.fill()
  ctx.fillStyle = alpha(p.line, isDark(p) ? 0.35 : 0.3)
  ctx.fill()
  edge(ctx, p, { x, y, w, h }, radius)
  ctx.restore()
}

// A chip's 1px edge, inside its box: the text color at 16% on dark and 12% on light, over its fill.
function edge(ctx: CanvasRenderingContext2D, p: Palette, b: { x: number; y: number; w: number; h: number }, radius: number) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, Math.max(0, radius - 0.5))
  ctx.strokeStyle = alpha(p.star, isDark(p) ? 0.16 : 0.12)
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
}

// The Security tile's chips, a step up from the kit's (design lead, 2026-12-12: "a little bit bigger"): 32px tall,
// 14px mono, 12px sides, a 16px brandmark before a tool's name (Qdrant's in amaranth), on the lower ground.
const CARD = { h: 32, size: 14, pad: 12, mark: 16 }
function cardWidth(ctx: CanvasRenderingContext2D, p: Palette, label: string) {
  const brand = brandFor(label)
  return Math.ceil(measure(ctx, p, STYLE, label, CARD.size) + (brand ? brandWidth(brand, CARD.mark) + 8 : 0)) + CARD.pad * 2
}
function card(ctx: CanvasRenderingContext2D, p: Palette, label: string, x: number, y: number) {
  const brand = brandFor(label)
  const w = cardWidth(ctx, p, label)
  const left = Math.round(x - w / 2)
  ground(ctx, p, { x: left, y: y - CARD.h / 2, w, h: CARD.h })
  let cursor = left + CARD.pad
  if (brand) {
    const bw = brandWidth(brand, CARD.mark)
    brandmark(ctx, p, brand, cursor + bw / 2, Math.round(y), { size: CARD.mark, color: p.star })
    cursor += bw + 8
  }
  text(ctx, p, STYLE, label, cursor, Math.round(y) + 1, { size: CARD.size, color: p.star })
}

// An SVG asset drawn once in a color, at the screen's resolution, for a mark that isn't in the kit (the compliance seals,
// Microsoft's logo): the repo's own file, never redrawn.
function tinted(src: string, w: number, h: number, color: string, dpr: number, done: (c: HTMLCanvasElement) => void) {
  const img = new Image()
  img.onload = () => {
    const c = document.createElement("canvas")
    c.width = Math.round(w * dpr)
    c.height = Math.round(h * dpr)
    const g = c.getContext("2d")
    if (!g) return
    g.drawImage(img, 0, 0, c.width, c.height)
    g.globalCompositeOperation = "source-in"
    g.fillStyle = color
    g.fillRect(0, 0, c.width, c.height)
    done(c)
  }
  img.src = src
}

function Canvas<S>({ scene, height, label, items }: { scene: CanvasScene<S>; height: number; label: string; items: string[] }) {
  return (
    <div className="relative -mx-5 w-[calc(100%+40px)] shrink-0" style={{ height }}>
      <ul className="sr-only" aria-label={label}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <SceneCanvas scene={scene} />
    </div>
  )
}

// ---- Security: single sign-on ------------------------------------------------------------------------------------

// The sign-in providers on the arc, as before (visuals/home-relaunch.tsx, SsoProviders): the arc a boundary (the
// kit's dashed zone line), each provider a chip on it, Okta led by its brandmark and Microsoft (Active Directory and
// Azure AD) as its logo alone, the repo's file in the chip's text color, as before (design lead, 2026-12-12: the kit has
// no Microsoft mark, and AZURE AD with Azure's mark, tried that day, went back to the logo), and a connector from
// each down into Qdrant Cloud, a chip at the arc's middle with Qdrant's mark in amaranth, a dot of light running along
// each one in turn. The arc is the old drawing's circle, scaled to the tile: radius 200 in a 340-wide box, its top 44
// down, the chips (CARD) where it crosses their x, Okta and SAML a little further out than the old chips so the bigger
// ones don't touch. The boundary is faint, the scene's dim at 30% (design lead, 2026-12-12: "much more subtle").
const SSO_H = 236
const PROVIDERS = [
  { name: "LDAP", x: 24 },
  { name: "OKTA", x: 70 },
  { name: "MICROSOFT", x: 170 },
  { name: "SAML", x: 270 },
  { name: "OIDC", x: 316 },
]
const HUB = "QDRANT CLOUD"

// Microsoft's logo in its chip: 18px tall, so its wordmark's letters match the chips' 14px mono.
const MS = { h: 18, w: (18 * 120) / 25.6 }
type SsoState = Base & { microsoft: HTMLCanvasElement | null }

const ssoScene: CanvasScene<SsoState> = {
  setup({ width, height, dpr }, p) {
    const s: SsoState = { ...base(width, height, p), microsoft: null }
    tinted(`${ASSETS}/logos/customers/microsoft-mono.svg`, MS.w, MS.h, p.star, dpr, (c) => (s.microsoft = c))
    return s
  },
  draw(ctx, s, t) {
    const { w, h, p } = s
    const now = time(s, t)
    ctx.clearRect(0, 0, w, h)
    // The drawing sits in the tile's content box, 20px in from each side of the canvas.
    const inner = w - 40
    const k = inner / 340
    const cx = w / 2
    const r = 200 * k
    const cy = 44 + r
    const yAt = (x: number) => cy - Math.sqrt(Math.max(0, r * r - (x - cx) ** 2))

    // The boundary.
    ctx.save()
    ctx.setLineDash(DASH.boundary)
    ctx.strokeStyle = alpha(p.dim, 0.3)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI)
    ctx.stroke()
    ctx.restore()

    // Qdrant Cloud, at the middle, and the connectors that reach it.
    const hubW = cardWidth(ctx, p, HUB)
    const hubY = 200
    const spread = (hubW - 32) / 4
    const at = PROVIDERS.map((q) => {
      const x = 20 + q.x * k
      return { x, y: yAt(x) }
    })
    at.forEach((q, i) => {
      const from = { x: q.x, y: q.y + CARD.h / 2 }
      const to = { x: cx + (i - 2) * spread, y: hubY - CARD.h / 2 }
      const pts = connector(ctx, p, STYLE, from, to, { axis: "y", head: false, opacity: LINK_OPACITY })
      sparseFlow(ctx, p, pts, now, i * 1.7, LINK_OPACITY + 0.2)
      port(ctx, p, STYLE, from.x, from.y)
      port(ctx, p, STYLE, to.x, to.y)
    })
    card(ctx, p, HUB, cx, hubY)
    PROVIDERS.forEach((q, i) => {
      const { x, y } = at[i]!
      if (q.name !== "MICROSOFT") return card(ctx, p, q.name, x, y)
      // The chip's ground, with the logo in place of text.
      const cw = Math.ceil(MS.w) + CARD.pad * 2
      const left = Math.round(x - cw / 2)
      ground(ctx, p, { x: left, y: y - CARD.h / 2, w: cw, h: CARD.h })
      if (s.microsoft) ctx.drawImage(s.microsoft, left + CARD.pad, Math.round(y - MS.h / 2), MS.w, MS.h)
    })
  },
}

export function SsoDiagram() {
  return (
    <div className="relative w-full shrink-0" style={{ height: SSO_H }}>
      <ul className="sr-only" aria-label="Single sign-on providers">
        {["LDAP", "Okta", "Microsoft Active Directory and Azure AD", "SAML", "OIDC"].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {/* The canvas reaches over the tile's 20px sides, as the other tiles' graphics do. */}
      <div className="absolute inset-y-0 -inset-x-5">
        <SceneCanvas scene={ssoScene} />
      </div>
    </div>
  )
}

// ---- Multitenancy ------------------------------------------------------------------------------------------------

// The tenants' points: two rows of chips drifting sideways on the card itself, one left and one right, 72s a lap as
// before, each chip a tenant's payload, group_id and its value, the card's edges cutting them as they leave (design
// lead, 2026-12-12: no frame and no label; a plate titled COLLECTION holding them, faded at its sides, earlier that
// day). A tenant is a group, so each takes a series color, the same in both rows (the kit's series, indigo first).
// Still for reduced motion.
const TENANT_ROWS = [
  ["tenant_a", "tenant_b", "tenant_c", "tenant_d"],
  ["tenant_e", "tenant_f", "tenant_g", "tenant_h"],
]
const TENANT_ALL = TENANT_ROWS.flat()
const LAP = 72

const tenantsScene: CanvasScene<Base> = {
  setup: ({ width, height }, p) => base(width, height, p),
  draw(ctx, s, t) {
    const { w, h, p } = s
    const now = time(s, t)
    ctx.clearRect(0, 0, w, h)
    const gap = 10
    TENANT_ROWS.forEach((row, r) => {
      const widths = row.map((name) => chipWidth(ctx, p, STYLE, ["group_id", name]))
      const lap = widths.reduce((a, b) => a + b + gap, 0)
      const shift = ((now / LAP) * lap) % lap
      const y = h / 2 - 18 + r * 36
      // The chips sit on whole pixels (the kit's chip rounds its x), so the row moves as one by its exact offset, a
      // fraction of a pixel a frame: a steady linear drift, not 1px steps.
      const offset = r === 0 ? -shift : shift - lap
      ctx.save()
      ctx.translate(offset, 0)
      let x = 0
      while (x + offset < w) {
        row.forEach((name, i) => {
          if (x + offset + widths[i]! > 0 && x + offset < w)
          {
            chip(ctx, p, STYLE, [["group_id", p.label], [name, p.star]], x, y, {
              tint: series(p, TENANT_ALL.indexOf(name)),
            })
            edge(ctx, p, { x, y: Math.round(y - 12), w: widths[i]!, h: 24 }, RADIUS.chip)
          }
          x += widths[i]! + gap
        })
      }
      ctx.restore()
    })
  },
}

export function TenantsDiagram() {
  return (
    <Canvas
      scene={tenantsScene}
      height={128}
      label="Tenants in one collection, each by its payload's group_id"
      items={TENANT_ALL.map((name) => `group_id: ${name}`)}
    />
  )
}

// ---- Compliance --------------------------------------------------------------------------------------------------

// The three certifications, SOC 2, HIPAA and GDPR, each its seal in the text color on a round tile of the other chips'
// ground and edge (design lead, 2026-12-12, for consistency; the kit's plate, lit from above with a shadow, before),
// centered, on the three lines of Home A's composition: the middle one dashed, a check, with a port where it meets each
// tile, and the outer two connectors gathering toward the middle seal, a dot of light running along each.
const SEALS = [
  { file: "soc-2", name: "SOC 2 Type II" },
  { file: "hipaa", name: "HIPAA" },
  { file: "gdpr", name: "GDPR" },
]
const SEAL = 52
const PLATE = 76

type SealState = Base & { seals: (HTMLCanvasElement | null)[] }

const complianceScene: CanvasScene<SealState> = {
  setup({ width, height, dpr }, p) {
    const s: SealState = { ...base(width, height, p), seals: SEALS.map(() => null) }
    SEALS.forEach((seal, i) => tinted(`${ASSETS}/badges/${seal.file}.svg`, SEAL, SEAL, p.star, dpr, (c) => (s.seals[i] = c)))
    return s
  },
  draw(ctx, s, t) {
    const { w, h, p } = s
    const now = time(s, t)
    ctx.clearRect(0, 0, w, h)
    const mid = h / 2
    const bend = (y0: number, y1: number) => spline([{ x: 0, y: y0 }, { x: w / 2, y: y1 }, { x: w, y: y0 }], 24)
    const outer = [bend(14, 38), bend(h - 14, h - 38)]
    outer.forEach((pts, i) => {
      stroke(ctx, pts, alpha(p.glow, LINE))
      sparseFlow(ctx, p, pts, now, i * 3.5, 0.7)
    })
    stroke(ctx, [{ x: 0, y: mid }, { x: w, y: mid }], p.dim, DASH.link)

    const step = PLATE + 16
    SEALS.forEach((_, i) => {
      const x = w / 2 + (i - 1) * step
      ground(ctx, p, { x: x - PLATE / 2, y: mid - PLATE / 2, w: PLATE, h: PLATE }, PLATE / 2)
      port(ctx, p, STYLE, x - PLATE / 2, mid)
      port(ctx, p, STYLE, x + PLATE / 2, mid)
      const seal = s.seals[i]
      if (seal) ctx.drawImage(seal, x - SEAL / 2, mid - SEAL / 2, SEAL, SEAL)
    })
  },
}

export function ComplianceDiagram() {
  return <Canvas scene={complianceScene} height={128} label="Compliance" items={SEALS.map((s) => s.name)} />
}

// ---- Observability -----------------------------------------------------------------------------------------------

// The monitoring graph, as before (visuals/home-relaunch.tsx, MonitoringSteps): a value line rising to the right,
// a connector in the family through the same points with a dot of light running along it and a port at each point
// between the tools, a dashed comparison line beside it, faint (the scene's dim at 30%; design lead, 2026-12-12: "much
// more subtle"), and the tools on the line, each its brandmark alone, 28px in the bright text color on a 56px tile of
// the lower chip ground (design lead, 2026-12-12: "more compelling" than chips with names, tried that day; the text
// under it names them): Prometheus low at a quarter of the width, Grafana in the middle, Datadog high at three quarters.
const TOOLS: { brand: BrandName; label: string; at: [number, number] }[] = [
  { brand: "prometheus", label: "Prometheus", at: [0.24, 88] },
  { brand: "grafana", label: "Grafana", at: [0.5, 56] },
  { brand: "datadog", label: "Datadog", at: [0.76, 28] },
]
const TILE = 56

const monitoringScene: CanvasScene<Base> = {
  setup: ({ width, height }, p) => base(width, height, p),
  draw(ctx, s, t) {
    const { w, h, p } = s
    const now = time(s, t)
    ctx.clearRect(0, 0, w, h)
    const tool: Pt[] = TOOLS.map((q) => ({ x: w * q.at[0], y: q.at[1] }))
    const knots: Pt[] = [
      { x: 0, y: 66 },
      { x: w * 0.11, y: 80 },
      tool[0]!,
      { x: w * 0.37, y: 62 },
      tool[1]!,
      { x: w * 0.62, y: 70 },
      tool[2]!,
      { x: w * 0.89, y: 20 },
      { x: w, y: 32 },
    ]
    const compare = spline([
      { x: 0, y: 48 },
      { x: w * 0.2, y: 74 },
      { x: w * 0.44, y: 58 },
      { x: w * 0.6, y: 76 },
      { x: w * 0.84, y: 36 },
      { x: w, y: 50 },
    ])
    stroke(ctx, compare, alpha(p.dim, 0.3), DASH.link)
    const value = spline(knots)
    stroke(ctx, value, alpha(p.glow, LINE))
    sparseFlow(ctx, p, value, now, 0, 0.7)
    knots.forEach((q) => {
      if (q.x > 0 && q.x < w && !tool.includes(q)) port(ctx, p, STYLE, q.x, q.y)
    })
    TOOLS.forEach((q, i) => {
      const { x, y } = tool[i]!
      ground(ctx, p, { x: x - TILE / 2, y: y - TILE / 2, w: TILE, h: TILE })
      brandmark(ctx, p, q.brand, x, y, { size: TILE / 2, color: p.star })
    })
  },
}

export function MonitoringDiagram() {
  return (
    <Canvas
      scene={monitoringScene}
      height={128}
      label="Monitoring tools: Prometheus, Grafana and Datadog"
      items={TOOLS.map((q) => q.label)}
    />
  )
}
