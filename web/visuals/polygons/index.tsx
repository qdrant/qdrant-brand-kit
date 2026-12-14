"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import { SceneCanvas, type CanvasScene, type Palette, type Pointer } from "../scene"
import type { V } from "./kit"
import { objects, type PolygonId, type PolygonObject } from "./objects"

// The polygon collection (design lead, 2026-12-11): space objects as wire meshes in the vector globe's look (Home A's
// CTA, visuals/vector-globe.tsx), for backgrounds and supporting graphics. Every object is the same system:
// - one mesh of triangles whose edges are all about one length (./kit.ts), drawn at one scale, SCALE px an edge in a
//   440px frame, so the polygons are the same size from one object to the next;
// - one view, close to isometric: an orthographic projection looking down PITCH, the object turned to its best side
//   and swaying slowly about the vertical;
// - the globe's lines: the label color, faint at the back and clearer at the front, at most 18% (design lead,
//   2026-12-14; 28% before);
// - the globe's vectors: some of the mesh's points, each an indigo 6px square with its label, the point's own vector
//   (its position from the object's center, over the object's radius) as the Qdrant docs write one, a JSON array with
//   one decimal, in 10px mono in the secondary text color; on the near side only, and never two labels overlapping.
// The object leans toward the pointer, and the vector nearest the pointer lights up: a query finding its neighbor.
// It turns only on screen, and stands still for reduced motion (visuals/scene.tsx).
//
// Two looks (design lead, 2026-12-11):
// - "lines": the vector globe's own (Home A's CTA): only its lines, in the label color, 1px, faint at the back and
//   clearer at the front, at most 18%, with no fill (design lead, 2026-12-12: like the globe again; the hero glass's
//   tinted faces and rim light, tried on 2026-12-11, made the objects read gray and solid);
// - "color": the same object as tinted glass, in its own hue from the color primitives (objects.ts): every triangle
//   filled with the tint, back to front, so the faces behind show through the ones in front; more color where a face
//   turns away (its edge, as glass thickens at a rim), a highlight where a face catches the light from the upper left,
//   and a soft glow of the tint behind it. Its lines are 1.5px, in a lighter step of the same hue.
// - "glass" (a trial, design lead, 2026-12-14): the hero chart's glass (web.css, .web-shape-glass.web-glass-clear),
//   once, in the object's outline, under the Lines look's lines, so the polygon objects share the hexagon's material,
//   30% fainter (web.css, .web-glass-soft) so a whole object reads as light as the hexagon beside its many lines.
//   The glass is one flat surface, never a face's: every triangle goes into one path, each turned the same way on
//   screen, so where faces overlap the glass still shows once (filling face by face, front and back, is what made the
//   Color look read gray). Its fade runs down the outline's box on screen, as on the hexagon, not with the object's
//   turn; it is a layer behind the canvas, so it blurs what's behind it as the hero's does.

const SCALE = 44
const PITCH = 0.5
const SWAY = 0.35
const SQUARE = 6
// About this many of an object's points carry a vector.
const VECTORS = 18
// How near the pointer has to be to a vector to light it, in px.
const NEAR = 72

export type PolygonLook = "lines" | "color" | "glass"

type Mesh = { pts: V[]; edges: [number, number][]; faces: [number, number, number][]; radius: number; dots: Dot[] }
type Dot = { i: number; id: string }
// The glass's colors: its tint, its lines and its highlight, steps of the object's hue for the theme.
type Glass = { tint: string; line: string; shine: string }
type State = Mesh & {
  p: Palette
  text: string
  glass: Glass | null
  // The glass look's layer behind the canvas.
  outline: HTMLElement | null
  lean: { x: number; y: number; t: number }
}

const meshes = new Map<PolygonId, Mesh>()

// The light, from the upper left and a little in front, as on the planets.
const LIGHT = (() => {
  const l = [-0.45, 0.65, 0.6]
  const n = Math.hypot(l[0]!, l[1]!, l[2]!)
  return l.map((c) => c / n) as V
})()

