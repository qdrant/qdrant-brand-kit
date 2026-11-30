import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
} from "three"

import { neighborGraph, rng, spread, type Point } from "../../../visuals/diagrams/rand"
import type { StageSize, ThreeScene } from "./stage"

// Efficient, one-stage filtering, in three.js (marketing designer, 2026-11-29): the home page's 04 graphic
// (visuals/diagrams/filtered-route.tsx, the design lead's canvas diagram) shown as what Qdrant's filterable HNSW
// index really is, a stack of graph layers (docs: concepts/indexing#filterable-hnsw-index, articles/filterable-hnsw).
// Three layers, sparse at the top and dense at the bottom; every point of a layer is also in the layers below it.
// Points either match the payload filter (filled) or don't (hollow), and payload edges join the matching points so
// they stay connected. The search starts at the top layer's entry point and, on each layer, checks every neighbor
// against the filter as it goes: a point that fails is skipped on the spot (a cross), and the search hops to the
// matching neighbor nearest the query until none is nearer, then drops to the same point one layer down. It ends on
// the bottom layer, on a point that already matches: no pre-filtering pass, no post-filtering. The route is computed
// (and checked against the true nearest match), never drawn by hand.
//
// Performance, as for every three.js scene here (stage.tsx): three.js loads only when the graphic is on the page, the
// WebGL context is given back off screen, the pixel ratio is capped at 1.5, and reduced motion gets the finished
// route, once. On top of that:
// - about 80 points and 300 line segments, in eight draw calls;
// - the animation runs on the GPU: each search is written once into its buffers, with the time each line and point
//   changes, and a frame only moves one uniform;
// - nothing is drawn while nothing moves: between two searches, and while the pointer is still, frame() returns
//   false and the stage skips the render;
// - the labels are a few HTML elements, written only when their text or position changes.
//
// Its simple version (`still`, marketing designer, 2026-11-30): one search, finished, with no timeline: the layers,
// the points that match and those that don't, the route (its hops and drops, without the checks along the way) and
// the result's ring, labeled with the filter alone. It draws once, and again only while it leans toward the pointer.

const SIZE = 2.4 // a layer's side, in world units
const GAP = 1 // between layers
const COUNTS = [56, 16, 5] // points per layer, bottom to top
const SPACING = [0, 0.17, 0.33] // the least distance between an upper layer's points (unit square)
const MATCH = 0.45
const CHECK = 0.34
const MOVE = 0.38
const DROP = 0.5
const HOLD = 3.4
const FADE = 0.8
const YAW = 0.42 // the view: turned 24° and looking down 33°
const PITCH = 0.58
const FILTER = ["FILTER", "CATEGORY = ELECTRONICS"] as const

// What the search does, in order. A hop moves along a layer; a drop goes down to the same point, one layer lower.
type Step = { layer: number; from: number; to: number; candidates: number[]; start: number; drop: boolean }
type Search = { query: Point; steps: Step[]; target: number; evals: number; skipped: number; length: number }

type Graph = {
  nodes: Point[]
  match: boolean[]
  // Which points each layer holds (bottom layer: all of them), and each layer's neighbors, by point.
  members: number[][]
  adjacency: Map<number, number[]>[]
  edges: [number, number, number][] // layer, a, b
  extra: [number, number, number][] // payload edges
  entry: number
}

