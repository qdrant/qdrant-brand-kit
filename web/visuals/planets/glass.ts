import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  EdgesGeometry,
  FrontSide,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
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
  steer,
  u,
} from "./kit"

// Earth's core, glass (PL-11): a planet as a glass sphere, like the radar chart's glass cube on the home pages: a
// clear shell with a bright edge and two highlights, and inside it the planet's layers, an indigo point-cloud mantle
// around a faceted inner core. From the holographic, pastel planets in the references, as a cutaway. Under the
// pointer the shell catches the light where it points and the core spins up and glows.

const NM = 2600

export default {
  build({ color, size }) {
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const light = new Vector3()

    scene.add(halo(color("glow"), light, 0.3, 0.22))

    // The core: a faceted icosahedron, its edges in light indigo.
    const core = new Group()
    pivot.add(core)
    const ico = new IcosahedronGeometry(0.32, 1)
    const coreFill = new Mesh(
      ico,
      new ShaderMaterial({
        uniforms: {
          uLight: u(light),
          uColor: u(color("violet")),
          uGlow: u(color("glow")),
          uHot: u(0),
        },
        vertexShader: /* glsl */ `
          varying vec3 vW;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uLight; uniform vec3 uColor; uniform vec3 uGlow; uniform float uHot;
          varying vec3 vW;
          void main() {
            // Flat facets: the face's normal, from the screen-space derivatives.
            vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
            float lit = clamp(dot(n, uLight) * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uColor, uGlow, lit * (0.4 + 0.5 * uHot)), 1.0);
            #include <colorspace_fragment>
          }
        `,
      })
    )
    core.add(coreFill)
    const coreEdges = new LineSegments(
      new EdgesGeometry(ico),
      new LineBasicMaterial({
        color: color("bright"),
        transparent: true,
        opacity: 0.9,
      })
    )
    coreEdges.scale.setScalar(1.002)
    core.add(coreEdges)

    // The mantle: points between the core and the shell, in indigo.
    const pts = fibonacci(NM)
    const radii = new Float32Array(NM)
    for (let i = 0; i < NM; i++) radii[i] = 0.42 + ((i * 0.61803) % 1) * 0.42
    const mantleGeo = new BufferGeometry()
    mantleGeo.setAttribute("position", new BufferAttribute(pts, 3))
    mantleGeo.setAttribute("aR", new BufferAttribute(radii, 1))
    const shared = { uScale: u(1), uDpr: u(size.dpr), uHot: u(0), uTime: u(0) }
    const mantle = new Points(
      mantleGeo,
      new ShaderMaterial({
        uniforms: {
          ...shared,
          uGlow: u(color("glow")),
          uLine: u(color("line")),
        },
        vertexShader: /* glsl */ `
          uniform float uScale; uniform float uDpr; uniform float uHot; uniform float uTime;
          attribute float aR;
          varying float vDepth; varying float vR;
          void main() {
            float r = aR * (1.0 + uHot * 0.05 * sin(uTime * 2.0 + aR * 20.0));
            vec4 mv = modelViewMatrix * vec4(position * r, 1.0);
            vDepth = clamp((mv.z + 11.0) / 2.0, 0.0, 1.0);
            vR = aR;
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.9 + 0.8 * vDepth) * uScale * uDpr;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uGlow; uniform vec3 uLine; uniform float uHot;
          varying float vDepth; varying float vR;
          void main() {
            vec3 c = mix(uLine, uGlow, smoothstep(0.85, 0.45, vR) * (0.6 + 0.4 * uHot));
            gl_FragColor = vec4(c, 0.25 + 0.6 * vDepth);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
      })
    )
    pivot.add(mantle)

    // The glass shell: the back face faint, the front face clear with a bright fresnel edge and highlights.
    const glass = (
      side: typeof FrontSide | typeof BackSide,
      strength: number
    ) =>
      new ShaderMaterial({
        uniforms: {
          uLight: u(light),
          uEdge: u(color("star")),
          uTint: u(color("glow")),
          uStrength: u(strength),
        },
        vertexShader: /* glsl */ `
          varying vec3 vN; varying vec3 vV;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vN = normalize(mat3(modelMatrix) * normal);
            vV = normalize(cameraPosition - w.xyz);
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uLight; uniform vec3 uEdge; uniform vec3 uTint; uniform float uStrength;
          varying vec3 vN; varying vec3 vV;
          void main() {
            vec3 n = normalize(vN);
            if (!gl_FrontFacing) n = -n;
            float f = pow(1.0 - abs(dot(n, vV)), 3.0);
            vec3 h = normalize(uLight + vV);
            float spec = pow(max(dot(n, h), 0.0), 120.0);
            vec3 h2 = normalize(vec3(-uLight.x, -uLight.y * 0.6, uLight.z) + vV);
            float spec2 = pow(max(dot(n, h2), 0.0), 300.0) * 0.5;
            vec3 c = mix(uTint, uEdge, f);
            float a = (f * 0.85 + 0.04) * uStrength + (spec + spec2);
            gl_FragColor = vec4(c + (spec + spec2), clamp(a, 0.0, 1.0));
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        side,
      })
    const shellGeo = new SphereGeometry(1, 96, 64)
    pivot.add(new Mesh(shellGeo, glass(BackSide, 0.35)))
    pivot.add(new Mesh(shellGeo, glass(FrontSide, 1)))

    // A hairline equator, inside the glass.
    const eq = new Float32Array(256 * 3)
    for (let i = 0; i < 256; i++) {
      eq[i * 3] = Math.cos((i / 256) * Math.PI * 2) * 0.995
      eq[i * 3 + 2] = Math.sin((i / 256) * Math.PI * 2) * 0.995
    }
    const eqGeo = new BufferGeometry()
    eqGeo.setAttribute("position", new BufferAttribute(eq, 3))
    const equator = new LineSegments(
      eqGeo,
      new LineBasicMaterial({
        color: color("glow"),
        transparent: true,
        opacity: 0.5,
        blending: AdditiveBlending,
      })
    )
    equator.rotation.set(0.35, 0, 0.2)
    pivot.add(equator)

    let spin = 0
    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, 1.3, 0.84)
        shared.uScale.value = pointScale(s)
        shared.uDpr.value = s.dpr
      },
      frame({ t, dt, pointer }) {
        spin += dt * (0.25 + pointer.hover * 1.4)
        shared.uTime.value = t
        shared.uHot.value = pointer.hover
        ;(coreFill.material as ShaderMaterial).uniforms.uHot!.value =
          pointer.hover
        core.rotation.set(spin * 0.6, spin, 0)
        mantle.rotation.y = t * 0.08
        steer(light, pointer, 1.2)
        lean(pivot, pointer, 0.8)
      },
    }
  },
} satisfies ThreeScene