// Whether a CSS color is light, through a 1px canvas: the theme, from the scene's background.
function isLight(css: string) {
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!probe) return false
  probe.fillStyle = css
  probe.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140
}

function glassOf(def: PolygonObject, el: Element, p: Palette): Glass {
  const css = getComputedStyle(el)
  const step = (n: number) => css.getPropertyValue(`--qd-color-${def.hue}-${n}`).trim() || p.glow
  return isLight(p.bg)
    ? { tint: step(500), line: step(600), shine: step(100) }
    : { tint: step(400), line: step(300), shine: step(100) }
}

// A point's vector as the docs write one: [0.9, 0.1, 0.1].
const vector = (v: V) => `[${v.map((c) => (Math.abs(c) < 0.05 ? 0 : c).toFixed(1)).join(", ")}]`

function mesh(id: PolygonId) {
  const cached = meshes.get(id)
  if (cached) return cached
  const { pts: raw, edges, faces } = objects[id].build()
  // Centered on its bounding box, so it sits in the middle of its frame.
  const lo = [0, 1, 2].map((k) => Math.min(...raw.map((p) => p[k]!)))
  const hi = [0, 1, 2].map((k) => Math.max(...raw.map((p) => p[k]!)))
  const c = lo.map((l, k) => (l + hi[k]!) / 2)
  const pts = raw.map((p): V => [p[0] - c[0]!, p[1] - c[1]!, p[2] - c[2]!])
  const radius = Math.max(...pts.map((p) => Math.hypot(...p)))
  // The vectors sit on the mesh's intersections: points where lines meet (never a face's unseen center).
  const joined = new Set(edges.flat())
  const candidates = pts.map((_, i) => i).filter((i) => joined.has(i))
  const every = Math.max(1, Math.round(candidates.length / VECTORS))
  const dots: Dot[] = []
  for (let n = Math.floor(every / 2); n < candidates.length; n += every) {
    const i = candidates[n]!
    const p = pts[i]!
    dots.push({ i, id: vector([p[0] / radius, p[1] / radius, p[2] / radius]) })
  }
  const built = { pts, edges, faces, radius, dots }
  meshes.set(id, built)
  return built
}

