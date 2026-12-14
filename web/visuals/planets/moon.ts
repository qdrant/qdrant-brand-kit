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
  lean,
  planetCamera,
  steer,
  u,
} from "./kit"

// The Moon, LEDs (PL-05): the Moon on the website's LED wall, the footer's and the band's square LEDs on a 6px pitch,
// each lit by the Moon's light and its maria and craters, 2px when lit and 1px in the dark, so the night side is the
// faint wall itself. From the grainy black-and-white moons in the references. The light follows the pointer, a sun you
// move across its face.

export default {
  build({ color, size }) {
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const light = new Vector3()

    const uniforms = {
      uLight: u(light),
      uPitch: u(6 * size.dpr),
      uDpr: u(size.dpr),
      uStar: u(color("star")),
      uDim: u(color("dim")),
      uLine: u(color("line")),
      uGlow: u(color("glow")),
    }
    const moon = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uPitch; uniform float uDpr;
          uniform vec3 uStar; uniform vec3 uDim; uniform vec3 uLine; uniform vec3 uGlow;
          varying vec3 vP; varying vec3 vN;
          void main() {
            vec2 local = mod(gl_FragCoord.xy, uPitch);
            vec3 n = normalize(vN);
            float maria = smoothstep(0.05, -0.25, fbm(vP * 1.6 + 7.0));
            float craters = fbm(vP * 9.0) * 0.5 + 0.5;
            float albedo = 0.85 - 0.35 * maria - 0.2 * smoothstep(0.6, 0.8, craters);
            float lit = clamp(dot(n, uLight), 0.0, 1.0) * albedo;
            float led = lit > 0.18 ? 2.0 : 1.0;
            if (local.x >= led * uDpr || local.y >= led * uDpr) discard;
            vec3 c = mix(uLine, uStar, smoothstep(0.1, 0.9, lit));
            float a = mix(0.35, 1.0, smoothstep(0.0, 0.25, lit));
            // A few LEDs on the terminator in indigo, where the light meets the dark.
            float edge = smoothstep(0.04, 0.0, abs(dot(n, uLight)));
            c = mix(c, uGlow, edge * 0.8);
            gl_FragColor = vec4(c, a);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
      })
    )
    pivot.add(moon)

    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, 1.05, 0.8)
        uniforms.uPitch.value = 6 * s.dpr
        uniforms.uDpr.value = s.dpr
      },
      frame({ t, pointer }) {
        moon.rotation.y = t * 0.03
        steer(light, pointer, 1.4, SIDE_LIGHT)
        lean(pivot, pointer, 0.5)
      },
    }
  },
} satisfies ThreeScene
