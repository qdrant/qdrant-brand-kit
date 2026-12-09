import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  Vector3,
  type Color,
  type Euler,
  type Group,
  type OrthographicCamera,
} from "three"

import { fitOrtho } from "./graphic-kit"
import type { StageBuild, StageSize, StageTick } from "./stage"

// What the illustrative Graphics share (marketing designer, 2026-11-30): the "Why Qdrant?" ideas drawn as pictures,
// not diagrams, with no numbers or labels, in the brand's main element, the hexagon. Performance, as for every scene
// here (graphic-kit.ts, stage.tsx):
// - hexagons are one InstancedMesh, their places written once; threads are one LineSegments;
// - what moves is a group's rotation (one matrix) or a uniform: a light that runs along the threads or through the
//   hexagons in order (aPulse), all in the shaders;
// - a slow drift draws at 30 fps at most (the Pattern Motion Recommendations), and nothing while the tab is hidden or
//   the scene is off screen (the stage).

// ---- Hexagons -----------------------------------------------------------------------------------------------------

// tone: 0 quiet, 1 bright, 2 the accent (the one key result), 3 faint. pulse: where it sits in the light's run (0 to 1),
// or none. tilt: a turn of its own (a hexagon stands on the xz plane by default, a point up).
export type HexSpec = { at: Vector3; r: number; h: number; tone?: 0 | 1 | 2 | 3; pulse?: number; tilt?: Euler }

const HEX_VS = /* glsl */ `
  attribute float aTone; attribute float aPulse;
  uniform float u_t; uniform float u_speed; uniform float u_still;
  varying float vShade; varying float vTone; varying float vPulse;
  void main() {
    // Lit from above: the top face full, the sides a step and two steps down, so the tiles read as solids.
    vShade = normal.y > .5 ? 1. : normal.y < -.5 ? .5 : mix(.6, .8, abs(normal.x));
    vTone = aTone;
    float p = aPulse < 0. ? 1. : fract(u_t * u_speed - aPulse);
    vPulse = aPulse < 0. ? 0. : (exp(-p * p * 60.) + exp(-(1. - p) * (1. - p) * 600.)) * (1. - u_still);
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
  }`
const HEX_FS = /* glsl */ `
  uniform vec3 u_quiet; uniform vec3 u_bright; uniform vec3 u_accent; uniform vec3 u_faint;
  varying float vShade; varying float vTone; varying float vPulse;
  void main() {
    vec3 c = vTone < .5 ? u_quiet : vTone < 1.5 ? u_bright : vTone < 2.5 ? u_accent : u_faint;
    c = mix(c, u_bright, clamp(vPulse, 0., 1.) * .85);
    gl_FragColor = vec4(c * vShade, 1.);
  }`

export type Shared = { u_t: { value: number }; u_speed: { value: number }; u_still: { value: number } }
export const shared = (speed: number): Shared => ({
  u_t: { value: 0 },
  u_speed: { value: speed },
  u_still: { value: 0 },
})

export function hexes(
  list: HexSpec[],
  colors: { quiet: Color; bright: Color; accent: Color; faint: Color },
  shared: Shared
) {
  // A hexagonal prism, a point toward +z, 1 across its corners and 1 tall.
  const geo = new CylinderGeometry(1, 1, 1, 6, 1)
  geo.rotateY(Math.PI / 6)
  geo.setAttribute("aTone", new InstancedBufferAttribute(new Float32Array(list.map((h) => h.tone ?? 0)), 1))
  geo.setAttribute("aPulse", new InstancedBufferAttribute(new Float32Array(list.map((h) => h.pulse ?? -1)), 1))
  const mesh = new InstancedMesh(
    geo,
    new ShaderMaterial({
      uniforms: {
        ...shared,
        u_quiet: { value: colors.quiet },
        u_bright: { value: colors.bright },
        u_accent: { value: colors.accent },
        u_faint: { value: colors.faint },
      },
      vertexShader: HEX_VS,
      fragmentShader: HEX_FS,
    }),
    list.length
  )
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3()
  list.forEach((h, i) => {
    q.identity()
    if (h.tilt) q.setFromEuler(h.tilt)
    // Standing on its base: lifted by half its height (along its own axis).
    const up = new Vector3(0, h.h / 2, 0).applyQuaternion(q)
    m.compose(h.at.clone().add(up), q, s.set(h.r, h.h, h.r))
    mesh.setMatrixAt(i, m)
  })
  mesh.instanceMatrix.needsUpdate = true
  mesh.frustumCulled = false
  return mesh
}

