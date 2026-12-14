import {
  BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import {
  fibonacci,
  fit,
  halo,
  lean,
  planetCamera,
  pointScale,
  seeded,
  steer,
  u,
} from "./kit"

// Earth, graticule (PL-06): a dark globe with a hairline grid of latitudes and longitudes, its land drawn as points,
// and searches arcing between a few data centers, the one that answers in amaranth. From the blue marbles in the
// references, turned into a map of data. The globe turns, leans toward the pointer and spins faster under it.

const NP = 9000
const ARC = 64

// A cheap, fixed "land" field: a few overlapping blobs, so the continents stay the same without a texture.
function landAt(x: number, y: number, z: number, centers: number[][]) {
  let v = 0
  for (const [cx, cy, cz, r] of centers) {
    const d = Math.hypot(x - cx!, y - cy!, z - cz!)
    v += Math.max(0, 1 - d / r!)
  }
  return v + 0.08 * Math.sin(x * 9) * Math.cos(z * 7) * Math.sin(y * 5)
}

export default {
  build({ color, size }) {
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const tilt = new Group()
    tilt.rotation.set(0.35, 0, 0.18)
    pivot.add(tilt)
    const globe = new Group()
    tilt.add(globe)
    const light = new Vector3()
    const rand = seeded(42)

    scene.add(halo(color("glow"), light, 0.32, 0.4))
    globe.add(
      new Mesh(
        new SphereGeometry(0.99, 64, 48),
        new MeshBasicMaterial({ color: color("bg") })
      )
    )

    // The graticule: a latitude every 20 degrees and a longitude every 20.
    const lines: number[] = []
    const R = 1.002
    for (let lat = -80; lat <= 80; lat += 20) {
      const phi = (lat * Math.PI) / 180
      for (let i = 0; i < 96; i++) {
        const a0 = (i / 96) * Math.PI * 2
        const a1 = ((i + 1) / 96) * Math.PI * 2
        lines.push(
          Math.cos(phi) * Math.cos(a0) * R,
          Math.sin(phi) * R,
          Math.cos(phi) * Math.sin(a0) * R
        )
        lines.push(
          Math.cos(phi) * Math.cos(a1) * R,
          Math.sin(phi) * R,
          Math.cos(phi) * Math.sin(a1) * R
        )
      }
    }
    for (let lon = 0; lon < 360; lon += 20) {
      const a = (lon * Math.PI) / 180
      for (let i = 0; i < 64; i++) {
        const p0 = -Math.PI / 2 + (i / 64) * Math.PI
        const p1 = -Math.PI / 2 + ((i + 1) / 64) * Math.PI
        lines.push(
          Math.cos(p0) * Math.cos(a) * R,
          Math.sin(p0) * R,
          Math.cos(p0) * Math.sin(a) * R
        )
        lines.push(
          Math.cos(p1) * Math.cos(a) * R,
          Math.sin(p1) * R,
          Math.cos(p1) * Math.sin(a) * R
        )
      }
    }
    const gridGeo = new BufferGeometry()
    gridGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(lines), 3)
    )
    globe.add(
      new LineSegments(
        gridGeo,
        new LineBasicMaterial({
          color: color("grid"),
          transparent: true,
          opacity: 0.9,
        })
      )
    )

    // The land, as points.
    const centers = Array.from({ length: 9 }, () => {
      const v = new Vector3(
        rand() * 2 - 1,
        (rand() * 2 - 1) * 0.8,
        rand() * 2 - 1
      ).normalize()
      return [v.x, v.y, v.z, 0.35 + rand() * 0.4]
    })
    const all = fibonacci(NP)
    const land: number[] = []
    for (let i = 0; i < NP; i++) {
      const x = all[i * 3]!
      const y = all[i * 3 + 1]!
      const z = all[i * 3 + 2]!
      if (landAt(x, y, z, centers) > 0.26)
        land.push(x * 1.004, y * 1.004, z * 1.004)
    }
    const shared = {
      uLight: u(light),
      uScale: u(1),
      uDpr: u(size.dpr),
      uTime: u(0),
    }
    const landGeo = new BufferGeometry()
    landGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(land), 3)
    )
    globe.add(
      new Points(
        landGeo,
        new ShaderMaterial({
          uniforms: {
            ...shared,
            uDim: u(color("line")),
            uLit: u(color("star")),
          },
          vertexShader: /* glsl */ `
            uniform vec3 uLight; uniform float uScale; uniform float uDpr;
            varying float vLit;
            void main() {
              vec3 n = normalize(mat3(modelMatrix) * position);
              vLit = clamp(dot(n, uLight) * 1.2, 0.0, 1.0);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = (1.0 + 0.8 * vLit) * uScale * uDpr;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uDim; uniform vec3 uLit;
            varying float vLit;
            void main() {
              gl_FragColor = vec4(mix(uDim, uLit, vLit), 0.5 + 0.5 * vLit);
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
        })
      )
    )

    // The data centers on land, and the arcs a search takes between them.
    const sites: Vector3[] = []
    for (
      let i = 0;
      i < land.length / 3 && sites.length < 7;
      i += 1 + Math.floor(rand() * 400)
    ) {
      const v = new Vector3(land[i * 3], land[i * 3 + 1], land[i * 3 + 2])
      if (sites.every((s) => s.distanceTo(v) > 0.6)) sites.push(v)
    }
    const pairs = sites
      .slice(1)
      .map((s, i) => [sites[0]!, s, i / (sites.length - 1)] as const)
    const arcPos: number[] = []
    const arcS: number[] = []
    const arcPhase: number[] = []
    for (const [a, b, phase] of pairs) {
      for (let k = 0; k < ARC; k++) {
        const s = k / (ARC - 1)
        const p = a
          .clone()
          .lerp(b, s)
          .normalize()
          .multiplyScalar(
            1.004 + Math.sin(Math.PI * s) * a.distanceTo(b) * 0.28
          )
        arcPos.push(p.x, p.y, p.z)
        arcS.push(s)
        arcPhase.push(phase)
      }
    }
    const arcGeo = new BufferGeometry()
    arcGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(arcPos), 3)
    )
    arcGeo.setAttribute("aS", new BufferAttribute(new Float32Array(arcS), 1))
    arcGeo.setAttribute(
      "aPhase",
      new BufferAttribute(new Float32Array(arcPhase), 1)
    )
    globe.add(
      new Points(
        arcGeo,
        new ShaderMaterial({
          uniforms: {
            ...shared,
            uGlow: u(color("glow")),
            uBright: u(color("star")),
          },
          vertexShader: /* glsl */ `
            uniform float uScale; uniform float uDpr; uniform float uTime;
            attribute float aS; attribute float aPhase;
            varying float vA;
            void main() {
              float head = fract(uTime * 0.18 + aPhase) * 1.6 - 0.3;
              float d = head - aS;
              vA = (d > 0.0 ? exp(-d * 6.0) : 0.0) + 0.12;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = 1.6 * uScale * uDpr;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uGlow; uniform vec3 uBright;
            varying float vA;
            void main() {
              gl_FragColor = vec4(mix(uGlow, uBright, clamp(vA - 0.6, 0.0, 1.0)), clamp(vA, 0.0, 1.0));
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          depthWrite: false,
        })
      )
    )
    const siteGeo = new BufferGeometry()
    siteGeo.setAttribute(
      "position",
      new BufferAttribute(
        new Float32Array(sites.flatMap((s) => [s.x, s.y, s.z])),
        3
      )
    )
    siteGeo.setAttribute(
      "aKey",
      new BufferAttribute(
        new Float32Array(sites.map((_, i) => (i === 0 ? 1 : 0))),
        1
      )
    )
    globe.add(
      new Points(
        siteGeo,
        new ShaderMaterial({
          uniforms: {
            ...shared,
            uStar: u(color("star")),
            uAccent: u(color("accent")),
          },
          vertexShader: /* glsl */ `
            uniform float uScale; uniform float uDpr;
            attribute float aKey;
            varying float vKey;
            void main() {
              vKey = aKey;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = (aKey > 0.5 ? 6.0 : 4.0) * uScale * uDpr;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uStar; uniform vec3 uAccent;
            varying float vKey;
            void main() {
              gl_FragColor = vec4(vKey > 0.5 ? uAccent : uStar, 1.0);
              #include <colorspace_fragment>
            }
          `,
        })
      )
    )

    let spin = 0
    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, 1.35, 0.84)
        shared.uScale.value = pointScale(s)
        shared.uDpr.value = s.dpr
      },
      frame({ t, dt, pointer }) {
        spin += dt * (0.06 + pointer.hover * 0.2)
        shared.uTime.value = t
        globe.rotation.y = spin
        steer(light, pointer, 0.6)
        lean(pivot, pointer)
      },
    }
  },
} satisfies ThreeScene
