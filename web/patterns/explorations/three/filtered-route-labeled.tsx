import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
} from "three"

import { neighborGraph, rng, spread, type Point } from "@qdrant/diagrams/rand"
import { cssColor, type StageSize, type ThreeScene } from "./stage"

// (Meina, Dec 11, proposal for the design lead): the small world, close up. A new scene built from the marketing
// designer's filterable HNSW scene (./filtered-route.tsx, 2026-11-29, untouched): the same seeded layers, neighbor
// graphs and computed filtered route, framed tight on the dense base layer, the one grid, with the sparser upper
// graph floating above it as a lighter view (Meina: "a zoomed in view of the small world", "just 1 grid at the bottom
// w the upper graph view"). It loops through three labeled phases:
// It opens on the built graph (Meina, Dec 11: no insert phase): built by base HNSW insertion, each point given a top
// layer, on every layer below it, and linked to its nearest points already on each layer it joins (no pruning of old
// links, for a 40-point picture). Each city stands at its height: a thin z-axis line joins its copies. Two phases:
// 1. Link by payload value: every point is a city whose payload is its country (Germany, UK, France); the extra
//    links between points that share a value draw in, country by country (docs: concepts/indexing#filterable-hnsw-index).
// 2. Query: country = Germany, then UK, then France on the next loops: the other countries fade, and the search starts
//    on the top layer at a point of that country, steps only on its cities, drops layer by layer and lands on its
//    nearest city to the query. The route is computed, and checked against the true nearest match (checkRoutes).
// Reduced motion: the finished Germany query, still. Timings and the GPU-side animation follow filtered-route.tsx:
// every time is written once into the buffers and a frame moves only a uniform.

const SIZE = 2.4 // the base layer's side, in world units
const GAP = 0.62 // between layers
const COUNTS = [40, 11, 4] // points per layer, bottom to top
const SPACING = [0, 0.2, 0.36] // the least distance between an upper layer's points (unit square)
const LINKS = [3, 2, 2] // links per inserted point, per layer
const YAW = 0.42
const PITCH = 0.72 // looking down about 41°: steeper than filtered-route.tsx, so the base grid fills the box

// The payload is the country; each point is a city of it, named once (more names than a country gets points).
const COUNTRIES = [
  {
    name: "Germany",
    css: "--web-indigo",
    cities: ["Berlin", "Munich", "Hamburg", "Cologne", "Frankfurt", "Stuttgart", "Leipzig", "Dresden", "Hanover", "Nuremberg", "Bremen", "Essen", "Bonn", "Mainz", "Kiel", "Rostock", "Freiburg", "Augsburg", "Münster", "Potsdam", "Erfurt", "Lübeck"],
  },
  {
    name: "UK",
    css: "--web-tone-teal-fg",
    cities: ["London", "Manchester", "Leeds", "Bristol", "Liverpool", "Birmingham", "Glasgow", "Edinburgh", "Cardiff", "Belfast", "Sheffield", "Newcastle", "Nottingham", "Leicester", "Brighton", "Oxford", "Cambridge", "York", "Bath", "Aberdeen", "Norwich", "Exeter"],
  },
  {
    name: "France",
    css: "--web-tone-purple-fg",
    cities: ["Paris", "Lyon", "Marseille", "Nice", "Toulouse", "Bordeaux", "Lille", "Nantes", "Strasbourg", "Montpellier", "Rennes", "Reims", "Grenoble", "Dijon", "Angers", "Nîmes", "Toulon", "Brest", "Tours", "Metz", "Rouen", "Caen"],
  },
] as const

// The timeline of one loop, in seconds.
const INSERT_END = 0.5 // the built graph, before its payload links draw in
const LINK_EACH = 1.5 // per country
const LINK_END = INSERT_END + COUNTRIES.length * LINK_EACH + 0.3
const ROUTE_AT = LINK_END + 0.8 // the other cities have faded
const MOVE = 0.5
const DROP = 0.6
const HOLD = 4
const FADE = 0.8
const PHASES = ["Link by payload value", "Query: country ="] as const