function scene(def: PolygonObject, look: PolygonLook): CanvasScene<State> {
  const id = def.id as PolygonId
  return {
    setup: (_size, p, canvas) => {
      const text = getComputedStyle(canvas).getPropertyValue("--muted-foreground").trim() || p.label
      const glass = look === "color" ? glassOf(def, canvas, p) : null
      const outline = look === "glass" ? canvas.parentElement?.querySelector<HTMLElement>("[data-polygon-glass]") ?? null : null
      return { p, text, glass, outline, ...mesh(id), lean: { x: 0, y: 0, t: 0 } }
    },
    draw: (ctx, s, t, pointer: Pointer, { width, height }) => {
      ctx.clearRect(0, 0, width, height)
      const unit = (SCALE * Math.min(width, height)) / 440
      const cx = width / 2
      const cy = height / 2
      // The lean follows the pointer over about a second.
      const dt = Math.min(0.1, Math.max(0, t - s.lean.t))
      s.lean.t = t
      const k = 1 - Math.exp(-dt * 2.4)
      const tx = pointer.inside ? Math.max(-1, Math.min(1, (pointer.x - cx) / (width / 2))) : 0
      const ty = pointer.inside ? Math.max(-1, Math.min(1, (pointer.y - cy) / (height / 2))) : 0
      s.lean.x += (tx - s.lean.x) * (dt ? k : 1)
      s.lean.y += (ty - s.lean.y) * (dt ? k : 1)

      const yaw = def.yaw + Math.sin(t * 0.12) * SWAY + s.lean.x * 0.45
      const pitch = PITCH + s.lean.y * 0.18
      const [ca, sa, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
      // Turn about the vertical, then look down: x right, y up, z toward the viewer.
      const at = s.pts.map(([x, y, z]) => {
        const x1 = x * ca + z * sa
        const z1 = -x * sa + z * ca
        const y2 = y * cp - z1 * sp
        const z2 = y * sp + z1 * cp
        return { x: cx + x1 * unit, y: cy - y2 * unit, z: z2 / s.radius, v: [x1, y2, z2] as V }
      })

      const { p, glass } = s
      if (glass) drawGlass(ctx, s, glass, at, cx, cy, unit)
      if (s.outline) clipOutline(s.outline, s.faces, at)

      // The lines, in eight steps of depth, each one path: faint at the back, clearer at the front, at most 18% in the
      // label color, as on the globe (in the Color look, 1.5px in the glass's line color, up to 62%).
      ctx.lineWidth = glass ? 1.5 : 1
      ctx.strokeStyle = glass ? glass.line : p.label
      const BANDS = 8
      const paths = Array.from({ length: BANDS }, () => new Path2D())
      for (const [i, j] of s.edges) {
        const m = at[i]!
        const n = at[j]!
        const depth = ((m.z + n.z) / 2 + 1) / 2
        const band = Math.min(BANDS - 1, Math.max(0, Math.floor(depth * BANDS)))
        paths[band]!.moveTo(m.x, m.y)
        paths[band]!.lineTo(n.x, n.y)
      }
      paths.forEach((path, band) => {
        const depth = (band + 0.5) / BANDS
        ctx.globalAlpha = glass ? 0.1 + 0.52 * depth ** 1.4 : 0.025 + 0.155 * depth ** 1.6
        ctx.stroke(path)
      })

      // The vectors on the near side, the one nearest the pointer first so it always shows.
      const near = s.dots.filter((d) => at[d.i]!.z > 0.1)
      let hit = -1
      if (pointer.inside) {
        let best = NEAR
        near.forEach((d, n) => {
          const q = at[d.i]!
          const dist = Math.hypot(q.x - pointer.x, q.y - pointer.y)
          if (dist < best) [best, hit] = [dist, n]
        })
      }
      const order = hit >= 0 ? [near[hit]!, ...near.filter((_, n) => n !== hit)] : near
      const placed: { x0: number; x1: number; y: number }[] = []
      ctx.font = `10px ${p.mono}`
      ctx.letterSpacing = "0.5px"
      ctx.textBaseline = "middle"
      order.forEach((d, n) => {
        const q = at[d.i]!
        const w = ctx.measureText(d.id).width
        // To the right of the square, or to its left near the frame's right edge.
        const right = q.x + 14 + w < width - 8
        const box = right ? { x0: q.x + 8, x1: q.x + 14 + w, y: q.y } : { x0: q.x - 14 - w, x1: q.x - 8, y: q.y }
        if (box.x0 < 8 || q.y < 10 || q.y > height - 10) return
        if (placed.some((b) => Math.abs(b.y - box.y) < 16 && b.x0 < box.x1 && box.x0 < b.x1)) return
        placed.push(box)
        const lit = hit >= 0 && n === 0
        ctx.globalAlpha = lit ? 1 : Math.min(1, (q.z - 0.1) / 0.35)
        ctx.fillStyle = lit ? p.bright : p.glow
        const size = lit ? SQUARE + 2 : SQUARE
        ctx.fillRect(Math.round(q.x - size / 2), Math.round(q.y - size / 2), size, size)
        ctx.fillStyle = lit ? p.star : s.text
        ctx.textAlign = right ? "left" : "right"
        ctx.fillText(d.id, right ? box.x0 : box.x1, q.y)
      })
      ctx.letterSpacing = "0px"
      ctx.globalAlpha = 1
    },
    animate: true,
  }
}

// The glass look: its layer set to the outline's box, and clipped to every triangle in one path. Each triangle is turned
// clockwise on screen, so under the nonzero rule the overlaps add up and the union fills once, with no holes.
function clipOutline(el: HTMLElement, faces: [number, number, number][], at: { x: number; y: number }[]) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const q of at) {
    if (q.x < x0) x0 = q.x
    if (q.x > x1) x1 = q.x
    if (q.y < y0) y0 = q.y
    if (q.y > y1) y1 = q.y
  }
  const r = (n: number) => Math.round(n * 10) / 10
  let d = ""
  for (const [i, j, k] of faces) {
    const a = at[i]!
    let b = at[j]!
    let c = at[k]!
    if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) [b, c] = [c, b]
    d += `M${r(a.x - x0)} ${r(a.y - y0)}L${r(b.x - x0)} ${r(b.y - y0)}L${r(c.x - x0)} ${r(c.y - y0)}Z`
  }
  el.style.left = `${x0}px`
  el.style.top = `${y0}px`
  el.style.width = `${x1 - x0}px`
  el.style.height = `${y1 - y0}px`
  el.style.clipPath = `path(nonzero, "${d}")`
}

