import {
  Color,
  DoubleSide,
  Mesh,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
  type Object3D,
} from "three"

import {
  cssColor,
  type StageContext,
  type StagePointer,
  type StageSize,
  type ThreeScene,
} from "../../patterns/explorations/three/stage"
import type { PaletteKey } from "../scene"

// The planets' shared kit (design lead, 2026-12-11, the studio's Visuals, Planets): a small collection of planets
// from our solar system, each drawn in its own technique, in the website's palette, for backgrounds, CTAs and
// supporting graphics. Every planet is a ThreeScene on the website's three.js stage
// (patterns/explorations/three/stage.tsx), so it loads three.js only when it's on the page, holds a WebGL context
// only while it's on screen, reads its colors from the --web-scene-* variables and draws one still frame for reduced
// motion. Each one leans toward the pointer and answers it in its own way.

// The light, from the upper left and a little in front, as on the vector planet.
export const LIGHT = new Vector3(-0.5, 0.62, 0.6).normalize()

// A light from the side, for a planet that shows its terminator (a crescent more than a disc).
export const SIDE_LIGHT = new Vector3(-0.9, 0.35, 0.25).normalize()

// The light, swung a little toward the pointer (x and y from -1 to 1), into `out`.
export function steer(
  out: Vector3,
  pointer: StagePointer,
  reach = 0.9,
  base = LIGHT
) {
  return out
    .set(base.x + pointer.x * reach, base.y + pointer.y * reach * 0.7, base.z)
    .normalize()
}

// A color primitive (--qd-color-<name>, for example "orange-400") that the scene palette doesn't carry: a planet's
// own hue. Pass the step for dark and the step for light; the scene's background says which theme it's on.
export function hue(bg: Color, dark: string, light: string) {
  const isLight = bg.getHSL({ h: 0, s: 0, l: 0 }).l > 0.5
  const value = getComputedStyle(document.documentElement).getPropertyValue(
    `--qd-color-${isLight ? light : dark}`
  )
  return cssColor(value.trim() || "#000")
}

// One color for a planet (design lead, 2026-12-11, the Planets page's families): the planet drawn in the steps of one
// of the three main colors, from its darkest to its palest, so it reads as that color alone, its shadows and its
// highlights included: its brightest points at the 300 step on dark, so they read as the color and not as white. The scene's background, grid and data series keep their colors. Each key the planets draw with
// is given a step, for dark and for light, near its own: the indigo keys their indigo step's place in the scale, the
// neutrals (stars, dim points, lines, labels) a step of the same lightness, so the planet keeps its shading.
export type Hue = "indigo" | "amaranth" | "teal"

const STEPS: Partial<Record<PaletteKey, [dark: number, light: number]>> = {
  star: [300, 700],
  bright: [200, 700],
  label: [400, 600],
  glow: [400, 500],
  accent: [500, 600],
  dim: [600, 400],
  line: [700, 300],
  plum: [800, 200],
  violet: [900, 100],
  haze: [950, 50],
}

export function inHue(name: Hue, planet: ThreeScene): ThreeScene {
  return {
    ...planet,
    build(ctx: StageContext) {
      const bg = ctx.color("bg")
      const color = (key: PaletteKey) => {
        const step = STEPS[key]
        return step
          ? hue(bg, `${name}-${step[0]}`, `${name}-${step[1]}`)
          : ctx.color(key)
      }
      return planet.build({ ...ctx, color })
    },
  }
}

// The planet leans toward the pointer, never more than a few degrees.
export function lean(pivot: Object3D, pointer: StagePointer, k = 1) {
  pivot.rotation.x = -pointer.y * 0.16 * k
  pivot.rotation.y = pointer.x * 0.26 * k
}

export function planetCamera(fov = 30) {
  const camera = new PerspectiveCamera(fov, 1, 0.1, 200)
  camera.position.set(0, 0, 10)
  return camera
}

// Fits a world radius (`extent`, the planet with its rings or halo) into `fill` of the frame's shorter side, its
// center `shiftY` of the frame's height off the middle.
export function fit(
  camera: PerspectiveCamera,
  size: StageSize,
  extent: number,
  fill = 0.82,
  shiftY = 0
) {
  const aspect = size.width / size.height
  const half = Math.tan((camera.fov * Math.PI) / 180 / 2)
  const dist = extent / (fill * half * Math.min(1, aspect))
  camera.position.set(0, -shiftY * 2 * dist * half, dist)
  camera.lookAt(0, -shiftY * 2 * dist * half, 0)
  camera.updateProjectionMatrix()
}

// The point size scale for a frame: 1 for a 440px tall frame.
export const pointScale = (size: StageSize) =>
  Math.min(1.6, Math.max(0.7, Math.min(size.width, size.height) / 440))

export const u = <T>(value: T) => ({ value })

// The usual vertex shader for a planet's sphere: the position on the sphere (it turns with the planet, for its
// texture) and the normal in the world (fixed, for the light).
export const SPHERE_VERT = /* glsl */ `
varying vec3 vP;
varying vec3 vN;
void main() {
  vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

// 3D simplex noise (Ashima Arts, MIT) and fbm.
export const NOISE = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * snoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
`

// A glow around the planet: a flat disc behind it, facing the camera, bright at the planet's edge and fading out
// over `reach` radii, a little stronger on the lit side.
export function halo(
  color: Color,
  light: Vector3,
  reach = 0.4,
  strength = 0.55
) {
  const s = 1 + reach
  const material = new ShaderMaterial({
    uniforms: {
      uColor: u(color),
      uLight: u(light),
      uReach: u(reach),
      uStrength: u(strength),
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uLight;
      uniform float uReach;
      uniform float uStrength;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv * 2.0 - 1.0) * (1.0 + uReach);
        float r = length(p);
        float g = r < 1.0 ? 1.0 : exp(-(r - 1.0) / (uReach * 0.32));
        float side = dot(normalize(p + 1e-5), normalize(uLight.xy + 1e-5)) * 0.5 + 0.5;
        g *= mix(0.3, 1.0, side) * (1.0 - smoothstep(1.0 + uReach * 0.85, 1.0 + uReach, r));
        gl_FragColor = vec4(uColor, g * uStrength);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    side: DoubleSide,
  })
  const mesh = new Mesh(new PlaneGeometry(2 * s, 2 * s), material)
  mesh.renderOrder = -1
  return mesh
}

// Points spread evenly over a unit sphere (a Fibonacci lattice).
export function fibonacci(n: number) {
  const out = new Float32Array(n * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * golden
    out[i * 3] = Math.cos(a) * r
    out[i * 3 + 1] = y
    out[i * 3 + 2] = Math.sin(a) * r
  }
  return out
}

// A seeded random, so a planet looks the same on every visit.
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
