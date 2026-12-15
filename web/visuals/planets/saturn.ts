import {
  BufferAttribute,
  BufferGeometry,
  Group,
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
  lean,
  planetCamera,
  pointScale,
  seeded,
  steer,
  u,
} from "./kit"

// Saturn, particles (PL-01): the home page's vector planet in three.js. A planet of square points, larger and brighter
// on the lit side, in a ring of particles with its Cassini gap, the inner ones orbiting faster, the planet's shadow
// across the ring. A few points are indigo, like vectors that match. The light swings toward the pointer.
// `particlePlanet` draws the same look for any planet (the Particles tab's family, design lead, 2026-12-11): with or
// without a ring and its gaps, bands of brighter and dimmer points, and a moon of points on its orbit.

export type ParticlePlanet = {
  // The planet's tilt, toward the viewer and about the view axis.
  tilt: [number, number]
  // How many points make the planet.
  points?: number
  // A ring of particles, from `inner` to `outer` planet radii, with gaps (from, to) where none orbit.
  ring?: {
    inner: number
    outer: number
    gaps?: [number, number][]
    count?: number
  }
  // Latitude bands: how many across the planet; its points brighter in the zones and dimmer in the belts.
  bands?: number
  // A moon of points on a circular orbit: its radius and the orbit's, in planet radii, and its speed.
  moon?: { radius: number; orbit: number; speed: number }
  // The frame: the world radius to fit and how much of the frame it fills.
  extent: number
  fill: number
}

