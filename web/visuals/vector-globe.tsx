"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import { SceneCanvas, type CanvasScene, type Palette } from "./scene"

// The vector globe (design lead, 2026-12-10, Home A's CTA): a geodesic sphere, its points joined into a closed mesh of
// triangles with no gaps, all close to the same size, the lines continuous all round so they form the globe (design
// lead, 2026-12-10: uniform polygons; nudged off the grid before), turning slowly. The vectors are a few of its
// points, each an indigo 6px square like the hero chart's values, and each with its label: the point's own vector,
// its three coordinates on the unit sphere, written the way the Qdrant docs write a vector, a JSON array with one
// decimal, as in [0.9, 0.1, 0.1] (Points, qdrant.tech/documentation), in the hero chart's label type: 10px mono, a
// little tracked, in the secondary text color (design lead, 2026-12-10; neutral 3px squares too, and labels on some
// only, before). The side away from the viewer fades back; the vectors show only on the near side.
// Its colors are the scene palette's (web.css, --web-scene-*), so it follows the theme; it turns only on screen, and
// stands still for reduced motion (visuals/scene.tsx).

// The mesh: an icosahedron with each edge split in 5 (252 points), its triangles all close to the same size.
const SPLIT = 5
// A vector every 9 points (28 of them).
const DOT_EVERY = 9
const SQUARE = 6
// The turn, in radians a second (a full turn in about 105 seconds; half the first speed, design lead, 2026-12-10),
// about an axis tilted 0.38 radians toward the viewer.
const TURN = 0.06
const TILT = 0.38
// Room around the sphere for the labels, in px.
const PAD = 28

type V = [number, number, number]
type Dot = { i: number; id: string }
type Globe = { p: Palette; text: string; pts: V[]; edges: [number, number][]; dots: Dot[] }

const norm = (v: V): V => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}

