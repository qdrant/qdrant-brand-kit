// The polygon kit (design lead, 2026-12-11, the studio's Visuals, Polygon): space objects drawn as one wire mesh of
// triangles, in the vector globe's look (Home A's CTA, visuals/vector-globe.tsx). Every object is built from the same
// few parts, and every part is cut so its edges are one length, EDGE, so the polygons are the same size across the
// whole collection; the objects are drawn at one scale too (./index.tsx), never fitted to their frame.
//
// The parts, all in units of EDGE:
// - sphere(r): a geodesic sphere, the globe's mesh;
// - lathe(profile): a surface of revolution (a body, a cone, a dish, a ring), its rings staggered half a step so its
//   faces are triangles;
// - box(w, h, d) and panel(w, d): faces cut into a grid of squares and their diagonals;
// - rod(a, b) and path(points): a line with a point every EDGE, for booms, struts and antennas.
// place() moves, turns and scales a part; merge() joins parts into one mesh, keeping a point shared by two parts once.

export type V = [number, number, number]
// A part's points, its edges (the lines) and its faces (the triangles the Color style fills as glass).
export type Part = { pts: V[]; edges: [number, number][]; faces: [number, number, number][] }

export const EDGE = 1.25

const steps = (length: number) => Math.max(1, Math.round(length / EDGE))
const len = (v: V) => Math.hypot(v[0], v[1], v[2])
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k]
const lerp = (a: V, b: V, t: number): V => add(a, mul(sub(b, a), t))

// Collects points (each kept once) and edges (each kept once, never from a point to itself).
class Builder {
  pts: V[] = []
  edges: [number, number][] = []
  faces: [number, number, number][] = []
  private index = new Map<string, number>()
  private seen = new Set<string>()

  point(v: V) {
    const key = v.map((c) => (Math.abs(c) < 5e-4 ? 0 : c).toFixed(3)).join(",")
    let i = this.index.get(key)
    if (i === undefined) {
      i = this.pts.length
      this.pts.push(v)
      this.index.set(key, i)
    }
    return i
  }

  edge(a: number, b: number) {
    if (a === b) return
    const key = a < b ? `${a},${b}` : `${b},${a}`
    if (this.seen.has(key)) return
    this.seen.add(key)
    this.edges.push([a, b])
  }

  line(a: V, b: V) {
    this.edge(this.point(a), this.point(b))
  }

  // A triangle, with its three edges unless `lines` is false (merge() copies the edges on their own).
  face(a: number, b: number, c: number, lines = true) {
    if (a === b || b === c || a === c) return
    this.faces.push([a, b, c])
    if (!lines) return
    this.edge(a, b)
    this.edge(b, c)
    this.edge(a, c)
  }

  part(): Part {
    return { pts: this.pts, edges: this.edges, faces: this.faces }
  }
}

// ---- Parts ----------------------------------------------------------------------------------------------------------

const T = (1 + Math.sqrt(5)) / 2
const ICO: V[] = [
  [-1, T, 0], [1, T, 0], [-1, -T, 0], [1, -T, 0],
  [0, -1, T], [0, 1, T], [0, -1, -T], [0, 1, -T],
  [T, 0, -1], [T, 0, 1], [-T, 0, -1], [-T, 0, 1],
]
const FACES: [number, number, number][] = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
]

// A geodesic sphere of radius r: the icosahedron's faces cut into a triangular grid, pushed out onto the sphere. Its
// edge is about 1.05 r / split, so split is chosen to make it EDGE. `shape` can move each point after (a dent, a squash).
export function sphere(r: number, shape?: (p: V) => V): Part {
  const b = new Builder()
  const n = steps(1.05 * r)
  const on = (v: V): V => {
    const p = mul(v, r / len(v))
    return shape ? shape(p) : p
  }
  for (const [ia, ib, ic] of FACES) {
    const A = ICO[ia]!
    const B = ICO[ib]!
    const C = ICO[ic]!
    const at = (i: number, j: number) => b.point(on(add(A, add(mul(sub(B, A), i / n), mul(sub(C, A), j / n)))))
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n - i; j++) {
        if (i + j < n) b.face(at(i, j), at(i + 1, j), at(i, j + 1))
        // The grid's other triangles, pointing the other way.
        if (i + j < n - 1) b.face(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1))
      }
    }
  }
  return b.part()
}