function makeGraph(): Graph {
  const rand = rng(23)
  const nodes = spread(COUNTS[0]!, 1, 1, rand)
  const match = nodes.map(() => rand() < MATCH)
  // Each upper layer takes a share of the layer below, spread out; the top layer keeps at least two matches.
  const members: number[][] = [nodes.map((_, i) => i)]
  for (let l = 1; l < COUNTS.length; l++) {
    const below = members[l - 1]!
    let picked: number[] = []
    for (let attempt = 0; attempt < 20; attempt++) {
      const pool = [...below].sort(() => rand() - 0.5)
      picked = []
      for (const i of pool) {
        if (picked.length >= COUNTS[l]!) break
        const far = picked.every((j) => Math.hypot(nodes[i]!.x - nodes[j]!.x, nodes[i]!.y - nodes[j]!.y) > SPACING[l]!)
        if (far) picked.push(i)
      }
      if (picked.length === COUNTS[l] && picked.filter((i) => match[i]).length >= 2) break
    }
    members.push(picked)
  }
  const adjacency: Map<number, number[]>[] = []
  const edges: [number, number, number][] = []
  const extra: [number, number, number][] = []
  members.forEach((list, l) => {
    const pts = list.map((i) => nodes[i]!)
    const g = neighborGraph(pts, l === 0 ? 3 : 2)
    const adj = new Map<number, number[]>(list.map((i, k) => [i, g.adjacency[k]!.map((j) => list[j]!)]))
    const have = new Set<string>()
    for (const [a, b] of g.edges) {
      const i = list[a]!
      const j = list[b]!
      edges.push([l, i, j])
      have.add(i < j ? `${i}-${j}` : `${j}-${i}`)
    }
    // The payload edges: a neighbor graph of the layer's matching points alone, added to the layer.
    const matching = list.filter((i) => match[i])
    if (matching.length > 1) {
      const sub = neighborGraph(
        matching.map((i) => nodes[i]!),
        2
      )
      for (const [a, b] of sub.edges) {
        const i = matching[a]!
        const j = matching[b]!
        if (have.has(i < j ? `${i}-${j}` : `${j}-${i}`)) continue
        extra.push([l, i, j])
        adj.get(i)!.push(j)
        adj.get(j)!.push(i)
      }
    }
    adjacency.push(adj)
  })
  // The search starts on a matching point of the top layer.
  if (!members[members.length - 1]!.some((i) => match[i])) match[members[members.length - 1]![0]!] = true
  const top = members[members.length - 1]!.filter((i) => match[i])
  const entry = top.reduce((a, b) => (nodes[b]!.x + nodes[b]!.y < nodes[a]!.x + nodes[a]!.y ? b : a))
  return { nodes, match, members, adjacency, edges, extra, entry }
}

function plan(g: Graph, cycle: number): Search {
  const rand = rng(300 + cycle)
  let best: Search | null = null
  for (let attempt = 0; attempt < 24; attempt++) {
    const query = { x: 0.15 + rand() * 0.7, y: 0.15 + rand() * 0.7 }
    const d = (i: number) => Math.hypot(g.nodes[i]!.x - query.x, g.nodes[i]!.y - query.y)
    const seen = new Set<string>()
    let skipped = 0
    const steps: Step[] = []
    let current = g.entry
    let clock = 0.6
    for (let layer = g.members.length - 1; layer >= 0; layer--) {
      for (;;) {
        const candidates = g.adjacency[layer]!.get(current)!
        let next = current
        for (const n of candidates) {
          const key = `${layer}:${n}`
          if (!seen.has(key)) {
            seen.add(key)
            if (!g.match[n]) skipped += 1
          }
          if (g.match[n] && d(n) < d(next)) next = n
        }
        const stuck = next === current
        steps.push({ layer, from: current, to: next, candidates, start: clock, drop: false })
        clock += stuck ? CHECK : CHECK + MOVE
        if (stuck) break
        current = next
      }
      if (layer > 0) {
        steps.push({ layer, from: current, to: current, candidates: [], start: clock - 0.12, drop: true })
        clock += DROP
      }
    }
    let truth = g.entry
    g.nodes.forEach((_, i) => {
      if (g.match[i] && d(i) < d(truth)) truth = i
    })
    const search = { query, steps, target: current, evals: seen.size, skipped, length: clock }
    // A search that finds the true nearest matching point, with some hops to watch.
    const hops = steps.filter((s) => !s.drop && s.to !== s.from).length
    if (truth === current && hops >= 3) return search
    if (!best || (truth === current && hops > best.steps.length)) best = search
  }
  return best as Search
}

// ---- Shaders ---------------------------------------------------------------------------------------------------------