type Edge = { layer: number; a: number; b: number; start: number }
type Graph = {
  nodes: Point[]
  city: number[] // each point's country (the payload)
  top: number[] // each point's top layer
  members: number[][]
  born: number[] // when each point is inserted
  adjacency: Map<number, number[]>[]
  edges: Edge[]
  extra: (Edge & { city: number })[]
}

const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y)

export function makeGraph(): Graph {
  const rand = rng(23)
  const nodes = spread(COUNTS[0]!, 1, 1, rand)
  const city = nodes.map(() => Math.floor(rand() * COUNTRIES.length))
  // Each upper layer takes a spread-out share of the layer below; the top layer holds every city.
  const members: number[][] = [nodes.map((_, i) => i)]
  for (let l = 1; l < COUNTS.length; l++) {
    const below = members[l - 1]!
    let picked: number[] = []
    for (let attempt = 0; attempt < 40; attempt++) {
      const pool = [...below].sort(() => rand() - 0.5)
      picked = []
      for (const i of pool) {
        if (picked.length >= COUNTS[l]!) break
        if (picked.every((j) => dist(nodes[i]!, nodes[j]!) > SPACING[l]!)) picked.push(i)
      }
      if (picked.length === COUNTS[l] && new Set(picked.map((i) => city[i])).size === COUNTRIES.length) break
    }
    members.push(picked)
  }
  const top = nodes.map((_, i) => members.reduce((t, list, l) => (list.includes(i) ? l : t), 0))

  // Insertion: a top-layer point first (the graph's entry), the rest in a seeded order.
  const order = nodes.map((_, i) => i).sort(() => rand() - 0.5)
  const first = order.findIndex((i) => top[i] === members.length - 1)
  order.unshift(...order.splice(first, 1))
  const born: number[] = []
  const placed: number[][] = members.map(() => [])
  const adjacency = members.map((list) => new Map<number, number[]>(list.map((i) => [i, []])))
  const edges: Edge[] = []
  order.forEach((i) => {
    born[i] = -1 // built before the loop starts: the graph opens whole
    for (let l = 0; l <= top[i]!; l++) {
      const near = [...placed[l]!].sort((a, b) => dist(nodes[a]!, nodes[i]!) - dist(nodes[b]!, nodes[i]!))
      for (const j of near.slice(0, LINKS[l]!)) {
        edges.push({ layer: l, a: i, b: j, start: born[i]! + (top[i]! - l) * 0.05 })
        adjacency[l]!.get(i)!.push(j)
        adjacency[l]!.get(j)!.push(i)
      }
      placed[l]!.push(i)
    }
  })

  // The payload links: on each layer, a neighbor graph of each city's points, drawn in city by city.
  const extra: Graph["extra"] = []
  COUNTRIES.forEach((_, c) => {
    const mine: Graph["extra"] = []
    members.forEach((list, l) => {
      const same = list.filter((i) => city[i] === c)
      if (same.length < 2) return
      const adj = adjacency[l]!
      for (const [a, b] of neighborGraph(
        same.map((i) => nodes[i]!),
        2
      ).edges) {
        const i = same[a]!
        const j = same[b]!
        if (adj.get(i)!.includes(j)) continue
        mine.push({ layer: l, a: i, b: j, start: 0, city: c })
        adj.get(i)!.push(j)
        adj.get(j)!.push(i)
      }
    })
    mine.forEach((e, k) => (e.start = INSERT_END + c * LINK_EACH + (k / mine.length) * 0.9))
    extra.push(...mine)
  })
  return { nodes, city, top, members, born, adjacency, edges, extra }
}

// One filtered search, for one city. A hop moves along a layer; a drop goes down to the same point one layer lower.
type Step = { layer: number; from: number; to: number; start: number; drop: boolean }
type Search = { query: Point; entry: number; steps: Step[]; target: number; truth: number; length: number }

