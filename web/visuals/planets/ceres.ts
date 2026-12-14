import {
  BufferAttribute,
  BufferGeometry,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import { fit, lean, planetCamera, seeded, steer, u } from "./kit"

// Ceres, hexagons (PL-12): the dwarf planet as a geodesic of hexagon cells, the brandmark's shape, each cell lit by the
// sun, a few of them indexed (indigo, pulsing) and one bright spot in amaranth, like the bright salt deposits in its
// Occator crater. From the faceted, low-poly planets in the references. Under the pointer the cells around it lift
// and light up, a search spreading over the surface.

// The dual of a subdivided icosahedron: a hexagon around each vertex (a pentagon at the 12 original ones).
function hexCells(detail: number) {
  const ico = new IcosahedronGeometry(1, detail)
  const pos = ico.getAttribute("position") as BufferAttribute
  const keyOf = (v: Vector3) =>
    `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`
  const verts: Vector3[] = []
  const index = new Map<string, number>()
  const faces: number[][] = []
  for (let f = 0; f < pos.count / 3; f++) {
    const face: number[] = []
    for (let k = 0; k < 3; k++) {
      const v = new Vector3().fromBufferAttribute(pos, f * 3 + k).normalize()
      const key = keyOf(v)
      let i = index.get(key)
      if (i === undefined) {
        i = verts.length
        verts.push(v)
        index.set(key, i)
      }
      face.push(i)
    }
    faces.push(face)
  }
  ico.dispose()
  const centroids = faces.map(([a, b, c]) =>
    verts[a!]!.clone().add(verts[b!]!).add(verts[c!]!).normalize()
  )
  const around: number[][] = verts.map(() => [])
  faces.forEach((face, f) => face.forEach((v) => around[v]!.push(f)))
  return verts.map((center, v) => {
    // The face centers around this vertex, sorted by angle in its tangent plane.
    const t1 = new Vector3(0, 1, 0).cross(center)
    if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0).cross(center)
    t1.normalize()
    const t2 = center.clone().cross(t1)
    const ring = around[v]!.map((f) => centroids[f]!).sort((p, q) => {
      const a = Math.atan2(p.dot(t2), p.dot(t1))
      const b = Math.atan2(q.dot(t2), q.dot(t1))
      return a - b
    })
    return { center, ring }
  })
}

export default {
  build({ color }) {
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const body = new Group()
    pivot.add(body)
    const light = new Vector3()
    const rand = seeded(11)

    body.add(
      new Mesh(
        new SphereGeometry(0.985, 64, 48),
        new MeshBasicMaterial({ color: color("bg") })
      )
    )

    const cells = hexCells(7)
    const key = cells.reduce(
      (best, c, i) =>
        c.center.distanceTo(new Vector3(0.35, 0.4, 0.85).normalize()) <
        cells[best]!.center.distanceTo(new Vector3(0.35, 0.4, 0.85).normalize())
          ? i
          : best,
      0
    )

    // Each cell as a fan of triangles, inset toward its center so the hairline gaps show.
    const fill: number[] = []
    const centers: number[] = []
    const kinds: number[] = []
    const seeds: number[] = []
    const edges: number[] = []
    const INSET = 0.82
    cells.forEach(({ center, ring }, i) => {
      const kind = i === key ? 2 : rand() < 0.04 ? 1 : 0
      const seed = rand()
      const corners = ring.map((p) => center.clone().lerp(p, INSET).normalize())
      corners.forEach((a, k) => {
        const b = corners[(k + 1) % corners.length]!
        fill.push(center.x, center.y, center.z, a.x, a.y, a.z, b.x, b.y, b.z)
        for (let j = 0; j < 3; j++) {
          centers.push(center.x, center.y, center.z)
          kinds.push(kind)
          seeds.push(seed)
        }
        edges.push(
          a.x * 1.001,
          a.y * 1.001,
          a.z * 1.001,
          b.x * 1.001,
          b.y * 1.001,
          b.z * 1.001
        )
      })
    })

    const uniforms = {
      uLight: u(light),
      uTime: u(0),
      uHit: u(new Vector3(0, 0, 1)),
      uHover: u(0),
      uBase: u(color("grid")),
      uDim: u(color("line")),
      uStar: u(color("label")),
      uGlow: u(color("glow")),
      uAccent: u(color("accent")),
    }
    const geo = new BufferGeometry()
    geo.setAttribute("position", new BufferAttribute(new Float32Array(fill), 3))
    geo.setAttribute(
      "aCenter",
      new BufferAttribute(new Float32Array(centers), 3)
    )
    geo.setAttribute("aKind", new BufferAttribute(new Float32Array(kinds), 1))
    geo.setAttribute("aSeed", new BufferAttribute(new Float32Array(seeds), 1))
    body.add(
      new Mesh(
        geo,
        new ShaderMaterial({
          uniforms,
          vertexShader: /* glsl */ `
            uniform vec3 uLight; uniform vec3 uHit; uniform float uHover; uniform float uTime;
            attribute vec3 aCenter; attribute float aKind; attribute float aSeed;
            varying float vLit; varying float vKind; varying float vNear; varying float vPulse;
            void main() {
              vec3 w = normalize(mat3(modelMatrix) * aCenter);
              vLit = clamp(dot(w, uLight), 0.0, 1.0);
              float d = distance(w, uHit);
              // A ring that spreads out from the pointer.
              float wave = smoothstep(0.08, 0.0, abs(d - fract(uTime * 0.5) * 0.7));
              vNear = (smoothstep(0.38, 0.0, d) + wave * 0.6 * step(d, 0.7)) * uHover;
              vKind = aKind;
              vPulse = 0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 30.0);
              vec3 p = position * (1.0 + vNear * 0.045);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uBase; uniform vec3 uDim; uniform vec3 uStar; uniform vec3 uGlow; uniform vec3 uAccent;
            varying float vLit; varying float vKind; varying float vNear; varying float vPulse;
            void main() {
              vec3 c = mix(uBase, mix(uDim, uStar, vLit * 0.3), pow(vLit, 1.4));
              if (vKind > 0.5) c = mix(c, uGlow, 0.45 + 0.4 * vPulse);
              c = mix(c, uGlow, clamp(vNear, 0.0, 1.0) * 0.85);
              if (vKind > 1.5) c = uAccent;
              gl_FragColor = vec4(c, 1.0);
              #include <colorspace_fragment>
            }
          `,
        })
      )
    )
    const edgeGeo = new BufferGeometry()
    edgeGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(edges), 3)
    )
    body.add(
      new LineSegments(
        edgeGeo,
        new LineBasicMaterial({
          color: color("line"),
          transparent: true,
          opacity: 0.5,
        })
      )
    )

    const ray = new Raycaster()
    const ndc = new Vector2()
    const sphere = new Sphere(new Vector3(), 1)
    const hit = new Vector3()
    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, 1.08, 0.8)
      },
      frame({ t, pointer }) {
        uniforms.uTime.value = t
        body.rotation.y = t * 0.05
        steer(light, pointer, 0.7)
        lean(pivot, pointer, 0.5)
        ndc.set(pointer.x, pointer.y)
        ray.setFromCamera(ndc, camera)
        if (ray.ray.intersectSphere(sphere, hit)) {
          uniforms.uHit.value.copy(hit).normalize()
          uniforms.uHover.value = pointer.hover
        } else {
          uniforms.uHover.value *= 0.9
        }
      },
    }
  },
} satisfies ThreeScene
