import {
  Group,
  Mesh,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import {
  NOISE,
  SIDE_LIGHT,
  SPHERE_VERT,
  fit,
  hue,
  lean,
  planetCamera,
  steer,
  u,
} from "./kit"

// Mars, dither (PL-04): a lit, cratered terrain dithered on a 3px grid into four steps of a warm tone, with its pale
// polar cap, like a screen print or an old terminal. From the dusty Mars in the references, drawn as pixels. The
// light follows the pointer across the planet, so the dither redraws as the terminator moves.

export default {
  build({ color, size }) {
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const light = new Vector3()

    const uniforms = {
      uLight: u(light),
      uTime: u(0),
      uCell: u(3 * size.dpr),
      uWarm: u(hue(color("bg"), "orange-500", "orange-600")),
      uStar: u(color("star")),
      uBg: u(color("bg")),
      uDim: u(color("dim")),
    }
    const planet = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uCell;
          uniform vec3 uWarm; uniform vec3 uStar; uniform vec3 uBg; uniform vec3 uDim;
          varying vec3 vP; varying vec3 vN;
          float bayer(vec2 c) {
            vec2 a = mod(c, 4.0);
            int i = int(a.x) + int(a.y) * 4;
            int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
            return (float(m[i]) + 0.5) / 16.0;
          }
          void main() {
            vec3 n = normalize(vN);
            float terrain = fbm(vP * 2.4) * 0.5 + 0.5;
            float craters = smoothstep(0.55, 0.75, fbm(vP * 7.0 + 3.0) * 0.5 + 0.5);
            float albedo = 0.35 + 0.65 * terrain - 0.25 * craters;
            float cap = smoothstep(0.82, 0.9, vP.y + fbm(vP * 4.0) * 0.05);
            float lit = clamp(dot(n, uLight), 0.0, 1.0);
            float shade = clamp(lit * mix(albedo, 1.0, cap), 0.0, 1.0);
            vec2 cell = floor(gl_FragCoord.xy / uCell);
            float q = shade * 3.0;
            float level = floor(q) + step(bayer(cell), fract(q));
            vec3 c = mix(uBg, uWarm, 0.08);
            if (level >= 1.0) c = uWarm * 0.3;
            if (level >= 2.0) c = uWarm * 0.62;
            if (level >= 3.0) c = mix(uWarm, uStar, cap * 0.9);
            // The disc's edge, a hairline, so the night side still reads as a planet.
            float edge = smoothstep(0.12, 0.0, n.z);
            c = mix(c, uDim, edge * 0.5 * step(level, 0.5));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }
        `,
      })
    )
    pivot.add(planet)

    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, 1.05, 0.8)
        uniforms.uCell.value = 3 * s.dpr
      },
      frame({ t, pointer }) {
        uniforms.uTime.value = t
        planet.rotation.y = t * 0.06
        steer(light, pointer, 1.3, SIDE_LIGHT)
        lean(pivot, pointer, 0.6)
      },
    }
  },
} satisfies ThreeScene
