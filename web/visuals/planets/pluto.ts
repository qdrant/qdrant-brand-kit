import {
  Group,
  Mesh,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import { NOISE, SPHERE_VERT, fit, lean, planetCamera, steer, u } from "./kit"

// Pluto, contours (PL-10): the dwarf planet as an engraved relief map, its terrain drawn only as hairline isolines,
// denser on the lit side, with the pale heart of its plain. From the engraved, line-drawn planets in the references.
// The pointer sets the "sea level": the one contour at that height is drawn in indigo, and moves up and down the
// relief as the pointer moves up and down the frame.

export default {
  build({ color }) {
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const light = new Vector3()

    const uniforms = {
      uLight: u(light),
      uLevel: u(0),
      uLine: u(color("label")),
      uStar: u(color("star")),
      uGlow: u(color("bright")),
      uBg: u(color("bg")),
      uDim: u(color("line")),
    }
    const planet = new Mesh(
      new SphereGeometry(1, 160, 120),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uLevel;
          uniform vec3 uLine; uniform vec3 uStar; uniform vec3 uGlow; uniform vec3 uBg; uniform vec3 uDim;
          varying vec3 vP; varying vec3 vN;
          void main() {
            vec3 n = normalize(vN);
            float h = fbm(vP * 1.7) * 0.9;
            // The heart: a smooth, low plain.
            float heart = smoothstep(0.55, 0.2, distance(vP, normalize(vec3(0.35, -0.05, 0.95))));
            h = mix(h, -0.25 + fbm(vP * 6.0) * 0.03, heart * 0.85);
            float steps = 11.0;
            float x = h * steps;
            float w = fwidth(x);
            float iso = 1.0 - smoothstep(0.0, w * 1.2, abs(fract(x - 0.5) - 0.5));
            float level = 1.0 - smoothstep(0.0, w * 1.6, abs(x - uLevel * steps));
            float lit = clamp((dot(n, uLight) + 0.05) / 1.05, 0.0, 1.0);
            vec3 c = mix(uBg, uDim, 0.12 + 0.25 * heart * lit);
            c = mix(c, mix(uDim, uStar, lit * 0.85), iso * (0.15 + 0.85 * lit * lit));
            c = mix(c, uGlow, level);
            // The disc's edge, a hairline.
            c = mix(c, uLine, (1.0 - smoothstep(0.0, 0.06, n.z)) * 0.6);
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
      },
      frame({ t, pointer }) {
        uniforms.uLevel.value =
          pointer.y * 0.45 + Math.sin(t * 0.3) * 0.08 * (1 - pointer.hover)
        planet.rotation.y = t * 0.04
        steer(light, pointer, 0.6)
        lean(pivot, pointer, 0.6)
      },
    }
  },
} satisfies ThreeScene