// ---- Boxes ------------------------------------------------------------------------------------------------------

// Rectangular solids standing on the xz plane, with the hexagons' tones, light and pulse (2026-12-01: the hero
// illustrations' die, cells and vector bars). One InstancedMesh.
export type BoxSpec = { at: Vector3; w: number; d: number; h: number; tone?: 0 | 1 | 2 | 3; pulse?: number }

export function boxes(
  list: BoxSpec[],
  colors: { quiet: Color; bright: Color; accent: Color; faint: Color },
  shared: Shared
) {
  const geo = new BoxGeometry(1, 1, 1)
  geo.setAttribute("aTone", new InstancedBufferAttribute(new Float32Array(list.map((b) => b.tone ?? 0)), 1))
  geo.setAttribute("aPulse", new InstancedBufferAttribute(new Float32Array(list.map((b) => b.pulse ?? -1)), 1))
  const mesh = new InstancedMesh(
    geo,
    new ShaderMaterial({
      uniforms: {
        ...shared,
        u_quiet: { value: colors.quiet },
        u_bright: { value: colors.bright },
        u_accent: { value: colors.accent },
        u_faint: { value: colors.faint },
      },
      vertexShader: HEX_VS,
      fragmentShader: HEX_FS,
    }),
    list.length
  )
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3()
  list.forEach((b, i) => {
    m.compose(b.at.clone().add(new Vector3(0, b.h / 2, 0)), q, s.set(b.w, Math.max(0.001, b.h), b.d))
    mesh.setMatrixAt(i, m)
  })
  mesh.instanceMatrix.needsUpdate = true
  mesh.frustumCulled = false
  return mesh
}

// ---- Threads ------------------------------------------------------------------------------------------------------

// Curves from one point to another, faint, with a short light running along each from start to end, offset per
// thread (off, 0 to 1). One LineSegments; the light is in the fragment shader.
export type ThreadSpec = { from: Vector3; to: Vector3; out: Vector3; in: Vector3; off?: number; hot?: boolean }

