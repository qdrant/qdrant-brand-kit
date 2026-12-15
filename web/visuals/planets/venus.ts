import {
  type Color,
  Group,
  Mesh,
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
  lean,
  planetCamera,
  steer,
  u,
} from "./kit"

// Venus, haze (PL-07): a planet wrapped in thick, swirling cloud, the fbm domain-warped so the clouds curl and drift,
// in pale neutrals and a soft violet, with a wide soft atmosphere. From the cloud-banded Venus in the references. The
// pointer stirs the clouds: they swirl faster around it while it's over the planet.
// `hazePlanet` draws the same look for any clouded planet (the Haze tab's family, design lead, 2026-12-11): its
// tones, the clouds' stretch and curl, and its atmosphere.

export type HazePlanet = {
  // The clouds' pale tone, their middle tone, and the tint in their hollows (with how much of it).
  tones: (ctx: StageContext) => [Color, Color, Color]
  tint?: number
  // The atmosphere's color, how far it reaches and how strong it is.
  halo: (ctx: StageContext) => Color
  haloSize?: [number, number]
  // The clouds' scale on each axis (a larger y makes thinner bands), how much they curl, and how fast they drift.
  stretch?: [number, number, number]
  curl?: number
  speed?: number
  extent: number
  fill: number
}

export const hazePlanet = (def: HazePlanet): ThreeScene => ({
  build(ctx) {
    const { color } = ctx
    const [pale, mid, tint] = def.tones(ctx)
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const light = new Vector3()

    scene.add(halo(def.halo(ctx), light, ...(def.haloSize ?? [0.45, 0.45])))

    const uniforms = {
      uLight: u(light),
      uTime: u(0),
      uStir: u(0),
      uPale: u(pale),
      uMid: u(mid),
      uViolet: u(tint),
      uTint: u(def.tint ?? 0.35),
      uStretch: u(new Vector3(...(def.stretch ?? [0.9, 2.6, 0.9]))),
      uCurl: u(def.curl ?? 1.4),
      uBg: u(color("bg")),
      uGlow: u(color("glow")),
    }
    const planet = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uTime; uniform float uStir;
          uniform vec3 uPale; uniform vec3 uMid; uniform vec3 uViolet; uniform vec3 uBg; uniform vec3 uGlow;
          uniform float uTint; uniform vec3 uStretch; uniform float uCurl;
          varying vec3 vP; varying vec3 vN;
          void main() {
            vec3 n = normalize(vN);
            // Wide, stretched cloud bands, curled by a slow domain warp.
            vec3 p = vP * uStretch;
            float t = uTime * 0.04 * ${(def.speed ?? 1).toFixed(3)} + uStir;
            vec3 q = vec3(fbm(p + vec3(0.0, t, 0.0)), fbm(p + vec3(5.2, 1.3 - t, 2.8)), fbm(p + vec3(1.7, 9.2, t)));
            float f = fbm(p + uCurl * q + vec3(t * 0.5, 0.0, 0.0));
            vec3 c = mix(uMid, uPale, smoothstep(-0.5, 0.6, f));
            c = mix(c, uViolet, uTint * smoothstep(0.0, -0.7, f));
            float lit = clamp((dot(n, uLight) + 0.2) / 1.2, 0.0, 1.0);
            c = mix(uBg, c, pow(lit, 1.1));
            float rim = pow(1.0 - max(n.z, 0.0), 2.5);
            c = mix(c, uGlow, rim * 0.35 * lit);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }
        `,
      })
    )
    pivot.add(planet)

    let stir = 0
    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, def.extent, def.fill)
      },
      frame({ t, dt, pointer }) {
        stir += dt * pointer.hover * 0.35
        uniforms.uTime.value = t
        uniforms.uStir.value = stir
        planet.rotation.y = -t * 0.02
        steer(light, pointer, 0.6)
        lean(pivot, pointer, 0.6)
      },
    }
  },
})

export default hazePlanet({
  tones: ({ color }) => [color("star"), color("label"), color("plum")],
  halo: ({ color }) => color("plum"),
  extent: 1.45,
  fill: 0.86,
})
