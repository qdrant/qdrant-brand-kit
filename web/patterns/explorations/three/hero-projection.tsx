import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  Points,
  Scene,
  Shape,
  ShapeGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three"

import { rng } from "../../../visuals/diagrams/rand"
import { fitOrtho, isoCamera } from "./graphic-kit"
import { cssColor, type ThreeScene } from "./stage"

// The Projection, a hero illustration (marketing designer, 2026-12-01, after a reference of an isometric "information
// field" projecting a wireframe cube): a field of nodes, the data, lit in a hexagonal footprint, and light rising from
// it into the Qdrant brandmark floating above: data becoming Qdrant. No letters.
// EXPLORATION, two rules set aside at the marketing designer's request (2026-12-01), for the studio only:
// - The brandmark is rebuilt in the illustration's style (its outline as a wireframe, extruded, a dot lattice on its
//   face) from the geometry of brand-assets/logo/qdrant-brandmark-*.svg. The logo rules say never redraw or outline
//   it (brand-assets/logo/README.md; AGENTS.md, Never): no page uses it without the visual designer's yes.
// - The light is amaranth, where illustrations keep amaranth for one key mark (web/guidelines.ts, illustrations): it
//   needs the design lead's yes.
// Performance: 9 draw calls (grid, frame, footprint, its edge, nodes, beams, the mark's lines, fill and dots), every
// motion in the shaders or one transform, at the display's rate; about 600 points and 500 line segments. The stage
// stops it off screen, in a hidden tab, and holds it still for reduced motion.

const FIELD = 2.6
const N = 14 // cells per side
const HEX = 0.92 // the footprint's radius
const LIFT = 1.62 // the brandmark's height over the field
const MARK = 1.2 // the brandmark's height
const DEPTH = 0.16 // its thickness
const YAW = 0.785 // the camera's turn, so the brandmark faces the viewer

// The brandmark's two shapes, from its SVG (a 70 by 80 box, y down): the outer hexagon with its opening and tail, and
// the inner hexagon.
const OUTER: [number, number][] = [
  [35, 0],
  [0.36, 20],
  [0.36, 60],
  [35, 80],
  [47.992, 72.5],
  [47.992, 57.5],
  [35, 65],
  [13.352, 52.5],
  [13.352, 27.5],
  [35, 15],
  [56.652, 27.5],
  [56.652, 77.5],
  [69.644, 70],
  [69.644, 20],
]
const INNER: [number, number][] = [
  [22.012, 32.5],
  [22.012, 47.5],
  [35, 55],
  [47.992, 47.5],
  [47.992, 32.5],
  [35, 25],
]
const UNIT = MARK / 80
const flat = ([x, y]: [number, number]) => new Vector2((x - 35) * UNIT, (40 - y) * UNIT)

// Whether a point is inside a polygon (even-odd).
const inPoly = (p: Vector2, poly: Vector2[]) => {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!
    const b = poly[j]!
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside
  }
  return inside
}

// A point inside a hexagon with a corner at the front (+z) and the back, as the brandmark stands in iso.
const inHex = (x: number, z: number, r: number) => {
  const ax = Math.abs(x)
  const az = Math.abs(z)
  return ax <= r * 0.866 && az <= r - ax * 0.577
}