// The glass: the tint's glow behind the object, then every triangle, back to front.
function drawGlass(
  ctx: CanvasRenderingContext2D,
  s: State,
  glass: Glass,
  at: { x: number; y: number; z: number; v: V }[],
  cx: number,
  cy: number,
  unit: number
) {
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, s.radius * unit * 1.15)
  glow.addColorStop(0, glass.tint)
  glow.addColorStop(1, "transparent")
  ctx.globalAlpha = 0.16
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, cx * 2, cy * 2)

  const faces = s.faces.map((f) => {
    const [a, b, c] = [at[f[0]]!, at[f[1]]!, at[f[2]]!]
    const u = [b.v[0] - a.v[0], b.v[1] - a.v[1], b.v[2] - a.v[2]]
    const w = [c.v[0] - a.v[0], c.v[1] - a.v[1], c.v[2] - a.v[2]]
    const n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!]
    const l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1
    // Glass has no inside or outside: both sides of a face catch the light alike.
    const facing = Math.abs(n[2]! / l)
    const light = Math.abs((n[0]! * LIGHT[0] + n[1]! * LIGHT[1] + n[2]! * LIGHT[2]) / l)
    return { a, b, c, depth: (a.z + b.z + c.z) / 3, facing, light }
  })
  faces.sort((m, n) => m.depth - n.depth)
  for (const f of faces) {
    const front = (f.depth + 1) / 2
    ctx.beginPath()
    ctx.moveTo(f.a.x, f.a.y)
    ctx.lineTo(f.b.x, f.b.y)
    ctx.lineTo(f.c.x, f.c.y)
    ctx.closePath()
    // More color where the face turns away, as glass thickens toward its rim; the faces behind a little dimmer.
    ctx.globalAlpha = (0.05 + 0.2 * (1 - f.facing) ** 1.4 + 0.06 * f.light) * (0.6 + 0.4 * front)
    ctx.fillStyle = glass.tint
    ctx.fill()
    const shine = f.light ** 14
    if (shine > 0.03) {
      ctx.globalAlpha = shine * 0.32 * (0.4 + 0.6 * front)
      ctx.fillStyle = glass.shine
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

const scenes = new Map<string, CanvasScene<State>>()
const sceneFor = (id: PolygonId, look: PolygonLook) => {
  const key = `${id}:${look}`
  let found = scenes.get(key)
  if (!found) scenes.set(key, (found = scene(objects[id], look)))
  return found
}

// One object, filling its parent (which must be positioned).
export function Polygon({
  object,
  look = "lines",
  className,
}: {
  object: PolygonId
  look?: PolygonLook
  className?: string
}) {
  return (
    <div aria-hidden className={cn("absolute inset-0", className)}>
      {look === "glass" && <div data-polygon-glass="" className="web-shape-glass web-glass-clear web-glass-soft absolute border-0" />}
      <SceneCanvas scene={sceneFor(object, look)} />
    </div>
  )
}

export type { PolygonId }
