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

// Neptune, rim light (PL-02): a deep blue planet mostly in shadow, its faint bands drifting, lit along its edge by a
// thin indigo rim, inside one bright hairline ring that glows where it passes in front. From the glowing-ring
// Neptunes in the references. The light swings toward the pointer, sliding the rim around the planet.
// `rimPlanet` draws the same look for any planet (the Rim light tab's family, design lead, 2026-12-11): its two tones,
// bands or a mottled surface, any number of hairline rings, and a light from the front or from behind.

export type RimPlanet = {
  // The planet's tilt, toward the viewer and about the view axis.
  tilt: [number, number]
  // Its shadow tone and its lit tone.
  tones: (ctx: StageContext) => [Color, Color]
  // The surface: latitude bands (their count across the planet) or a mottled one.
  surface: { bands: number } | { mottle: number }
  // Hairline rings, by radius, and how far their plane leans from edge-on.
  rings?: number[]
  ringLean?: number
  // The light at rest (from the upper left by default) and how sharp the rim is (higher is thinner).
  light?: Vector3
  rim?: number
  // The atmosphere's glow around the planet: how far it reaches and how strong it is.
  halo?: [number, number]
  extent: number
  fill: number
}

export const rimPlanet = (def: RimPlanet): ThreeScene => ({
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

    scene.add(halo(color("glow"), light, ...(def.halo ?? [0.35, 0.35])))
    const [deep, mid] = def.tones(ctx)
    const bands = "bands" in def.surface ? def.surface.bands : 0
    const mottle = "mottle" in def.surface ? def.surface.mottle : 0

    const uniforms = {
      uLight: u(light),
      uTime: u(0),
      uDeep: u(deep),
      uBlue: u(mid),
      uBands: u(bands),
      uMottle: u(mottle),
      uRimPow: u(def.rim ?? 3.5),
      uRim: u(color("bright")),
      uBg: u(color("bg")),
    }
    const planet = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uTime;
          uniform vec3 uDeep; uniform vec3 uBlue; uniform vec3 uRim; uniform vec3 uBg;
          uniform float uBands; uniform float uMottle; uniform float uRimPow;
          varying vec3 vP; varying vec3 vN;
          void main() {
            vec3 n = normalize(vN);
            float lit = clamp((dot(n, uLight) + 0.15) / 1.15, 0.0, 1.0);
            float bands = uMottle > 0.0
              ? fbm(vP * uMottle + vec3(uTime * 0.01, 0.0, 0.0))
              : fbm(vec3(vP.y * uBands, vP.x * 0.8 + uTime * 0.03, vP.z * 0.8));
            vec3 base = mix(uDeep, uBlue, 0.45 + bands * 0.25);
            vec3 c = mix(uBg, base, pow(lit, 1.4));
            float rim = pow(1.0 - max(n.z, 0.0), uRimPow);
            float rimSide = smoothstep(-0.3, 0.7, dot(normalize(n.xy + 1e-5), normalize(uLight.xy + 1e-5)));
            c += uRim * rim * (0.25 + 0.9 * rimSide);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }
        `,
      })
    )
    tilt.add(planet)

    // The ring: a bright hairline with a soft glow around it, brighter toward the front and the light.
    for (const R of def.rings ?? []) {
      const ring = new Mesh(
        new RingGeometry(R - 0.14, R + 0.14, 256, 1),
        new ShaderMaterial({
          uniforms: {
            uColor: u(color("bright")),
            uGlow: u(color("glow")),
            uR: u(R),
          },
          vertexShader: /* glsl */ `
          varying float vR; varying float vFront;
          void main() {
            vR = length(position.xy);
            vec3 w = (modelMatrix * vec4(position, 1.0)).xyz;
            vFront = w.z;
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
          }
        `,
          fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform vec3 uGlow; uniform float uR;
          varying float vR; varying float vFront;
          void main() {
            float d = abs(vR - uR);
            float core = exp(-pow(d / 0.006, 2.0));
            float glow = exp(-pow(d / 0.05, 2.0)) * 0.35;
            float front = 0.45 + 0.55 * smoothstep(-1.2, 1.2, vFront);
            float a = clamp(core + glow, 0.0, 1.0) * front;
            vec3 c = mix(uGlow, uColor, core / (core + glow + 1e-4));
            gl_FragColor = vec4(c, a);
            #include <colorspace_fragment>
          }
        `,
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
        })
      )
      ring.rotation.x = Math.PI / 2 - (def.ringLean ?? 0.32)
      tilt.add(ring)
    }

    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, def.extent, def.fill)
      },
      frame({ t, pointer }) {
        uniforms.uTime.value = t
        planet.rotation.y = t * 0.04
        steer(light, pointer, 1.1, def.light)
        lean(pivot, pointer)
      },
    }
  },
})

export default rimPlanet({
  tilt: [0.22, -0.45],
  tones: ({ color }) => [
    color("violet"),
    hue(color("bg"), "blue-500", "blue-400"),
  ],
  surface: { bands: 7 },
  rings: [1.62],
  extent: 1.85,
  fill: 0.92,
})