const NODE_VS = /* glsl */ `
  attribute float aLit; attribute float aPhase; attribute float aSize;
  uniform float u_t; uniform float u_dpr; uniform float u_still;
  varying float vLit; varying float vTwinkle;
  void main() {
    vLit = aLit;
    vTwinkle = aLit > 0. ? .6 + .4 * sin(u_t * 1.6 + aPhase) * (1. - u_still) : 0.;
    gl_PointSize = aSize * u_dpr;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const NODE_FS = /* glsl */ `
  uniform vec3 u_line; uniform vec3 u_light;
  varying float vLit; varying float vTwinkle;
  void main() {
    float r = length(gl_PointCoord - .5) * 2.;
    if (vLit < .5) {
      float a = 1. - smoothstep(.35, .5, r);
      if (a < .01) discard;
      gl_FragColor = vec4(u_line, a * .9);
      return;
    }
    // A lit node: a bright core and a soft halo (glow is fine in illustrations, web/guidelines.ts).
    float core = 1. - smoothstep(.16, .26, r);
    float halo = (1. - smoothstep(.2, 1., r)) * .45;
    float a = max(core, halo * vTwinkle);
    if (a < .01) discard;
    gl_FragColor = vec4(mix(u_light, vec3(1.), core * .35), a);
  }`

const BEAM_VS = /* glsl */ `
  attribute float aT; attribute float aPhase;
  varying float vT; varying float vPhase;
  void main() {
    vT = aT; vPhase = aPhase;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const BEAM_FS = /* glsl */ `
  uniform vec3 u_light; uniform float u_t; uniform float u_still;
  varying float vT; varying float vPhase;
  void main() {
    // Brightest at the field, fading as it rises; a pulse travels up each beam.
    float base = pow(1. - vT, 1.2) * .7;
    float p = fract(vT * 1.2 - u_t * .35 + vPhase);
    float pulse = (1. - u_still) * smoothstep(.0, .06, p) * (1. - smoothstep(.06, .22, p)) * (1. - vT * .6);
    gl_FragColor = vec4(u_light, base + pulse);
  }`

// The footprint's glow: a soft pool of light on the field, brightest in the middle, breathing slowly.
const POOL_VS = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
const POOL_FS = /* glsl */ `
  uniform vec3 u_light; uniform float u_t; uniform float u_still;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - .5) * 2.;
    float a = pow(1. - smoothstep(0., 1., d), 1.6) * (.26 + .05 * sin(u_t * .9) * (1. - u_still));
    gl_FragColor = vec4(u_light, a);
  }`

const scene: ThreeScene = {
  build({ size, color, palette }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const rand = rng(17)
    const bg = color("bg")
    const dark = bg.r * 0.2126 + bg.g * 0.7152 + bg.b * 0.0722 < 0.4
    const root_ = getComputedStyle(document.documentElement)
    const light = cssColor(
      root_.getPropertyValue(dark ? "--qd-color-amaranth-400" : "--qd-color-amaranth-600").trim() || palette.glow
    )
    const u = { u_t: { value: 0 }, u_still: { value: 0 }, u_dpr: { value: size.dpr } }
    // Light adds up on dark; on light, it's laid over the page as it is.
    const blending = dark ? AdditiveBlending : NormalBlending

    // The grid: N by N cells, hairlines; and its frame, a square a step out with a second one inside it.
    const half = FIELD / 2
    const step = FIELD / N
    const grid: Vector3[] = []
    for (let i = 0; i <= N; i++) {
      const c = -half + i * step
      grid.push(new Vector3(c, 0, -half), new Vector3(c, 0, half), new Vector3(-half, 0, c), new Vector3(half, 0, c))
    }
    const gridLines = new LineSegments(
      new BufferGeometry().setFromPoints(grid),
      new LineBasicMaterial({ color: color("line"), transparent: true, opacity: 0.55, depthWrite: false })
    )
    const frame: Vector3[] = []
    for (const r of [half + step * 0.6, half + step * 1.1]) {
      const c = [new Vector3(-r, 0, -r), new Vector3(r, 0, -r), new Vector3(r, 0, r), new Vector3(-r, 0, r)]
      for (let k = 0; k < 4; k++) frame.push(c[k]!, c[(k + 1) % 4]!)
    }
    const frameLines = new LineSegments(
      new BufferGeometry().setFromPoints(frame),
      new LineBasicMaterial({ color: color("dim"), transparent: true, opacity: 0.8, depthWrite: false })
    )
    world.add(gridLines, frameLines)

    // The nodes at the grid's crossings: lit inside the footprint, like bits (a few left dark), the rest quiet.
    const pos: number[] = []
    const lit: number[] = []
    const phase: number[] = []
    const size_: number[] = []
    const beams: { at: Vector3; phase: number }[] = []
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= N; j++) {
        const x = -half + i * step
        const z = -half + j * step
        const inside = inHex(x, z, HEX)
        const on = inside && rand() > 0.22
        pos.push(x, 0, z)
        lit.push(on ? 1 : 0)
        size_.push(on ? 11 : 4)
        phase.push(rand() * 6.28)
        if (on && (i + j) % 2 === 0) beams.push({ at: new Vector3(x, 0, z), phase: rand() })
      }
    const nodeGeo = new BufferGeometry()
    nodeGeo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3))
    nodeGeo.setAttribute("aLit", new BufferAttribute(new Float32Array(lit), 1))
    nodeGeo.setAttribute("aPhase", new BufferAttribute(new Float32Array(phase), 1))
    nodeGeo.setAttribute("aSize", new BufferAttribute(new Float32Array(size_), 1))
    const nodeMaterial = new ShaderMaterial({
      uniforms: { ...u, u_line: { value: color("dim") }, u_light: { value: light } },
      vertexShader: NODE_VS,
      fragmentShader: NODE_FS,
      transparent: true,
      depthWrite: false,
      blending,
    })
    const nodes = new Points(nodeGeo, nodeMaterial)
    nodes.renderOrder = 2
    world.add(nodes)

    // The footprint: a pool of light under the lit nodes, and its edge, a hexagon a little wider, corners front and
    // back like inHex.
    const pool = new Mesh(
      new CircleGeometry(HEX * 1.15, 6, Math.PI / 2).rotateX(-Math.PI / 2),
      new ShaderMaterial({
        uniforms: { ...u, u_light: { value: light } },
        vertexShader: POOL_VS,
        fragmentShader: POOL_FS,
        transparent: true,
        depthWrite: false,
        blending,
      })
    )
    pool.position.y = 0.002
    const rim = HEX + step * 0.45
    const edge = new LineLoop(
      new BufferGeometry().setFromPoints(
        Array.from({ length: 6 }, (_, k) => {
          const a = Math.PI / 2 + (k * Math.PI) / 3
          return new Vector3(Math.cos(a) * rim, 0.003, -Math.sin(a) * rim)
        })
      ),
      new LineBasicMaterial({ color: light, transparent: true, opacity: 0.55, depthWrite: false })
    )
    world.add(pool, edge)

    // The beams: from the lit nodes up toward the brandmark, gathering in as they rise, fading.
    const top = LIFT - MARK / 2 - 0.04
    const gather = 0.45 // how far in a beam ends, as a share of where it starts
    const bPos: number[] = []
    const bT: number[] = []
    const bPhase: number[] = []
    for (const b of beams) {
      const steps = 12
      for (let s = 0; s < steps; s++)
        for (const v of [s / steps, (s + 1) / steps]) {
          const k = 1 - v * (1 - gather)
          bPos.push(b.at.x * k, v * top, b.at.z * k)
          bT.push(v)
          bPhase.push(b.phase)
        }
    }
    const beamGeo = new BufferGeometry()
    beamGeo.setAttribute("position", new BufferAttribute(new Float32Array(bPos), 3))
    beamGeo.setAttribute("aT", new BufferAttribute(new Float32Array(bT), 1))
    beamGeo.setAttribute("aPhase", new BufferAttribute(new Float32Array(bPhase), 1))
    const beamLines = new LineSegments(
      beamGeo,
      new ShaderMaterial({
        uniforms: { ...u, u_light: { value: light } },
        vertexShader: BEAM_VS,
        fragmentShader: BEAM_FS,
        transparent: true,
        depthWrite: false,
        blending,
      })
    )
    beamLines.renderOrder = 1
    world.add(beamLines)

    // The brandmark, built in the field's style: its two shapes as a thin slab standing upright and facing the viewer,
    // the front outline bright, the back and the depth edges quieter, a faint fill, and a lattice of lit dots on its
    // face like the field's nodes, brighter at the corners.
    const mark = new Group()
    mark.position.set(0, LIFT, 0)
    mark.rotation.y = YAW
    const shapes = [OUTER, INNER].map((poly) => poly.map(flat))
    const front: Vector3[] = []
    const back: Vector3[] = []
    for (const poly of shapes)
      poly.forEach((p, k) => {
        const q = poly[(k + 1) % poly.length]!
        front.push(new Vector3(p.x, p.y, DEPTH / 2), new Vector3(q.x, q.y, DEPTH / 2))
        back.push(new Vector3(p.x, p.y, -DEPTH / 2), new Vector3(q.x, q.y, -DEPTH / 2))
        back.push(new Vector3(p.x, p.y, DEPTH / 2), new Vector3(p.x, p.y, -DEPTH / 2))
      })
    const lineMaterial = (opacity: number) =>
      new LineBasicMaterial({ color: light, transparent: true, opacity, depthWrite: false, blending })
    const frontLines = new LineSegments(new BufferGeometry().setFromPoints(front), lineMaterial(1))
    const backLines = new LineSegments(new BufferGeometry().setFromPoints(back), lineMaterial(0.45))
    const fill = new Mesh(
      new ShapeGeometry(shapes.map((poly) => new Shape(poly))).translate(0, 0, DEPTH / 2),
      new MeshBasicMaterial({
        color: light,
        transparent: true,
        opacity: dark ? 0.14 : 0.1,
        depthWrite: false,
        side: DoubleSide,
        blending,
      })
    )
    // The dots: a lattice on the face, every other row shifted, inside either shape; the corners lit larger.
    const dPos: number[] = []
    const dLit: number[] = []
    const dPhase: number[] = []
    const dSize: number[] = []
    const pitch = 4.6 * UNIT
    const w = 35 * UNIT
    const h = 40 * UNIT
    for (let row = 0, y = -h + pitch / 2; y < h; row++, y += pitch * 0.866)
      for (let x = -w + (row % 2 ? pitch : pitch / 2); x < w; x += pitch) {
        const p = new Vector2(x, y)
        if (!shapes.some((poly) => inPoly(p, poly))) continue
        dPos.push(x, y, DEPTH / 2 + 0.002)
        dLit.push(1)
        dPhase.push(rand() * 6.28)
        dSize.push(5)
      }
    for (const poly of shapes)
      for (const p of poly) {
        dPos.push(p.x, p.y, DEPTH / 2 + 0.003)
        dLit.push(1)
        dPhase.push(rand() * 6.28)
        dSize.push(9)
      }
    const dotGeo = new BufferGeometry()
    dotGeo.setAttribute("position", new BufferAttribute(new Float32Array(dPos), 3))
    dotGeo.setAttribute("aLit", new BufferAttribute(new Float32Array(dLit), 1))
    dotGeo.setAttribute("aPhase", new BufferAttribute(new Float32Array(dPhase), 1))
    dotGeo.setAttribute("aSize", new BufferAttribute(new Float32Array(dSize), 1))
    const dots = new Points(dotGeo, nodeMaterial)
    fill.renderOrder = 3
    backLines.renderOrder = 4
    frontLines.renderOrder = 5
    dots.renderOrder = 6
    mark.add(fill, backLines, frontLines, dots)
    world.add(mark)

    // The view: iso, the field and the brandmark fitted with a small margin.
    const camera = isoCamera(0.785, 0.6)
    const r = half + step * 1.1
    const extent = [-r, r].flatMap((x) => [-r, r].map((z) => new Vector3(x, 0, z)))
    extent.push(new Vector3(0, LIFT + MARK / 2 + 0.08, 0))
    const margins = { top: 12, right: 12, bottom: 12, left: 12 }
    fitOrtho(camera, extent, size, margins, 1.06)

    return {
      scene: root,
      camera,
      resize(s) {
        u.u_dpr.value = s.dpr
        fitOrtho(camera, extent, s, margins, 1.06)
      },
      frame({ t, still, pointer }) {
        u.u_t.value = t
        u.u_still.value = still ? 1 : 0
        world.rotation.set(-pointer.y * 0.05, (still ? 0 : Math.sin(t * 0.1) * 0.1) + pointer.x * 0.12, 0)
        mark.position.y = LIFT + (still ? 0 : Math.sin(t * 0.8) * 0.035)
        world.updateMatrixWorld()
        return true
      },
    }
  },
}

export default scene