export function plan(g: Graph, c: number): Search {
  const rand = rng(300 + c * 17)
  const topLayer = g.members.length - 1
  let best: Search | null = null
  for (let attempt = 0; attempt < 60; attempt++) {
    const query = { x: 0.2 + rand() * 0.6, y: 0.2 + rand() * 0.6 }
    const d = (i: number) => dist(g.nodes[i]!, query)
    // The search starts at the top layer's point of that city nearest the graph's first corner, as in filtered-route.
    const entry = g.members[topLayer]!.filter((i) => g.city[i] === c).reduce((a, b) =>
      g.nodes[b]!.x + g.nodes[b]!.y < g.nodes[a]!.x + g.nodes[a]!.y ? b : a
    )
    const steps: Step[] = []
    let current = entry
    let clock = 0
    for (let layer = topLayer; layer >= 0; layer--) {
      for (;;) {
        let next = current
        // Only the city's points are stepped on; the others are skipped on the spot.
        for (const n of g.adjacency[layer]!.get(current)!) if (g.city[n] === c && d(n) < d(next)) next = n
        if (next === current) break
        steps.push({ layer, from: current, to: next, start: clock, drop: false })
        clock += MOVE
        current = next
      }
      if (layer > 0) {
        steps.push({ layer, from: current, to: current, start: clock, drop: true })
        clock += DROP
      }
    }
    let truth = -1
    g.nodes.forEach((_, i) => {
      if (g.city[i] === c && (truth < 0 || d(i) < d(truth))) truth = i
    })
    const search = { query, entry, steps, target: current, truth, length: clock }
    // A search that lands on the city's true nearest point, with a few hops to watch, ending on the base layer.
    const hops = steps.filter((s) => !s.drop).length
    const baseHops = steps.filter((s) => !s.drop && s.layer === 0).length
    if (truth === current && hops >= 3 && baseHops >= 1) return search
    if (!best || (truth === current && best.truth !== best.target)) best = search
  }
  return best!
}

// The check: every city's route ends on its true nearest match. Run by the scene on build (a warning if not).
export function checkRoutes() {
  const g = makeGraph()
  return COUNTRIES.map((city, c) => {
    const s = plan(g, c)
    return { country: city.name, ok: s.target === s.truth, hops: s.steps.filter((x) => !x.drop).length, target: s.target }
  })
}

// ---- Shaders ---------------------------------------------------------------------------------------------------------

const CITY_GLSL = /* glsl */ `
  uniform vec3 u_c0; uniform vec3 u_c1; uniform vec3 u_c2;
  vec3 cityColor(float c) { return c < .5 ? u_c0 : c < 1.5 ? u_c1 : u_c2; }`