// The points, drawn as small sprites in CSS pixels: a filled dot (matches) or a ring (no match); bright once visited;
// a ring around a matching point that was checked but not taken, a cross on a point that was skipped; the result's
// ring. Every change has its time in an attribute, so the CPU writes them once per search.
const POINT_VS = /* glsl */ `
  attribute float aMatch; attribute float aOn; attribute float aCheck; attribute float aTarget;
  uniform float u_e; uniform float u_dpr; uniform float u_done;
  varying float vMatch; varying float vOn; varying float vCheck; varying float vTarget;
  void main() {
    vMatch = aMatch;
    vOn = aOn < 0. ? 0. : smoothstep(aOn, aOn + .2, u_e);
    vCheck = aCheck < 0. ? 0. : step(aCheck, u_e);
    vTarget = aTarget * u_done;
    gl_PointSize = 20. * u_dpr;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const POINT_FS = /* glsl */ `
  uniform vec3 u_label; uniform vec3 u_bright; uniform vec3 u_dim; uniform vec3 u_glow; uniform vec3 u_star;
  uniform float u_fade;
  varying float vMatch; varying float vOn; varying float vCheck; varying float vTarget;
  vec4 over(vec4 under, vec3 c, float a) { return vec4(mix(under.rgb, c, a), under.a + a * (1. - under.a)); }
  float ring(float r, float at) { return 1. - smoothstep(.45, 1.05, abs(r - at)); }
  void main() {
    vec2 q = (gl_PointCoord - .5) * 20.;
    float r = length(q);
    vec4 o = vec4(0.);
    float on = vOn * max(.35, u_fade);
    if (vMatch > .5) {
      float rad = mix(2.2, 3.2, on);
      o = over(o, mix(u_label, u_bright, on), 1. - smoothstep(rad - .6, rad + .6, r));
      o = over(o, u_glow, ring(r, 5.) * .5 * vCheck * (1. - vOn) * u_fade);
    } else {
      o = over(o, u_dim, ring(r, 2.4) * .9);
      vec2 a = abs(q);
      float skip = (1. - smoothstep(.35, .95, abs(a.x - a.y))) * step(max(a.x, a.y), 3.6);
      o = over(o, u_label, skip * .8 * vCheck * u_fade);
    }
    o = over(o, u_star, ring(r, 7.) * vTarget);
    if (o.a < .01) discard;
    gl_FragColor = vec4(o.rgb, o.a);
  }`

// The search's lines: each one grows from its start time. Checked edges are dashed, bright while they're checked and
// faint after (glow when the neighbor matches, dim when it's skipped); hops and drops are solid glow.
const ROUTE_VS = /* glsl */ `
  attribute vec3 aFrom; attribute vec3 aTo; attribute float aEnd; attribute float aStart; attribute float aDur;
  attribute float aKind;
  uniform float u_e; uniform float u_fade;
  varying float vA; varying float vKind; varying float vD;
  void main() {
    float k = clamp((u_e - aStart) / aDur, 0., 1.);
    float reach = aKind < 1.5 ? smoothstep(0., 1., min(1., k * 1.4)) : smoothstep(0., 1., k);
    vec3 p = mix(aFrom, aTo, aEnd * reach);
    vD = aEnd * reach * length(aTo - aFrom);
    float live = step(k, .999);
    vKind = aKind;
    vA = aKind < .5 ? mix(.22, .75, live) : aKind < 1.5 ? mix(.18, .6, live) : 1.;
    vA *= step(.0001, k) * u_fade;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`
const ROUTE_FS = /* glsl */ `
  uniform vec3 u_glow; uniform vec3 u_dim;
  varying float vA; varying float vKind; varying float vD;
  void main() {
    if (vA < .005) discard;
    if (vKind < 1.5 && fract(vD / .05) > .42) discard; // dashed: about 2px on, 3px off
    gl_FragColor = vec4(vKind > .5 && vKind < 1.5 ? u_dim : u_glow, vA);
  }`

// ---- The scene -------------------------------------------------------------------------------------------------------

function filtering(simple: boolean): ThreeScene {
  return {
    animate: !simple,
    build({ size, palette, color, renderer }) {
      const g = makeGraph()
      const layers = g.members.length
      const half = SIZE / 2
      const y = (l: number) => (l - (layers - 1) / 2) * GAP
      const at = (l: number, i: number) => new Vector3((g.nodes[i]!.x - 0.5) * SIZE, y(l), (g.nodes[i]!.y - 0.5) * SIZE)
      const c = (key: Parameters<typeof color>[0]) => color(key)

      const root = new Scene()
      const world = new Group()
      root.add(world)

      // The layers: a hairline square each, over a faint fill; all three in one mesh and one set of lines.
      const corner = (l: number, k: number) => [k === 0 || k === 3 ? -half : half, y(l), k < 2 ? -half : half] as const
      const fillPos: number[] = []
      const outline: Vector3[] = []
      for (let l = 0; l < layers; l++) {
        const [a, b, cc, d] = [0, 1, 2, 3].map((k) => corner(l, k))
        fillPos.push(...a!, ...b!, ...cc!, ...a!, ...cc!, ...d!)
        for (let k = 0; k < 4; k++) outline.push(new Vector3(...corner(l, k)), new Vector3(...corner(l, (k + 1) % 4)))
      }
      const fillGeo = new BufferGeometry()
      fillGeo.setAttribute("position", new BufferAttribute(new Float32Array(fillPos), 3))
      const fills = new Mesh(
        fillGeo,
        new MeshBasicMaterial({
          color: c("grid"),
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
          side: DoubleSide,
        })
      )
      fills.renderOrder = 0
      const outlines = new LineSegments(
        new BufferGeometry().setFromPoints(outline),
        new LineBasicMaterial({ color: c("line"), transparent: true, opacity: 0.8 })
      )
      outlines.renderOrder = 1
      world.add(fills, outlines)

      // The graph's own edges, the payload edges, and the dashed links from each point to itself one layer down.
      const segments = (list: [number, number, number][]) =>
        new BufferGeometry().setFromPoints(list.flatMap(([l, a, b]) => [at(l, a), at(l, b)]))
      const graphLines = new LineSegments(
        segments(g.edges),
        new LineBasicMaterial({ color: c("line"), transparent: true, opacity: 0.55 })
      )
      const payloadLines = new LineSegments(
        segments(g.extra),
        new LineBasicMaterial({ color: c("glow"), transparent: true, opacity: 0.32 })
      )
      const links = new LineSegments(
        new BufferGeometry().setFromPoints(
          g.members.slice(1).flatMap((list, k) => list.flatMap((i) => [at(k + 1, i), at(k, i)]))
        ),
        new LineDashedMaterial({ color: c("line"), transparent: true, opacity: 0.5, dashSize: 0.03, gapSize: 0.04 })
      )
      links.computeLineDistances()
      for (const line of [graphLines, payloadLines, links]) line.renderOrder = 2
      world.add(graphLines, payloadLines, links)

      // The points: one vertex for each point on each layer.
      const slots: [number, number][] = g.members.flatMap((list, l) => list.map((i) => [l, i] as [number, number]))
      const slotOf = new Map(slots.map(([l, i], k) => [`${l}:${i}`, k]))
      const count = slots.length
      const pointGeo = new BufferGeometry()
      pointGeo.setAttribute(
        "position",
        new BufferAttribute(new Float32Array(slots.flatMap(([l, i]) => at(l, i).toArray())), 3)
      )
      pointGeo.setAttribute(
        "aMatch",
        new BufferAttribute(new Float32Array(slots.map(([, i]) => (g.match[i] ? 1 : 0))), 1)
      )
      const aOn = new BufferAttribute(new Float32Array(count), 1)
      const aCheck = new BufferAttribute(new Float32Array(count), 1)
      const aTarget = new BufferAttribute(new Float32Array(count), 1)
      pointGeo.setAttribute("aOn", aOn)
      pointGeo.setAttribute("aCheck", aCheck)
      pointGeo.setAttribute("aTarget", aTarget)
      const shared = { u_e: { value: 0 }, u_fade: { value: 1 } }
      const pointMat = new ShaderMaterial({
        uniforms: {
          ...shared,
          u_dpr: { value: size.dpr },
          u_done: { value: 0 },
          u_label: { value: c("label") },
          u_bright: { value: c("bright") },
          u_dim: { value: c("dim") },
          u_glow: { value: c("glow") },
          u_star: { value: c("star") },
        },
        vertexShader: POINT_VS,
        fragmentShader: POINT_FS,
        transparent: true,
        depthTest: false,
      })
      const points = new Points(pointGeo, pointMat)
      points.renderOrder = 4
      points.frustumCulled = false
      world.add(points)

      // The search's lines, written once per search.
      const routeMat = new ShaderMaterial({
        uniforms: { ...shared, u_glow: { value: c("glow") }, u_dim: { value: c("dim") } },
        vertexShader: ROUTE_VS,
        fragmentShader: ROUTE_FS,
        transparent: true,
        depthTest: false,
      })
      const route = new LineSegments(new BufferGeometry(), routeMat)
      route.renderOrder = 3
      route.frustumCulled = false
      world.add(route)

      // The query: a crosshair on each layer, at the same place (the same vector), brightest on the bottom layer.
      const queryMat = new LineBasicMaterial({ color: c("accent"), transparent: true, opacity: 1 })
      const query = new LineSegments(new BufferGeometry(), queryMat)
      query.renderOrder = 5
      world.add(query)

      // ---- The labels: a few HTML elements over the canvas -----------------------------------------------------------
      const host = renderer.domElement.parentElement
      const overlay = document.createElement("div")
      overlay.style.cssText = `position:absolute;inset:0;pointer-events:none;font:500 10px/1 ${palette.mono};letter-spacing:.04em;text-transform:uppercase;color:${palette.label}`
      host?.appendChild(overlay)
      const tag = (css = "") => {
        const el = document.createElement("div")
        el.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;will-change:transform;${css}`
        overlay.appendChild(el)
        return el
      }
      const chip = `padding:5px 7px;border-radius:4px;border:1px solid ${palette.line};background:color-mix(in oklab, ${palette.surface} 90%, transparent)`
      const filter = tag(`left:20px;top:20px;${chip}`)
      filter.innerHTML = `${FILTER[0]}&nbsp;&nbsp;<span style="color:${palette.star}">${FILTER[1]}</span>`
      const legend = tag(`left:20px;top:50px;display:flex;gap:14px;align-items:center`)
      const dot = (css: string) =>
        `<i style="display:inline-block;width:5px;height:5px;border-radius:50%;margin-right:6px;${css}"></i>`
      legend.innerHTML = [
        `<span>${dot(`background:${palette.label}`)}MATCHES</span>`,
        `<span>${dot(`box-shadow:inset 0 0 0 1px ${palette.dim};width:6px;height:6px`)}NO MATCH</span>`,
        `<span><i style="display:inline-block;width:14px;height:1px;vertical-align:middle;margin-right:6px;background:${palette.glow}"></i>PAYLOAD EDGE</span>`,
      ].join("")
      const layerTags = Array.from({ length: layers }, (_, l) => {
        const el = tag()
        el.textContent = `LAYER ${l}`
        return el
      })
      const entryTag = tag()
      entryTag.textContent = "ENTRY"
      const result = tag(`${chip};display:flex;flex-direction:column;gap:5px;transition:opacity 250ms ease`)
      // The simple version keeps the filter alone.
      if (simple) for (const el of [legend, ...layerTags, entryTag, result]) el.style.display = "none"
      const names = (() => {
        const rand = rng(91)
        const seen = new Set<number>()
        while (seen.size < g.nodes.length) seen.add(1000 + Math.floor(rand() * 9000))
        return [...seen].map((n) => `#${n}`)
      })()

      // Widths read once per text, not every frame: a read between two writes would make the browser lay out again.
      const widths = new Map<HTMLElement, number>()
      const width = (el: HTMLElement) => {
        let w = widths.get(el)
        if (w === undefined || w === 0) widths.set(el, (w = el.offsetWidth))
        return w
      }

      // ---- One search -------------------------------------------------------------------------------------------------
      let cycle = 0
      let since = -1
      let search = plan(g, 0)
      const write = () => {
        aOn.array.fill(-1)
        aCheck.array.fill(-1)
        aTarget.array.fill(0)
        aOn.array[slotOf.get(`${layers - 1}:${g.entry}`)!] = 0
        const lines: { from: Vector3; to: Vector3; start: number; dur: number; kind: number }[] = []
        for (const s of search.steps) {
          if (s.drop) {
            lines.push({ from: at(s.layer, s.from), to: at(s.layer - 1, s.from), start: s.start, dur: DROP, kind: 3 })
            aOn.array[slotOf.get(`${s.layer - 1}:${s.from}`)!] = s.start + DROP
            continue
          }
          for (const n of simple ? [] : s.candidates) {
            lines.push({
              from: at(s.layer, s.from),
              to: at(s.layer, n),
              start: s.start,
              dur: CHECK,
              kind: g.match[n] ? 0 : 1,
            })
            const k = slotOf.get(`${s.layer}:${n}`)!
            if (aCheck.array[k]! < 0) aCheck.array[k] = s.start + CHECK * 0.6
          }
          if (s.to !== s.from) {
            lines.push({ from: at(s.layer, s.from), to: at(s.layer, s.to), start: s.start + CHECK, dur: MOVE, kind: 2 })
            aOn.array[slotOf.get(`${s.layer}:${s.to}`)!] = s.start + CHECK + MOVE
          }
        }
        aTarget.array[slotOf.get(`0:${search.target}`)!] = 1
        aOn.needsUpdate = aCheck.needsUpdate = aTarget.needsUpdate = true

        const n = lines.length * 2
        const from = new Float32Array(n * 3)
        const to = new Float32Array(n * 3)
        const end = new Float32Array(n)
        const start = new Float32Array(n)
        const dur = new Float32Array(n)
        const kind = new Float32Array(n)
        lines.forEach((r, i) => {
          for (const v of [0, 1]) {
            const k = i * 2 + v
            r.from.toArray(from, k * 3)
            r.to.toArray(to, k * 3)
            end[k] = v
            start[k] = r.start
            dur[k] = r.dur
            kind[k] = r.kind
          }
        })
        const geo = new BufferGeometry()
        geo.setAttribute("position", new BufferAttribute(from, 3))
        geo.setAttribute("aFrom", new BufferAttribute(from, 3))
        geo.setAttribute("aTo", new BufferAttribute(to, 3))
        geo.setAttribute("aEnd", new BufferAttribute(end, 1))
        geo.setAttribute("aStart", new BufferAttribute(start, 1))
        geo.setAttribute("aDur", new BufferAttribute(dur, 1))
        geo.setAttribute("aKind", new BufferAttribute(kind, 1))
        route.geometry.dispose()
        route.geometry = geo

        const q = search.query
        const arms: Vector3[] = []
        for (let l = 0; l < layers; l++) {
          const cx = (q.x - 0.5) * SIZE
          const cz = (q.y - 0.5) * SIZE
          const r = 0.06
          arms.push(new Vector3(cx - r, y(l), cz), new Vector3(cx + r, y(l), cz))
          arms.push(new Vector3(cx, y(l), cz - r), new Vector3(cx, y(l), cz + r))
        }
        query.geometry.dispose()
        query.geometry = new BufferGeometry().setFromPoints(arms)

        const t = names[search.target]!
        const dist = Math.hypot(g.nodes[search.target]!.x - q.x, g.nodes[search.target]!.y - q.y)
        result.innerHTML =
          `<span><span style="color:${palette.star}">${t}</span>&nbsp;&nbsp;${dist.toFixed(3)}&nbsp;&nbsp;<span style="color:${palette.star}">MATCHES</span></span>` +
          `<span>${search.evals} CHECKED&nbsp;&nbsp;${search.skipped} SKIPPED</span>`
        widths.delete(result)
      }
      write()

      // ---- The view ---------------------------------------------------------------------------------------------------
      const camera = new OrthographicCamera(-1, 1, 1, -1, -20, 20)
      camera.position
        .set(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH))
        .multiplyScalar(10)
      camera.lookAt(0, 0, 0)
      camera.updateMatrixWorld()
      // Fits the layers between the labels at the top and the card's own text at the bottom (CSS px).
      const fit = (s: StageSize) => {
        const top = simple ? 52 : 74
        const bottom = Math.min(64, s.height * 0.16)
        // Room on the left for the LAYER labels, which sit left of each layer's nearest corner.
        const left = simple ? 20 : 72
        const right = 20
        const corners = [-half, half].flatMap((x) =>
          [-half, half].flatMap((z) => Array.from({ length: layers }, (_, l) => new Vector3(x, y(l), z)))
        )
        let minX = Infinity
        let maxX = -Infinity
        let minY = Infinity
        let maxY = -Infinity
        for (const v of corners) {
          v.applyMatrix4(camera.matrixWorldInverse)
          minX = Math.min(minX, v.x)
          maxX = Math.max(maxX, v.x)
          minY = Math.min(minY, v.y)
          maxY = Math.max(maxY, v.y)
        }
        // 4% slack for the pointer's lean.
        const availW = Math.max(40, s.width - left - right)
        const availH = Math.max(40, s.height - top - bottom)
        const unit = Math.max(((maxX - minX) * 1.04) / availW, ((maxY - minY) * 1.04) / availH)
        const cx = (minX + maxX) / 2
        const cy = (minY + maxY) / 2
        camera.left = cx - unit * (left + availW / 2)
        camera.right = camera.left + unit * s.width
        camera.top = cy + unit * (top + availH / 2)
        camera.bottom = camera.top - unit * s.height
        camera.updateProjectionMatrix()
      }
      fit(size)

      // Labels follow their points on screen; written only when they move.
      const v = new Vector3()
      const screen = (p: Vector3, s: StageSize) => {
        v.copy(p).applyMatrix4(world.matrixWorld).project(camera)
        return [Math.round((v.x * 0.5 + 0.5) * s.width), Math.round((0.5 - v.y * 0.5) * s.height)] as const
      }
      const last = new Map<HTMLElement, string>()
      const corners = Array.from({ length: layers }, (_, l) => new Vector3(-half, y(l), half))
      const entryAt = at(layers - 1, g.entry)
      const place = (el: HTMLElement, x: number, y: number, opacity = 1) => {
        const key = `${x},${y},${opacity.toFixed(2)}`
        if (last.get(el) === key) return
        last.set(el, key)
        el.style.transform = `translate(${x}px, ${y}px)`
        el.style.opacity = opacity.toFixed(2)
      }

      let dirty = true
      let lean = { x: 0, y: 0 }
      return {
        scene: root,
        camera,
        resize(s) {
          pointMat.uniforms.u_dpr!.value = s.dpr
          fit(s)
          dirty = true
        },
        frame({ t, still, pointer, size: s }) {
          if (since < 0) since = t
          let elapsed = t - since
          if (!simple && elapsed > search.length + HOLD + FADE) {
            cycle += 1
            since = t
            search = plan(g, cycle)
            write()
            elapsed = 0
          }
          if (still || simple) elapsed = search.length + 1
          const fade = 1 - Math.min(1, Math.max(0, (elapsed - search.length - HOLD) / FADE))
          const done = Math.min(1, Math.max(0, (elapsed - search.length) / 0.3)) * fade

          // Moving: the search is under way or fading out, or the pointer leans the layers.
          const running =
            !simple &&
            (elapsed <= search.length + 0.35 ||
              (elapsed >= search.length + HOLD && elapsed <= search.length + HOLD + FADE + 0.05))
          const leaning = Math.abs(pointer.x * 0.1 - lean.x) > 1e-4 || Math.abs(pointer.y * 0.05 - lean.y) > 1e-4
          if (!running && !leaning && !dirty) return false
          dirty = false

          lean = { x: pointer.x * 0.1, y: pointer.y * 0.05 }
          world.rotation.set(-lean.y, lean.x, 0)
          world.updateMatrixWorld()
          shared.u_e.value = elapsed
          shared.u_fade.value = fade
          pointMat.uniforms.u_done!.value = done
          queryMat.opacity = Math.max(0.35, fade)

          // The simple version's labels don't move.
          if (simple) return true
          // Beside the result, level with it, and above the card's own text at the bottom.
          const [rx, ry] = screen(at(0, search.target), s)
          const w = width(result)
          const h = 42
          const left = rx + 14 + w < s.width - 8 ? rx + 14 : rx - 14 - w
          const box = {
            x: Math.max(8, Math.min(left, s.width - w - 8)),
            y: Math.round(Math.max(70, Math.min(ry - h / 2, s.height - Math.min(64, s.height * 0.16) - h))),
          }
          place(result, box.x, box.y, done)
          // A layer's label steps aside while the result covers it.
          layerTags.forEach((el, l) => {
            const [x, yy] = screen(corners[l]!, s)
            const lx = x - 6 - width(el)
            const ly = yy - 5
            const under = lx < box.x + w && lx + width(el) > box.x && ly < box.y + h && ly + 10 > box.y
            place(el, lx, ly, under ? 1 - done : 1)
          })
          const [ex, ey] = screen(entryAt, s)
          place(entryTag, ex + 8, ey - 16)
          return true
        },
        dispose() {
          overlay.remove()
        },
      }
    },
  }
}

export default filtering(false)
export const still = filtering(true)