// A geodesic sphere: the icosahedron's 20 faces, each cut into a triangular grid, every grid point pushed out onto the
// sphere. Points shared by two faces are kept once, so the mesh closes.
export function geodesic(split: number) {
  const t = (1 + Math.sqrt(5)) / 2
  const ico: V[] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ]
  const faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ]
  const pts: V[] = []
  const index = new Map<string, number>()
  const at = (v: V) => {
    const u = norm(v)
    const key = u.map((c) => c.toFixed(5)).join(",")
    let k = index.get(key)
    if (k === undefined) {
      k = pts.length
      index.set(key, k)
      pts.push(u)
    }
    return k
  }
  const seen = new Set<string>()
  const edges: [number, number][] = []
  const join = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`
    if (a === b || seen.has(key)) return
    seen.add(key)
    edges.push([a, b])
  }
  for (const [ia, ib, ic] of faces) {
    const [a, b, c] = [norm(ico[ia]!), norm(ico[ib]!), norm(ico[ic]!)]
    const grid: number[][] = []
    for (let i = 0; i <= split; i += 1) {
      grid[i] = []
      for (let j = 0; j <= split - i; j += 1) {
        const k = split - i - j
        grid[i]![j] = at([
          (a[0] * k + b[0] * i + c[0] * j) / split,
          (a[1] * k + b[1] * i + c[1] * j) / split,
          (a[2] * k + b[2] * i + c[2] * j) / split,
        ])
      }
    }
    for (let i = 0; i < split; i += 1)
      for (let j = 0; j < split - i; j += 1) {
        const p0 = grid[i]![j]!
        const p1 = grid[i + 1]![j]!
        const p2 = grid[i]![j + 1]!
        join(p0, p1)
        join(p0, p2)
        join(p1, p2)
      }
  }
  return { pts, edges }
}

// A point's vector as the docs write one: [0.9, 0.1, 0.1].
function vector(v: V | undefined) {
  if (!v) return undefined
  return `[${v.map((c) => (Math.abs(c) < 0.05 ? 0 : c).toFixed(1)).join(", ")}]`
}

// upperOnly: the vectors on the sphere's upper half only, for a globe whose lower half sits behind a card (the home's
// call to action, its lower half behind the footer, design lead, 2026-12-14), so no label shows past the card's side.
const makeScene = (upperOnly: boolean): CanvasScene<Globe> => ({
  setup: (_size, p, canvas) => {
    const { pts, edges } = geodesic(SPLIT)
    const dots: Dot[] = []
    for (let i = 0; i < pts.length; i += DOT_EVERY) dots.push({ i, id: vector(pts[i]) ?? "" })
    // The hero chart's label color, the secondary text color.
    const text = getComputedStyle(canvas).getPropertyValue("--muted-foreground").trim() || p.label
    return { p, text, pts, edges, dots }
  },
  draw: (ctx, s, t, _pointer, { width, height }) => {
    ctx.clearRect(0, 0, width, height)
    const r = Math.min(width, height) / 2 - PAD
    if (r <= 0) return
    const cx = width / 2
    const cy = height / 2
    const a = t * TURN
    const [ca, sa, ct, st] = [Math.cos(a), Math.sin(a), Math.cos(TILT), Math.sin(TILT)]
    // Turn about the vertical axis, then tilt toward the viewer: x right, y down, z toward the viewer.
    const at = s.pts.map(([x, y, z]) => {
      const x1 = x * ca + z * sa
      const z1 = -x * sa + z * ca
      const y2 = y * ct - z1 * st
      const z2 = y * st + z1 * ct
      return { x: cx + x1 * r, y: cy - y2 * r, z: z2 }
    })
    const { p } = s
    // The lines: faint at the back, clearer at the front, at most 18% (design lead, 2026-12-14: 35% lower contrast, beside
    // the hero chart's glass; 28% from 2026-12-10, 46% before).
    ctx.lineWidth = 1
    ctx.strokeStyle = p.label
    for (const [i, j] of s.edges) {
      const m = at[i]
      const n = at[j]
      if (!m || !n) continue
      const depth = ((m.z + n.z) / 2 + 1) / 2
      ctx.globalAlpha = 0.025 + 0.155 * depth ** 1.6
      ctx.beginPath()
      ctx.moveTo(m.x, m.y)
      ctx.lineTo(n.x, n.y)
      ctx.stroke()
    }
    // The vectors, on the near side only, fading in as they come round: the square, and its label to the right. A
    // vector whose label would overlap one already drawn is left out for that frame, square and all, so every square
    // shown has its label.
    const placed: { x0: number; x1: number; y: number }[] = []
    ctx.font = `10px ${p.mono}`
    ctx.letterSpacing = "0.5px"
    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    for (const d of s.dots) {
      const q = at[d.i]
      if (!q || q.z < 0.1 || (upperOnly && q.y > cy - 8)) continue
      const box = { x0: q.x + 8, x1: q.x + 14 + ctx.measureText(d.id).width, y: q.y }
      if (placed.some((b) => Math.abs(b.y - box.y) < 16 && b.x0 < box.x1 && box.x0 < b.x1)) continue
      placed.push(box)
      ctx.globalAlpha = Math.min(1, (q.z - 0.1) / 0.35)
      ctx.fillStyle = p.glow
      ctx.fillRect(Math.round(q.x - SQUARE / 2), Math.round(q.y - SQUARE / 2), SQUARE, SQUARE)
      ctx.fillStyle = s.text
      ctx.fillText(d.id, box.x0, q.y)
    }
    ctx.letterSpacing = "0px"
    ctx.globalAlpha = 1
  },
  animate: true,
})
const scene = makeScene(false)
const upperScene = makeScene(true)

// glass (a trial, design lead, 2026-12-14): the hero chart's glass (web.css, .web-shape-glass.web-glass-clear) once, in
// the sphere's outline, a circle whatever its turn, under the lines, so the globe shares the hexagon's material.
export function VectorGlobe({
  className,
  upperOnly = false,
  glass = false,
}: {
  className?: string
  upperOnly?: boolean
  glass?: boolean
}) {
  return (
    // In glass, the page's pattern passes behind it, as behind the hero chart's glass (data-pattern-through).
    <div
      aria-hidden
      className={cn("relative aspect-square w-full max-w-[440px]", className)}
      data-pattern-through={glass ? "" : undefined}
    >
      {glass && (
        <div
          // The polygon objects' glass, 30% fainter than the hexagon's (web.css, .web-glass-soft); with only the upper
          // half in view (upperOnly), its whole fade runs down that half (design lead, 2026-12-14).
          className={cn(
            "web-shape-glass web-glass-clear web-glass-soft absolute rounded-full border-0",
            upperOnly && "web-glass-upper"
          )}
          style={{ inset: PAD }}
        />
      )}
      <SceneCanvas scene={upperOnly ? upperScene : scene} />
    </div>
  )
}