// A surface of revolution about the vertical (y) axis, from a profile of [radius, height] points. The profile is cut
// into steps of EDGE and the circle into as many segments as fit EDGE around its widest ring (or `segments`, for a
// faceted body: 6 for a hexagonal one). A ring at radius 0 is one point: a tip or a pole.
export function lathe(profile: [number, number][], segments?: number): Part {
  const rings: [number, number][] = []
  profile.forEach((p, i) => {
    const next = profile[i + 1]
    if (!next) return void rings.push(p)
    const n = steps(Math.hypot(next[0] - p[0], next[1] - p[1]))
    for (let k = 0; k < n; k++) rings.push([p[0] + ((next[0] - p[0]) * k) / n, p[1] + ((next[1] - p[1]) * k) / n])
  })
  const widest = Math.max(...rings.map(([r]) => r))
  const N = segments ?? Math.max(6, Math.round((2 * Math.PI * widest) / EDGE))
  const b = new Builder()
  const off = (i: number) => (segments ? 0 : (i % 2) * 0.5)
  const at = (i: number, j: number) => {
    const [r, y] = rings[i]!
    const a = (((j % N) + N) % N + off(i)) / N * Math.PI * 2
    return b.point([r * Math.cos(a), y, r * Math.sin(a)])
  }
  for (let i = 0; i < rings.length; i++) {
    for (let j = 0; j < N; j++) {
      b.edge(at(i, j), at(i, j + 1))
      if (i + 1 >= rings.length) continue
      // Each band between two rings is triangles: with the rings staggered, every point meets the nearer two of the
      // next ring; with them aligned (a faceted body), each square is cut on its diagonal.
      if (off(i + 1) > off(i)) {
        b.face(at(i, j), at(i, j + 1), at(i + 1, j))
        b.face(at(i, j), at(i + 1, j), at(i + 1, j - 1))
      } else if (off(i + 1) < off(i)) {
        b.face(at(i, j), at(i + 1, j + 1), at(i + 1, j))
        b.face(at(i, j), at(i, j + 1), at(i + 1, j + 1))
      } else {
        b.face(at(i, j), at(i, j + 1), at(i + 1, j + 1))
        b.face(at(i, j), at(i + 1, j + 1), at(i + 1, j))
      }
    }
  }
  return b.part()
}

// A face from corner o along u and v, cut into squares of about EDGE and their diagonals.
export function grid(o: V, u: V, v: V): Part {
  const b = new Builder()
  const nu = steps(len(u))
  const nv = steps(len(v))
  const at = (i: number, j: number) => b.point(add(o, add(mul(u, i / nu), mul(v, j / nv))))
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      if (i < nu) b.edge(at(i, j), at(i + 1, j))
      if (j < nv) b.edge(at(i, j), at(i, j + 1))
      if (i < nu && j < nv) {
        b.face(at(i, j), at(i + 1, j), at(i + 1, j + 1))
        b.face(at(i, j), at(i + 1, j + 1), at(i, j + 1))
      }
    }
  }
  return b.part()
}

// A flat panel (a solar array, a shield), w along x and d along z, centered.
export const panel = (w: number, d: number) => grid([-w / 2, 0, -d / 2], [w, 0, 0], [0, 0, d])

// A box, centered.
export function box(w: number, h: number, d: number): Part {
  const [x, y, z] = [w / 2, h / 2, d / 2]
  return merge(
    grid([-x, -y, z], [w, 0, 0], [0, h, 0]),
    grid([-x, -y, -z], [w, 0, 0], [0, h, 0]),
    grid([-x, -y, -z], [0, 0, d], [0, h, 0]),
    grid([x, -y, -z], [0, 0, d], [0, h, 0]),
    grid([-x, y, -z], [w, 0, 0], [0, 0, d]),
    grid([-x, -y, -z], [w, 0, 0], [0, 0, d])
  )
}

// A line from a to b, with a point every EDGE.
export const rod = (a: V, b: V) => path([a, b])

// A line through points, with a point every EDGE.
export function path(points: V[]): Part {
  const b = new Builder()
  points.forEach((p, i) => {
    const next = points[i + 1]
    if (!next) return
    const n = steps(len(sub(next, p)))
    for (let k = 0; k < n; k++) b.line(lerp(p, next, k / n), lerp(p, next, (k + 1) / n))
  })
  return b.part()
}

// ---- Placing and joining ----------------------------------------------------------------------------------------------

// Scales, turns (about x, then y, then z, in radians) and moves a part.
export function place(part: Part, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1 }: { at?: V; rot?: V; scale?: V | number }) {
  const s: V = typeof scale === "number" ? [scale, scale, scale] : scale
  const [cx, sx, cy, sy, cz, sz] = [
    Math.cos(rot[0]), Math.sin(rot[0]), Math.cos(rot[1]), Math.sin(rot[1]), Math.cos(rot[2]), Math.sin(rot[2]),
  ]
  const pts = part.pts.map(([x0, y0, z0]): V => {
    let [x, y, z] = [x0 * s[0], y0 * s[1], z0 * s[2]]
    ;[y, z] = [y * cx - z * sx, y * sx + z * cx]
    ;[x, z] = [x * cy + z * sy, -x * sy + z * cy]
    ;[x, y] = [x * cz - y * sz, x * sz + y * cz]
    return [x + at[0], y + at[1], z + at[2]]
  })
  return { pts, edges: part.edges, faces: part.faces }
}

// Joins parts into one mesh; a point two parts share is kept once.
export function merge(...parts: Part[]): Part {
  const b = new Builder()
  for (const part of parts) {
    const map = part.pts.map((p) => b.point(p))
    for (const [i, j] of part.edges) b.edge(map[i]!, map[j]!)
    for (const [i, j, k] of part.faces) b.face(map[i]!, map[j]!, map[k]!, false)
  }
  return b.part()
}
