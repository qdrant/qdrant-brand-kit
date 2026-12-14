import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import {
  NOISE,
  fibonacci,
  fit,
  lean,
  planetCamera,
  pointScale,
  steer,
  u,
} from "./kit"

// Mercury, point cloud (PL-08): a small, cratered planet scanned as a dense cloud of points, each point pushed in and
// out by the terrain and lit by the sun, like a lidar scan. Where the pointer touches the planet the points lift off
// the surface and scatter, then settle back as it moves on, as if the scan were being read. From the grey, cratered
// planets in the references.
// `scanPlanet` scans any body the same way (the Point cloud tab's family, design lead, 2026-12-11): its terrain, its
// shape, and indigo points where the terrain says so (water, ice).

export type ScanPlanet = {
  // How many points.
  points?: number
  // GLSL: given `vec3 p` (the point on the unit sphere), set `float h` (how far it's pushed out, about -0.1 to 0.1)
  // and, if it likes, `float tint` (0 to 1, how far it turns indigo). `crater(p, center, radius)` is there to use.
  terrain: string
  // GLSL for the light's slope term, from `p`; the terrain's own slope by default.
  slope?: string
  // The body's shape: its radius on each axis (an asteroid isn't round).
  shape?: [number, number, number]
  extent: number
  fill: number
}

export const scanPlanet = (def: ScanPlanet): ThreeScene => ({
  build({ color, size }) {
    const N = def.points ?? 22000
    const scene = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    scene.add(pivot)
    const body = new Group()
    pivot.add(body)
    const light = new Vector3()

    const geo = new BufferGeometry()
    geo.setAttribute("position", new BufferAttribute(fibonacci(N), 3))
    const uniforms = {
      uLight: u(light),
      uTime: u(0),
      uScale: u(1),
      uDpr: u(size.dpr),
      uHit: u(new Vector3(0, 0, 1)),
      uHover: u(0),
      uDim: u(color("line")),
      uStar: u(color("star")),
      uGlow: u(color("bright")),
      uTint: u(color("glow")),
      uShape: u(new Vector3(...(def.shape ?? [1, 1, 1]))),
    }
    const cloud = new Points(
      geo,
      new ShaderMaterial({
        uniforms,
        vertexShader: /* glsl */ `
          ${NOISE}
          uniform vec3 uLight; uniform float uTime; uniform float uScale; uniform float uDpr;
          uniform vec3 uHit; uniform float uHover; uniform vec3 uShape;
          varying float vLit; varying float vLift; varying float vTint;
          float crater(vec3 p, vec3 c, float r) {
            float d = distance(p, normalize(c)) / r;
            return d < 1.0 ? (d * d - 1.0) * 0.6 + smoothstep(0.85, 1.0, d) * 0.6 : 0.0;
          }
          float terrain(vec3 p, out float tint) {
            float h = 0.0;
            tint = 0.0;
            ${def.terrain}
            return h;
          }
          void main() {
            vec3 p = position;
            float tint;
            float h = terrain(p, tint);
            vTint = tint;
            vec3 w = normalize(mat3(modelMatrix) * p);
            // The scan lifts where the pointer touches it.
            float near = smoothstep(0.55, 0.0, distance(w, uHit)) * uHover;
            float jitter = snoise(p * 40.0 + uTime * 0.8);
            vLift = near;
            vec3 pos = p * uShape * (1.0 + h + near * (0.12 + 0.1 * jitter));
            // Light from the terrain's slope, roughly, by sampling the height a little toward the light.
            float lit = clamp(dot(w, uLight), 0.0, 1.0);
            float ignore;
            float slope = ${def.slope ?? "(terrain(p + uLight * 0.03, ignore) - h) * 160.0"};
            vLit = clamp(lit + slope * lit, 0.0, 1.0);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = (0.9 + 1.1 * vLit + near * 1.2) * uScale * uDpr;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uDim; uniform vec3 uStar; uniform vec3 uGlow; uniform vec3 uTint;
          varying float vLit; varying float vLift; varying float vTint;
          void main() {
            vec3 c = mix(uDim, uStar, vLit);
            c = mix(c, uTint, vTint * (0.35 + 0.65 * vLit));
            c = mix(c, uGlow, vLift);
            gl_FragColor = vec4(c, 0.15 + 0.85 * max(vLit, vLift));
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
      })
    )
    body.add(cloud)

    const ray = new Raycaster()
    const ndc = new Vector2()
    const sphere = new Sphere(new Vector3(), 1)
    const hit = new Vector3()
    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, def.extent, def.fill)
        uniforms.uScale.value = pointScale(s)
        uniforms.uDpr.value = s.dpr
      },
      frame({ t, pointer }) {
        uniforms.uTime.value = t
        body.rotation.y = t * 0.05
        steer(light, pointer, 0.8)
        lean(pivot, pointer, 0.5)
        pivot.updateMatrixWorld()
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
})

export default scanPlanet({
  terrain: /* glsl */ `
    h = fbm(p * 3.0) * 0.025;
    h += crater(p, vec3(0.3, 0.5, 0.8), 0.32) * 0.05;
    h += crater(p, vec3(-0.6, -0.2, 0.7), 0.22) * 0.04;
    h += crater(p, vec3(0.7, -0.5, 0.2), 0.26) * 0.045;
    h += crater(p, vec3(-0.2, 0.8, -0.4), 0.18) * 0.035;
    h += crater(p, vec3(0.1, -0.85, 0.45), 0.15) * 0.03;
  `,
  slope: "(fbm((p + uLight * 0.03) * 3.0) - fbm(p * 3.0)) * 6.0",
  extent: 1.15,
  fill: 0.78,
})