export const particlePlanet = (def: ParticlePlanet): ThreeScene => ({
  build({ color, size }) {
    const NS = def.points ?? 1800
    const NR = def.ring ? (def.ring.count ?? 7000) : 0
    const RING_IN = def.ring?.inner ?? 0
    const RING_OUT = def.ring?.outer ?? 0
    const gaps = def.ring?.gaps ?? []
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const tilt = new Group()
    tilt.rotation.set(def.tilt[0], 0, def.tilt[1])
    pivot.add(tilt)
    const light = new Vector3()
    const rand = seeded(7)

    // The dark body, so the far side's points and the ring behind it stay hidden.
    const body = new Mesh(
      new SphereGeometry(0.975, 64, 48),
      new MeshBasicMaterial({ color: color("bg") })
    )
    tilt.add(body)

    const shared = {
      uLight: u(light),
      uScale: u(1),
      uDpr: u(size.dpr),
      uTime: u(0),
      uBands: u(def.bands ?? 0),
    }

    const sphereGeo = new BufferGeometry()
    sphereGeo.setAttribute("position", new BufferAttribute(fibonacci(NS), 3))
    sphereGeo.setAttribute(
      "aSeed",
      new BufferAttribute(Float32Array.from({ length: NS }, rand), 1)
    )
    const sphereMaterial = new ShaderMaterial({
      uniforms: {
        ...shared,
        uDim: u(color("dim")),
        uStar: u(color("star")),
        uGlow: u(color("glow")),
      },
      vertexShader: /* glsl */ `
          uniform vec3 uLight; uniform float uScale; uniform float uDpr; uniform float uBands;
          attribute float aSeed;
          varying float vLit; varying float vSeed;
          void main() {
            vec3 n = normalize(mat3(modelMatrix) * position);
            vLit = clamp(dot(n, uLight), 0.0, 1.0);
            // Zones and belts, their edges wavy.
            if (uBands > 0.0) {
              float y = normalize(position).y;
              vLit *= 0.45 + 0.55 * smoothstep(-0.4, 0.6, sin(y * uBands + sin(y * uBands * 2.7 + aSeed) * 0.5));
            }
            vSeed = aSeed;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = (1.0 + 1.8 * vLit) * uScale * uDpr;
          }
        `,
      fragmentShader: /* glsl */ `
          uniform vec3 uDim; uniform vec3 uStar; uniform vec3 uGlow;
          varying float vLit; varying float vSeed;
          void main() {
            vec3 c = mix(uDim, uStar, vLit);
            if (vSeed > 0.95) c = mix(uGlow * 0.6, uGlow, vLit);
            gl_FragColor = vec4(c, 0.18 + 0.82 * vLit);
            #include <colorspace_fragment>
          }
        `,
      transparent: true,
    })
    const sphere = new Points(sphereGeo, sphereMaterial)
    tilt.add(sphere)

    // The moon: a small planet of points, with its own dark body, on an orbit in the planet's plane.
    const moon = new Group()
    if (def.moon) {
      const n = Math.round(NS * def.moon.radius * def.moon.radius * 1.6) + 120
      const geo = new BufferGeometry()
      geo.setAttribute("position", new BufferAttribute(fibonacci(n), 3))
      geo.setAttribute(
        "aSeed",
        new BufferAttribute(Float32Array.from({ length: n }, rand), 1)
      )
      moon.add(
        new Mesh(
          new SphereGeometry(0.975, 32, 24),
          new MeshBasicMaterial({ color: color("bg") })
        )
      )
      moon.add(new Points(geo, sphereMaterial))
      moon.scale.setScalar(def.moon.radius)
      tilt.add(moon)
    }

    const r = new Float32Array(NR)
    const a = new Float32Array(NR)
    const seed = new Float32Array(NR)
    for (let i = 0; i < NR; i++) {
      let rr = RING_IN + (RING_OUT - RING_IN) * Math.pow(rand(), 0.8)
      while (gaps.some(([from, to]) => rr >= from && rr <= to))
        rr = RING_IN + (RING_OUT - RING_IN) * Math.pow(rand(), 0.8)
      r[i] = rr
      a[i] = rand() * Math.PI * 2
      seed[i] = rand()
    }
    const ringGeo = new BufferGeometry()
    ringGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(NR * 3), 3)
    )
    ringGeo.setAttribute("aR", new BufferAttribute(r, 1))
    ringGeo.setAttribute("aA", new BufferAttribute(a, 1))
    ringGeo.setAttribute("aSeed", new BufferAttribute(seed, 1))
    const ring = new Points(
      ringGeo,
      new ShaderMaterial({
        uniforms: {
          ...shared,
          uLine: u(color("line")),
          uLabel: u(color("label")),
          uGlow: u(color("glow")),
        },
        vertexShader: /* glsl */ `
          uniform vec3 uLight; uniform float uScale; uniform float uDpr; uniform float uTime;
          attribute float aR; attribute float aA; attribute float aSeed;
          varying float vSeed; varying float vShade;
          void main() {
            float ang = aA + uTime * 0.35 / pow(aR, 1.5);
            vec3 p = vec3(cos(ang) * aR, (aSeed - 0.5) * 0.025, sin(ang) * aR);
            vec3 w = (modelMatrix * vec4(p, 1.0)).xyz;
            float along = dot(w, uLight);
            float perp = length(w - along * uLight);
            vShade = (along < 0.0 && perp < 1.0) ? 0.25 : 1.0;
            vSeed = aSeed;
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
            gl_PointSize = (1.0 + step(0.7, aSeed) * 0.8) * uScale * uDpr;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uLine; uniform vec3 uLabel; uniform vec3 uGlow;
          varying float vSeed; varying float vShade;
          void main() {
            vec3 c = mix(uLine, uLabel, vSeed);
            if (vSeed > 0.9) c = uGlow;
            gl_FragColor = vec4(c, (0.35 + 0.65 * vSeed) * vShade);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
      })
    )
    if (def.ring) tilt.add(ring)

    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, def.extent, def.fill)
        shared.uScale.value = pointScale(s)
        shared.uDpr.value = s.dpr
      },
      frame({ t, pointer }) {
        shared.uTime.value = t
        sphere.rotation.y = t * 0.05
        if (def.moon) {
          const a = t * def.moon.speed + 2.2
          moon.position.set(
            Math.cos(a) * def.moon.orbit,
            0,
            Math.sin(a) * def.moon.orbit
          )
          moon.rotation.y = t * 0.1
        }
        steer(light, pointer, 0.7)
        lean(pivot, pointer)
      },
    }
  },
})

export default particlePlanet({
  tilt: [0.38, 0.32],
  ring: { inner: 1.4, outer: 2.3, gaps: [[1.8, 1.9]] },
  extent: 2.35,
  fill: 0.94,
})
