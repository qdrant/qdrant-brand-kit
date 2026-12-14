import {
  type Color,
  DoubleSide,
  Group,
  Mesh,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three"

import type {
  StageContext,
  ThreeScene,
} from "../../patterns/explorations/three/stage"
import {
  NOISE,
  SPHERE_VERT,
  fit,
  halo,
  hue,
  lean,
  planetCamera,
  steer,
  u,
} from "./kit"

// Jupiter, bands (PL-03): a gas giant of flowing bands in muted neutrals and a warm tint, each band sliding at its
// own speed and curling into the next, with the Great Red Spot as the one key mark, in amaranth. From the
// photographic gas giants in the references, quieted to the palette. Under the pointer the bands flow faster.
// `bandPlanet` draws the same look for any gas giant (the Bands tab's family, design lead, 2026-12-11): its tint,
// how many bands, a storm or none, and a banded ring.

export type BandPlanet = {
  // The planet's tilt, toward the viewer and about the view axis.
  tilt: [number, number]
  // The belts' tint and how much of it they take (0 to 1), and how much of the plum they take.
  tint: (ctx: StageContext) => Color
  warmth?: number
  plum?: number
  // How many bands: 13 is Jupiter's.
  bands?: number
  // A storm: where it sits (longitude in radians, latitude from -1 to 1), its size and its color.
  spot?: {
    lon: number
    lat: number
    size: number
    color: (ctx: StageContext) => Color
  }
  // A flat ring of fine bands, from `inner` to `outer` planet radii.
  ring?: { inner: number; outer: number }
  extent: number
  fill: number
}

export const bandPlanet = (def: BandPlanet): ThreeScene => ({
  build(ctx) {
    const { color } = ctx
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const tilt = new Group()
    tilt.rotation.set(def.tilt[0], 0, def.tilt[1])
    pivot.add(tilt)
    const light = new Vector3()

    scene.add(halo(color("label"), light, 0.3, 0.18))

    const uniforms = {
      uLight: u(light),
      uTime: u(0),
      uFlow: u(0),
      uDark: u(color("dim")),
      uLight2: u(color("star")),
      uWarm: u(def.tint(ctx)),
      uPlum: u(color("plum")),
      uSpot: u(def.spot ? def.spot.color(ctx) : color("accent")),
      uWarmth: u(def.warmth ?? 0.45),
      uPlumth: u(def.plum ?? 0.18),
      uBands: u(def.bands ?? 13),
      uSpotAt: u(
        new Vector3(
          def.spot?.lon ?? 1.1,
          def.spot?.lat ?? -0.36,
          def.spot ? def.spot.size : 0
        )
      ),
      uBg: u(color("bg")),
    }
    const planet = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uTime; uniform float uFlow;
          uniform vec3 uDark; uniform vec3 uLight2; uniform vec3 uWarm; uniform vec3 uPlum; uniform vec3 uSpot; uniform vec3 uBg;
          uniform float uWarmth; uniform float uPlumth; uniform float uBands; uniform vec3 uSpotAt;
          varying vec3 vP; varying vec3 vN;
          void main() {
            vec3 n = normalize(vN);
            float lat = vP.y;
            float lon = atan(vP.z, vP.x);
            // Each band offset from the next, and the bands evolving (faster under the pointer).
            float shear = sin(lat * 11.0) * 0.35;
            float rxz = length(vP.xz);
            vec3 q = vec3(cos(lon + shear) * rxz, lat, sin(lon + shear) * rxz);
            float warp = fbm(q * vec3(1.6, 9.0, 1.6) + vec3(uFlow, 0.0, uFlow * 0.6));
            // Belts and zones: wide bands by latitude, their edges curled by the flow.
            float band = sin(lat * uBands + warp * 1.1 + sin(lat * uBands * 2.4) * 0.4);
            float fine = fbm(q * vec3(4.0, 40.0, 4.0)) * 0.5 + 0.5;
            vec3 c = mix(uDark, uLight2, smoothstep(-0.7, 0.7, band) * 0.7 + fine * 0.15);
            c = mix(c, uWarm, uWarmth * smoothstep(0.6, -0.6, band) * (0.6 + 0.4 * fine));
            c = mix(c, uPlum, uPlumth * smoothstep(-0.4, -1.0, band));
            // The Great Red Spot, south of the equator, swirling.
            vec2 sp = vec2((lon + shear - uSpotAt.x) * 1.0, (lat - uSpotAt.y) * 2.2) / max(uSpotAt.z, 1e-3);
            float d = length(sp);
            float spot = step(1e-3, uSpotAt.z) * smoothstep(0.24, 0.13, d) * (0.75 + 0.25 * sin(atan(sp.y, sp.x) * 3.0 + d * 30.0 - uTime * 0.6));
            c = mix(c, uSpot, clamp(spot, 0.0, 1.0) * 0.85);
            float lit = clamp((dot(n, uLight) + 0.1) / 1.1, 0.0, 1.0);
            c = mix(uBg, c, pow(lit, 1.2));
            c += uLight2 * pow(1.0 - max(n.z, 0.0), 4.0) * 0.12 * lit;
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }
        `,
      })
    )
    tilt.add(planet)

    // The ring: fine bands of ice, lit evenly, in the planet's shadow behind it.
    if (def.ring) {
      const ring = new Mesh(
        new RingGeometry(def.ring.inner, def.ring.outer, 256, 8),
        new ShaderMaterial({
          uniforms: {
            uLight: u(light),
            uDark: u(color("dim")),
            uPale: u(color("star")),
            uWarm: u(def.tint(ctx)),
          },
          vertexShader: /* glsl */ `
            varying float vR; varying vec3 vW;
            void main() {
              vR = length(position.xy);
              vW = (modelMatrix * vec4(position, 1.0)).xyz;
              gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            ${NOISE}
            uniform vec3 uLight; uniform vec3 uDark; uniform vec3 uPale; uniform vec3 uWarm;
            varying float vR; varying vec3 vW;
            void main() {
              float fine = snoise(vec3(vR * 40.0, 0.0, 0.0)) * 0.5 + 0.5;
              float gap = smoothstep(0.02, 0.0, abs(vR - ${(def.ring?.inner ?? 0) * 0.35 + (def.ring?.outer ?? 0) * 0.65}));
              float a = (0.25 + 0.6 * fine) * (1.0 - gap);
              float along = dot(vW, uLight);
              float shade = (along < 0.0 && length(vW - along * uLight) < 1.0) ? 0.2 : 1.0;
              vec3 c = mix(uDark, mix(uPale, uWarm, 0.25), fine) * shade;
              gl_FragColor = vec4(c, a);
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
        })
      )
      ring.rotation.x = -Math.PI / 2
      tilt.add(ring)
    }

    let flow = 0
    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, def.extent, def.fill)
      },
      frame({ t, dt, pointer }) {
        flow += dt * (0.04 + pointer.hover * 0.22)
        uniforms.uTime.value = t
        uniforms.uFlow.value = flow
        planet.rotation.y = t * 0.03
        steer(light, pointer, 0.5)
        lean(pivot, pointer)
      },
    }
  },
})

export default bandPlanet({
  tilt: [0.12, 0.05],
  tint: ({ color }) => hue(color("bg"), "orange-300", "orange-400"),
  spot: {
    lon: 1.1,
    lat: -0.36,
    size: 1,
    color: ({ color }) => color("accent"),
  },
  extent: 1.3,
  fill: 0.84,
})