const THREAD_VS = /* glsl */ `
  attribute float aT; attribute float aOff; attribute float aHot;
  varying float vT; varying float vOff; varying float vHot;
  void main() {
    vT = aT; vOff = aOff; vHot = aHot;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const THREAD_FS = /* glsl */ `
  uniform vec3 u_glow; uniform vec3 u_bright; uniform float u_t; uniform float u_speed; uniform float u_still;
  varying float vT; varying float vOff; varying float vHot;
  void main() {
    // The light: a short head where the run is, with a fading tail behind it.
    float d = fract(u_t * u_speed - vOff) * 1.25 - vT;
    float w = (1. - u_still) * smoothstep(-.02, 0., d) * (1. - smoothstep(0., .18, d));
    float base = mix(.4, .6, vHot);
    gl_FragColor = vec4(mix(u_glow, u_bright, max(w, vHot * .6)), base + (1. - base) * w);
  }`

export function threads(list: ThreadSpec[], glow: Color, bright: Color, shared: Shared, steps = 24) {
  const n = list.length * steps * 2
  const pos = new Float32Array(n * 3)
  const t = new Float32Array(n)
  const off = new Float32Array(n)
  const hot = new Float32Array(n)
  const p1 = new Vector3()
  const p2 = new Vector3()
  const q = new Vector3()
  const at = (s: ThreadSpec, u: number) => {
    const v = 1 - u
    return q
      .copy(s.from)
      .multiplyScalar(v * v * v)
      .addScaledVector(p1, 3 * v * v * u)
      .addScaledVector(p2, 3 * v * u * u)
      .addScaledVector(s.to, u * u * u)
  }
  let k = 0
  for (const s of list) {
    p1.copy(s.from).add(s.out)
    p2.copy(s.to).add(s.in)
    for (let i = 0; i < steps; i++)
      for (const u of [i / steps, (i + 1) / steps]) {
        at(s, u).toArray(pos, k * 3)
        t[k] = u
        off[k] = s.off ?? 0
        hot[k] = s.hot ? 1 : 0
        k++
      }
  }
  const geo = new BufferGeometry()
  geo.setAttribute("position", new BufferAttribute(pos, 3))
  geo.setAttribute("aT", new BufferAttribute(t, 1))
  geo.setAttribute("aOff", new BufferAttribute(off, 1))
  geo.setAttribute("aHot", new BufferAttribute(hot, 1))
  const line = new LineSegments(
    geo,
    new ShaderMaterial({
      uniforms: { ...shared, u_glow: { value: glow }, u_bright: { value: bright } },
      vertexShader: THREAD_VS,
      fragmentShader: THREAD_FS,
      transparent: true,
      depthWrite: false,
    })
  )
  line.frustumCulled = false
  return line
}

// ---- Rings and polylines ------------------------------------------------------------------------------------------

// Hairlines: circles in the xz plane (an orbit) and open paths, all in one LineSegments.
export function hairlines(circles: { center: Vector3; r: number }[], paths: Vector3[][], color: Color, opacity = 0.7) {
  const points: Vector3[] = []
  for (const { center, r } of circles) {
    const steps = 96
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const b = ((i + 1) / steps) * Math.PI * 2
      points.push(
        new Vector3(center.x + Math.cos(a) * r, center.y, center.z + Math.sin(a) * r),
        new Vector3(center.x + Math.cos(b) * r, center.y, center.z + Math.sin(b) * r)
      )
    }
  }
  for (const path of paths) for (let i = 0; i < path.length - 1; i++) points.push(path[i]!, path[i + 1]!)
  const line = new LineSegments(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
  )
  line.frustumCulled = false
  return line
}

// Points around circles in the xz plane, at the given heights: the extent of something round (a box around it would
// leave the card's corners empty and draw it small).
export function around(circles: { center: Vector3; r: number }[], heights: number[], steps = 24) {
  return circles.flatMap(({ center, r }) =>
    Array.from({ length: steps }, (_, i) => (i / steps) * Math.PI * 2).flatMap((a) =>
      heights.map((h) => new Vector3(center.x + Math.cos(a) * r, center.y + h, center.z + Math.sin(a) * r))
    )
  )
}

// ---- Time -------------------------------------------------------------------------------------------------------

// A slow drift at fps frames a second at most: true when it's time to draw again.
export function every(fps = 30) {
  let last = -Infinity
  return (t: number) => {
    if (t - last < 1 / fps - 1e-3) return false
    last = t
    return true
  }
}

// The view and the time every illustration shares: the scene fitted to the card (margins as the other Graphics, room
// at the bottom for a card's own name), a slow sway of its own (sway(t), radians about the vertical) plus a lean
// toward the pointer, the uniforms' time, 30 fps at most, and one still frame for reduced motion (the lights off).
export function illustrationView(
  world: Group,
  camera: OrthographicCamera,
  extent: Vector3[],
  size: StageSize,
  shared: Shared,
  sway: (t: number) => number = () => 0,
  // tight: a section's visual, with no card name under it, so only a small margin all round (2026-12-01).
  tight = false
): Pick<StageBuild, "resize" | "frame"> {
  const margins = (h: number) =>
    tight
      ? { top: 12, right: 12, bottom: 12, left: 12 }
      : { top: 20, right: 18, bottom: Math.min(64, h * 0.16) + 4, left: 18 }
  fitOrtho(camera, extent, size, margins(size.height), 1.05)
  const tick = every(30)
  let dirty = true
  return {
    resize(s) {
      fitOrtho(camera, extent, s, margins(s.height), 1.05)
      dirty = true
    },
    frame({ t, still, pointer }: StageTick) {
      if (!still && !tick(t) && !dirty) return false
      dirty = false
      shared.u_still.value = still ? 1 : 0
      shared.u_t.value = t
      world.rotation.set(-pointer.y * 0.05, sway(still ? 0 : t) + pointer.x * 0.1, 0)
      world.updateMatrixWorld()
      return true
    },
  }
}