// The points: a dot in its country's color; the upper graph lighter;
// the other cities faded during the query; a ring on the entry and on the result.
const POINT_VS = /* glsl */ `
  attribute float aBorn; attribute float aCity; attribute float aUp;
  attribute float aOn; attribute float aTarget; attribute float aEntry;
  uniform float u_e; uniform float u_q; uniform float u_city; uniform float u_dpr; uniform float u_fade; uniform float u_done;
  varying float vA; varying float vCity; varying float vOn; varying float vTarget; varying float vEntry;
  varying float vUp;
  void main() {
    float q = smoothstep(u_q, u_q + .6, u_e);
    float match = step(abs(aCity - u_city), .5);
    vA = smoothstep(aBorn, aBorn + .18, u_e) * mix(1., mix(.12, 1., match), q) * mix(1., .6, aUp) * u_fade;
    vCity = aCity;
    vOn = aOn < 0. ? 0. : smoothstep(aOn, aOn + .2, u_e);
    vTarget = aTarget * u_done;
    vEntry = aEntry * q * u_fade;
    vUp = aUp;
    gl_PointSize = 24. * u_dpr;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const POINT_FS = /* glsl */ `
  uniform vec3 u_label; uniform vec3 u_star;
  ${CITY_GLSL}
  varying float vA; varying float vCity; varying float vOn; varying float vTarget; varying float vEntry;
  varying float vUp;
  vec4 over(vec4 under, vec3 c, float a) { return vec4(mix(under.rgb, c, a), under.a + a * (1. - under.a)); }
  float ring(float r, float at) { return 1. - smoothstep(.45, 1.05, abs(r - at)); }
  void main() {
    float r = length((gl_PointCoord - .5) * 24.);
    vec4 o = vec4(0.);
    float rad = mix(3.6, 2.6, vUp) + vOn * 1.2;
    o = over(o, cityColor(vCity), (1. - smoothstep(rad - .6, rad + .6, r)) * vA);
    o = over(o, u_star, ring(r, 8.) * vTarget);
    o = over(o, u_label, ring(r, 7.) * .85 * vEntry);
    if (o.a < .01) discard;
    gl_FragColor = vec4(o.rgb, o.a);
    #include <colorspace_fragment>
  }`

// The graph's lines, each growing from its start time: base links (kind 0), payload links in their city's color
// (kind 1), and the z axis: a thin line from a city to its copy one layer down (kind 2), so a city that reaches an
// upper layer stands on its base point and the walk drops down it (Meina, Dec 11). The upper graph is lighter.
const GRAPH_VS = /* glsl */ `
  attribute vec3 aFrom; attribute vec3 aTo; attribute float aEnd; attribute float aStart; attribute float aDur;
  attribute float aKind; attribute float aCa; attribute float aCb; attribute float aUp;
  uniform float u_e; uniform float u_q; uniform float u_city; uniform float u_fade;
  varying float vA; varying float vKind; varying float vCity;
  void main() {
    float k = clamp((u_e - aStart) / aDur, 0., 1.);
    float reach = smoothstep(0., 1., k);
    vec3 p = mix(aFrom, aTo, aEnd * reach);
    float q = smoothstep(u_q, u_q + .6, u_e);
    float match = step(abs(aCa - u_city), .5) * step(abs(aCb - u_city), .5);
    vA = (aKind < .5 ? .6 : aKind < 1.5 ? .8 : .5) * mix(1., .55, aUp) * step(.0001, k);
    vA *= mix(1., mix(.06, 1., match), q) * u_fade;
    vKind = aKind;
    vCity = aCa;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`
const GRAPH_FS = /* glsl */ `
  uniform vec3 u_line;
  ${CITY_GLSL}
  varying float vA; varying float vKind; varying float vCity;
  void main() {
    if (vA < .005) discard;
    gl_FragColor = vec4(vKind > .5 && vKind < 1.5 ? cityColor(vCity) : u_line, vA);
    #include <colorspace_fragment>
  }`

// The walk: hops and drops, solid, each growing from its start time.
const ROUTE_VS = /* glsl */ `
  attribute vec3 aFrom; attribute vec3 aTo; attribute float aEnd; attribute float aStart; attribute float aDur;
  uniform float u_e; uniform float u_fade;
  varying float vA;
  void main() {
    float k = clamp((u_e - aStart) / aDur, 0., 1.);
    vec3 p = mix(aFrom, aTo, aEnd * smoothstep(0., 1., k));
    vA = step(.0001, k) * u_fade;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`
const ROUTE_FS = /* glsl */ `
  uniform vec3 u_star;
  varying float vA;
  void main() {
    if (vA < .005) discard;
    gl_FragColor = vec4(u_star, vA);
    #include <colorspace_fragment>
  }`

// Lines whose ends move on the GPU: every attribute per vertex, two vertices per line.
function lineGeometry(lines: { from: Vector3; to: Vector3; start: number; dur: number; extra?: number[] }[]) {
  const n = lines.length * 2
  const from = new Float32Array(n * 3)
  const to = new Float32Array(n * 3)
  const end = new Float32Array(n)
  const start = new Float32Array(n)
  const dur = new Float32Array(n)
  const width = lines[0]?.extra?.length ?? 0
  const extra = Array.from({ length: width }, () => new Float32Array(n))
  lines.forEach((r, i) => {
    for (const v of [0, 1]) {
      const k = i * 2 + v
      r.from.toArray(from, k * 3)
      r.to.toArray(to, k * 3)
      end[k] = v
      start[k] = r.start
      dur[k] = r.dur
      r.extra?.forEach((x, j) => (extra[j]![k] = x))
    }
  })
  const geo = new BufferGeometry()
  geo.setAttribute("position", new BufferAttribute(from, 3))
  geo.setAttribute("aFrom", new BufferAttribute(from, 3))
  geo.setAttribute("aTo", new BufferAttribute(to, 3))
  geo.setAttribute("aEnd", new BufferAttribute(end, 1))
  geo.setAttribute("aStart", new BufferAttribute(start, 1))
  geo.setAttribute("aDur", new BufferAttribute(dur, 1))
  return { geo, extra }
}

// ---- The scene -------------------------------------------------------------------------------------------------------

const scene: ThreeScene = {
  build({ size, palette, color, renderer }) {
    const g = makeGraph()
    const routes = COUNTRIES.map((_, c) => plan(g, c))
    routes.forEach((s, c) => {
      if (s.target !== s.truth) console.warn(`filtered-route-labeled: ${COUNTRIES[c]!.name} misses its nearest match`)
    })
    const layers = g.members.length
    const half = SIZE / 2
    const y = (l: number) => l * GAP
    const at = (l: number, i: number) => new Vector3((g.nodes[i]!.x - 0.5) * SIZE, y(l), (g.nodes[i]!.y - 0.5) * SIZE)
    const host = renderer.domElement.parentElement
    const cityCss = COUNTRIES.map((c) => `var(${c.css})`)
    const cityColors = COUNTRIES.map((c) =>
      cssColor(host ? getComputedStyle(host).getPropertyValue(c.css).trim() || palette.glow : palette.glow)
    )

    const root = new Scene()
    const world = new Group()
    root.add(world)

    // The one grid: the base layer, a hairline square over a faint fill.
    const corners = [
      [-half, -half],
      [half, -half],
      [half, half],
      [-half, half],
    ].map(([x, z]) => new Vector3(x, 0, z))
    const fillGeo = new BufferGeometry().setFromPoints([0, 1, 2, 0, 2, 3].map((k) => corners[k]!))
    const fill = new Mesh(
      fillGeo,
      new MeshBasicMaterial({ color: color("grid"), transparent: true, opacity: 0.35, depthWrite: false, side: DoubleSide })
    )
    const outline = new LineSegments(
      new BufferGeometry().setFromPoints(corners.flatMap((v, k) => [v, corners[(k + 1) % 4]!])),
      new LineBasicMaterial({ color: color("line"), transparent: true, opacity: 0.8 })
    )
    fill.renderOrder = 0
    outline.renderOrder = 1
    world.add(fill, outline)

    const shared = {
      u_e: { value: 0 },
      u_q: { value: LINK_END },
      u_city: { value: 0 },
      u_fade: { value: 1 },
      u_c0: { value: cityColors[0] },
      u_c1: { value: cityColors[1] },
      u_c2: { value: cityColors[2] },
    }

    // The graph: base links, payload links and the z-axis lines, in one draw call.
    const graphLines = [
      ...g.edges.map((e) => ({
        from: at(e.layer, e.a),
        to: at(e.layer, e.b),
        start: e.start,
        dur: 0.3,
        extra: [0, g.city[e.a]!, g.city[e.b]!, e.layer > 0 ? 1 : 0],
      })),
      ...g.extra.map((e) => ({
        from: at(e.layer, e.a),
        to: at(e.layer, e.b),
        start: e.start,
        dur: 0.35,
        extra: [1, e.city, e.city, e.layer > 0 ? 1 : 0],
      })),
      ...g.members.slice(1).flatMap((list, k) =>
        list.map((i) => ({
          from: at(k + 1, i),
          to: at(k, i),
          start: g.born[i]!,
          dur: 0.2,
          extra: [2, g.city[i]!, g.city[i]!, 1],
        }))
      ),
    ]
    const { geo: graphGeo, extra: graphExtra } = lineGeometry(graphLines)
    ;["aKind", "aCa", "aCb", "aUp"].forEach((name, j) => graphGeo.setAttribute(name, new BufferAttribute(graphExtra[j]!, 1)))
    const graph = new LineSegments(
      graphGeo,
      new ShaderMaterial({
        uniforms: { ...shared, u_line: { value: color("dim") } },
        vertexShader: GRAPH_VS,
        fragmentShader: GRAPH_FS,
        transparent: true,
        depthTest: false,
      })
    )
    graph.renderOrder = 2
    graph.frustumCulled = false
    world.add(graph)

    // The points: one vertex for each point on each layer.
    const slots = g.members.flatMap((list, l) => list.map((i) => [l, i] as const))
    const slotOf = new Map(slots.map(([l, i], k) => [`${l}:${i}`, k]))
    const pointGeo = new BufferGeometry()
    const attr = (values: number[]) => new BufferAttribute(new Float32Array(values), 1)
    pointGeo.setAttribute("position", new BufferAttribute(new Float32Array(slots.flatMap(([l, i]) => at(l, i).toArray())), 3))
    pointGeo.setAttribute("aBorn", attr(slots.map(([l, i]) => g.born[i]! + (g.top[i]! - l) * 0.05)))
    pointGeo.setAttribute("aCity", attr(slots.map(([, i]) => g.city[i]!)))
    pointGeo.setAttribute("aUp", attr(slots.map(([l]) => (l > 0 ? 1 : 0))))
    const aOn = attr(slots.map(() => -1))
    const aTarget = attr(slots.map(() => 0))
    const aEntry = attr(slots.map(() => 0))
    pointGeo.setAttribute("aOn", aOn)
    pointGeo.setAttribute("aTarget", aTarget)
    pointGeo.setAttribute("aEntry", aEntry)
    const pointMat = new ShaderMaterial({
      uniforms: {
        ...shared,
        u_dpr: { value: size.dpr },
        u_done: { value: 0 },
        u_label: { value: color("label") },
        u_star: { value: color("star") },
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

    // The walk, written once per query.
    const routeMat = new ShaderMaterial({
      uniforms: { u_e: shared.u_e, u_fade: shared.u_fade, u_star: { value: color("star") } },
      vertexShader: ROUTE_VS,
      fragmentShader: ROUTE_FS,
      transparent: true,
      depthTest: false,
    })
    const route = new LineSegments(new BufferGeometry(), routeMat)
    route.renderOrder = 3
    route.frustumCulled = false
    world.add(route)

    // The query: a crosshair on the base grid, during the query.
    const queryMat = new LineBasicMaterial({ color: color("accent"), transparent: true, opacity: 0 })
    const query = new LineSegments(new BufferGeometry(), queryMat)
    query.renderOrder = 5
    world.add(query)

    // ---- The labels: a few HTML elements over the canvas, as in filtered-route.tsx ------------------------------------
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
    const phase = tag(`left:16px;top:16px;${chip}`)
    // City names on the base grid, in their country's color: the walks' points and each nearest match, plus a few
    // spread-out cities per country so the color reads as the country. Not every point: 40 names would crowd 552px.
    const walked = routes.map((s) => [
      ...s.steps.filter((st) => st.drop && st.layer === 1).map((st) => st.from),
      ...s.steps.filter((st) => !st.drop && st.layer === 0).map((st) => st.to),
    ])
    // Every city on an upper layer is named, on its top copy; base-only cities on the base grid.
    const named = new Set([...walked.flat(), ...g.members[1]!])
    for (let c = 0; c < COUNTRIES.length; c++) {
      let added = 0
      for (const i of g.members[0]!) {
        if (added >= 2 || g.city[i] !== c) continue
        if ([...named].every((j) => dist(g.nodes[i]!, g.nodes[j]!) > 0.3)) {
          named.add(i)
          added += 1
        }
      }
    }
    // Names: the labeled points of a country first, so its capital is one of them; each name once.
    const names = new Map<number, string>()
    COUNTRIES.forEach((country, c) => {
      const mine = g.members[0]!.filter((i) => g.city[i] === c)
      mine.sort((a, b) => Number(named.has(b)) - Number(named.has(a)))
      mine.forEach((i, k) => names.set(i, country.cities[k] ?? ""))
    })
    const cityTags = [...named].map((i) => {
      const el = tag(`color:${cityCss[g.city[i]!]}`)
      el.textContent = names.get(i)!
      return { i, el, walkedBy: walked.map((w, c) => w.includes(i) || routes[c]!.target === i) }
    })
    const entryTag = tag()
    entryTag.textContent = "Entry"
    const matchTag = tag()
    matchTag.textContent = "Nearest match"
    const widths = new Map<HTMLElement, number>()
    const width = (el: HTMLElement) => {
      let w = widths.get(el)
      if (!w) widths.set(el, (w = el.offsetWidth))
      return w
    }

    // ---- One query ----------------------------------------------------------------------------------------------------
    let cycle = 0
    let since = -1
    let city = 0
    const write = () => {
      city = cycle % COUNTRIES.length
      const s = routes[city]!
      shared.u_city.value = city
      aOn.array.fill(-1)
      aTarget.array.fill(0)
      aEntry.array.fill(0)
      aOn.array[slotOf.get(`${layers - 1}:${s.entry}`)!] = ROUTE_AT
      aEntry.array[slotOf.get(`${layers - 1}:${s.entry}`)!] = 1
      aTarget.array[slotOf.get(`0:${s.target}`)!] = 1
      const lines = s.steps.map((st) => {
        const start = ROUTE_AT + st.start
        if (st.drop) {
          aOn.array[slotOf.get(`${st.layer - 1}:${st.from}`)!] = start + DROP
          return { from: at(st.layer, st.from), to: at(st.layer - 1, st.from), start, dur: DROP }
        }
        aOn.array[slotOf.get(`${st.layer}:${st.to}`)!] = start + MOVE
        return { from: at(st.layer, st.from), to: at(st.layer, st.to), start, dur: MOVE }
      })
      aOn.needsUpdate = aTarget.needsUpdate = aEntry.needsUpdate = true
      route.geometry.dispose()
      route.geometry = lineGeometry(lines).geo
      const cx = (s.query.x - 0.5) * SIZE
      const cz = (s.query.y - 0.5) * SIZE
      const r = 0.07
      query.geometry.dispose()
      query.geometry = new BufferGeometry().setFromPoints([
        new Vector3(cx - r, 0, cz),
        new Vector3(cx + r, 0, cz),
        new Vector3(cx, 0, cz - r),
        new Vector3(cx, 0, cz + r),
      ])
    }
    write()

    // ---- The view: tight on the base grid, the upper graph above it ---------------------------------------------------
    const camera = new OrthographicCamera(-1, 1, 1, -1, -20, 20)
    camera.position
      .set(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH))
      .multiplyScalar(10)
    camera.lookAt(0, GAP, 0)
    camera.updateMatrixWorld()
    // Fits the points, every layer's, under the phase label (CSS px): the base grid's corners may crop, a close-up.
    const frame = g.members.flatMap((list, l) => list.map((i) => at(l, i)))
    const fit = (s: StageSize) => {
      const top = 46
      const bottom = 14
      const side = 28
      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity
      for (const p of frame) {
        const v = p.clone().applyMatrix4(camera.matrixWorldInverse)
        minX = Math.min(minX, v.x)
        maxX = Math.max(maxX, v.x)
        minY = Math.min(minY, v.y)
        maxY = Math.max(maxY, v.y)
      }
      // 3% slack for the pointer's lean.
      const availW = Math.max(40, s.width - side * 2)
      const availH = Math.max(40, s.height - top - bottom)
      const unit = Math.max(((maxX - minX) * 1.03) / availW, ((maxY - minY) * 1.03) / availH)
      const cx = (minX + maxX) / 2
      const cy = (minY + maxY) / 2
      camera.left = cx - unit * (side + availW / 2)
      camera.right = camera.left + unit * s.width
      camera.top = cy + unit * (top + availH / 2)
      camera.bottom = camera.top - unit * s.height
      camera.updateProjectionMatrix()
    }
    fit(size)

    const v = new Vector3()
    const screen = (p: Vector3, s: StageSize) => {
      v.copy(p).applyMatrix4(world.matrixWorld).project(camera)
      return [Math.round((v.x * 0.5 + 0.5) * s.width), Math.round((0.5 - v.y * 0.5) * s.height)] as const
    }
    const last = new Map<HTMLElement, string>()
    const place = (el: HTMLElement, x: number, yy: number, opacity: number) => {
      const key = `${x},${yy},${opacity.toFixed(2)}`
      if (last.get(el) === key) return
      last.set(el, key)
      el.style.transform = `translate(${x}px, ${yy}px)`
      el.style.opacity = opacity.toFixed(2)
    }
    let shown = ""
    const setPhase = (k: number) => {
      const key = `${k}:${city}`
      if (shown === key) return
      shown = key
      phase.innerHTML =
        k < 1
          ? PHASES[k]!
          : `${PHASES[1]} <span style="color:${cityCss[city]}">${COUNTRIES[city]!.name}</span>`
    }

    let dirty = true
    let lean = { x: 0, y: 0 }
    const smooth = (x: number) => Math.min(1, Math.max(0, x))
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
        let e = t - since
        const length = () => ROUTE_AT + routes[city]!.length
        if (!still && e > length() + HOLD + FADE) {
          cycle += 1
          since = t
          e = 0
          write()
          dirty = true
        }
        // Reduced motion: the finished Germany query.
        if (still) e = length() + 1
        const end = length()
        const fade = (1 - smooth((e - end - HOLD) / FADE)) * (still ? 1 : smooth(e / 0.4))
        const done = smooth((e - end) / 0.3) * fade
        const q = smooth((e - LINK_END) / 0.6) * fade

        // Nothing moves while the result holds and the pointer is still.
        const holding = still || (e > end + 0.35 && e < end + HOLD)
        const leaning = Math.abs(pointer.x * 0.1 - lean.x) > 1e-4 || Math.abs(pointer.y * 0.05 - lean.y) > 1e-4
        if (holding && !leaning && !dirty) return false
        dirty = false

        lean = { x: pointer.x * 0.1, y: pointer.y * 0.05 }
        world.rotation.set(-lean.y, lean.x, 0)
        world.updateMatrixWorld()
        shared.u_e.value = e
        shared.u_fade.value = fade
        pointMat.uniforms.u_done!.value = done
        queryMat.opacity = q

        setPhase(e < LINK_END ? 0 : 1)
        phase.style.opacity = fade.toFixed(2)
        const s0 = routes[city]!
        const [ex, ey] = screen(at(layers - 1, s0.entry), s)
        place(entryTag, ex - 10 - width(entryTag), ey - 5, q)
        const [rx, ry] = screen(at(0, s0.target), s)
        place(matchTag, Math.min(s.width - width(matchTag) - 4, Math.max(4, rx - Math.round(width(matchTag) / 2))), ry + 14, done)
        // A city's name shows once its country's links draw in; in a query, only the queried country's names stay.
        for (const { i, el, walkedBy } of cityTags) {
          const c = g.city[i]!
          const match = c === city ? 1 : 0.12
          const own = walkedBy[city] ? 1 : 0
          const opacity = Math.max(1 - q + q * match, own * q) * fade
          const [px, py] = screen(at(g.top[i]!, i), s)
          place(el, Math.min(s.width - width(el) - 4, px + 8), py - 14, opacity)
        }
        return true
      },
      dispose() {
        overlay.remove()
      },
    }
  },
}

export default scene
