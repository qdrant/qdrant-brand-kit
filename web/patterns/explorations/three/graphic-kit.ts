import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  ShaderMaterial,
  Vector3,
  type Camera,
  type Color,
  type Object3D,
  type WebGLRenderer,
} from "three"

import type { Palette } from "../../../visuals/scene"
import type { StageSize } from "./stage"

// What the Graphics scenes share (marketing designer, 2026-11-29): the website's diagrams rebuilt in three.js, as
// surfaces (graphics.tsx). Each scene keeps to the same rules for performance:
// - its animation runs on the GPU: a run (one search, one fusion, one document) is written once into instance and
//   vertex attributes with the time each thing changes, and a frame moves one uniform (u_e, seconds into the run);
// - frame() returns false while nothing moves (a run's result holding, the pointer still), so the stage skips the
//   render;
// - labels are a few HTML elements over the canvas, written only when their text or position changes, their widths
//   read once per text;
// - bars are one InstancedMesh and arcs one LineSegments, whatever their number; a bar can be hot for a window of
//   time and an arc can fade out, all in the shaders.

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

// ---- The view --------------------------------------------------------------------------------------------------------

// An orthographic camera turned yaw about the vertical and looking down pitch, the website's diagram view.
export function isoCamera(yaw: number, pitch: number) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, -50, 50)
  camera.position
    .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    .multiplyScalar(10)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  return camera
}

export type Margins = { top: number; right: number; bottom: number; left: number }

// Fits points (the scene's extent) between margins, in CSS pixels, with some slack for the pointer's lean.
export function fitOrtho(camera: OrthographicCamera, points: Vector3[], s: StageSize, m: Margins, slack = 1.05) {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  const v = new Vector3()
  for (const p of points) {
    v.copy(p).applyMatrix4(camera.matrixWorldInverse)
    minX = Math.min(minX, v.x)
    maxX = Math.max(maxX, v.x)
    minY = Math.min(minY, v.y)
    maxY = Math.max(maxY, v.y)
  }
  const availW = Math.max(40, s.width - m.left - m.right)
  const availH = Math.max(40, s.height - m.top - m.bottom)
  const unit = Math.max(((maxX - minX) * slack) / availW, ((maxY - minY) * slack) / availH)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  camera.left = cx - unit * (m.left + availW / 2)
  camera.right = camera.left + unit * s.width
  camera.top = cy + unit * (m.top + availH / 2)
  camera.bottom = camera.top - unit * s.height
  camera.updateProjectionMatrix()
}

// ---- Labels ----------------------------------------------------------------------------------------------------------

export function labels(renderer: WebGLRenderer, p: Palette) {
  const overlay = document.createElement("div")
  overlay.style.cssText = `position:absolute;inset:0;pointer-events:none;font:500 10px/1 ${p.mono};letter-spacing:.04em;text-transform:uppercase;color:${p.label}`
  renderer.domElement.parentElement?.appendChild(overlay)
  const last = new Map<HTMLElement, string>()
  const html = new Map<HTMLElement, string>()
  const widths = new Map<HTMLElement, number>()
  const v = new Vector3()
  const kit = {
    // A result chip's look, as the diagrams draw it.
    chip: `padding:5px 7px;border-radius:4px;border:1px solid ${p.line};background:color-mix(in oklab, ${p.surface} 90%, transparent)`,
    tag(css = "", content = "") {
      const el = document.createElement("div")
      el.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;will-change:transform;opacity:0;${css}`
      overlay.appendChild(el)
      if (content) kit.text(el, content)
      return el
    },
    // Writes the element's content only when it changes.
    text(el: HTMLElement, content: string) {
      if (html.get(el) === content) return
      html.set(el, content)
      el.innerHTML = content
      widths.delete(el)
    },
    width(el: HTMLElement) {
      let w = widths.get(el)
      if (!w) widths.set(el, (w = el.offsetWidth))
      return w
    },
    place(el: HTMLElement, x: number, y: number, opacity = 1) {
      const key = `${Math.round(x)},${Math.round(y)},${opacity.toFixed(2)}`
      if (last.get(el) === key) return
      last.set(el, key)
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      el.style.opacity = opacity.toFixed(2)
    },
    // A world point on screen, in CSS pixels.
    screen(point: Vector3, object: Object3D, camera: Camera, s: StageSize) {
      v.copy(point).applyMatrix4(object.matrixWorld).project(camera)
      return [(v.x * 0.5 + 0.5) * s.width, (0.5 - v.y * 0.5) * s.height] as const
    },
    // A colored word, for a label's text.
    span: (text: string, color: string) => `<span style="color:${color}">${text}</span>`,
    dispose: () => overlay.remove(),
  }
  return kit
}

// ---- Planes ----------------------------------------------------------------------------------------------------------

// Flat rectangles in the xz plane (center, width along x, depth along z), a faint fill and a hairline outline each,
// all in one mesh and one set of lines.
export function planes(list: { center: Vector3; w: number; d: number }[], fill: Color, line: Color) {
  const fillPos: number[] = []
  const outline: Vector3[] = []
  for (const { center: c, w, d } of list) {
    const corners = [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ].map(([x, z]) => new Vector3(c.x + x!, c.y, c.z + z!))
    const [a, b, cc, dd] = corners as [Vector3, Vector3, Vector3, Vector3]
    fillPos.push(...a.toArray(), ...b.toArray(), ...cc.toArray(), ...a.toArray(), ...cc.toArray(), ...dd.toArray())
    for (let k = 0; k < 4; k++) outline.push(corners[k]!, corners[(k + 1) % 4]!)
  }
  const geo = new BufferGeometry()
  geo.setAttribute("position", new BufferAttribute(new Float32Array(fillPos), 3))
  const fills = new Mesh(
    geo,
    new MeshBasicMaterial({ color: fill, transparent: true, opacity: 0.35, depthWrite: false, side: DoubleSide })
  )
  fills.renderOrder = 0
  const lines = new LineSegments(
    new BufferGeometry().setFromPoints(outline),
    new LineBasicMaterial({ color: line, transparent: true, opacity: 0.8 })
  )
  lines.renderOrder = 1
  return [fills, lines] as const
}

// ---- Bars ------------------------------------------------------------------------------------------------------------

// Boxes standing on a plane, each rising at its own time to its height, in the base color or the hot one, and dimming
// at a time of its own. One InstancedMesh; a run writes the attributes once.
const BAR_VS = /* glsl */ `
  attribute vec3 aBase;  // where it stands
  attribute vec3 aDims;  // width, height, depth
  attribute vec2 aTime;  // when it rises (< 0: hidden), when it dims (< 0: never)
  attribute float aTone; // 0 base, 1 hot, 2 the third color (an accent mark)
  attribute vec2 aHot;   // a time window when it's hot (from, to; from < 0: none)
  uniform float u_e; uniform float u_fade;
  varying float vShade; varying float vTone; varying float vA;
  void main() {
    float rise = aTime.x < 0. ? 0. : smoothstep(aTime.x, aTime.x + .35, u_e);
    float h = max(.003, aDims.y * rise);
    vec3 p = aBase + vec3(position.x * aDims.x, (position.y + .5) * h, position.z * aDims.z);
    vShade = normal.y > .5 ? 1. : abs(normal.x) > .5 ? .74 : .58; // lit from above, so the boxes read as boxes
    float win = aHot.x < 0. ? 0. : smoothstep(aHot.x, aHot.x + .25, u_e) * (1. - smoothstep(aHot.y, aHot.y + .25, u_e));
    vTone = aTone > 1.5 ? 2. : max(aTone, win);
    float dim = aTime.y < 0. ? 0. : smoothstep(aTime.y, aTime.y + .4, u_e);
    vA = step(.0001, rise) * u_fade * (1. - .7 * dim);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`
const BAR_FS = /* glsl */ `
  uniform vec3 u_base; uniform vec3 u_hot; uniform vec3 u_alt;
  varying float vShade; varying float vTone; varying float vA;
  void main() {
    if (vA < .005) discard;
    vec3 c = vTone > 1.5 ? u_alt : mix(u_base, u_hot, vTone);
    gl_FragColor = vec4(c * vShade, vA);
  }`

// hot: always hot; hotFrom and hotTo: hot for that window only; alt: in the third color.
export type BarSpec = {
  at: Vector3
  w: number
  h: number
  d: number
  rise: number
  dim?: number
  hot?: boolean
  hotFrom?: number
  hotTo?: number
  alt?: boolean
}

export function bars(
  count: number,
  base: Color,
  hot: Color,
  shared: { u_e: { value: number }; u_fade: { value: number } },
  alt: Color = hot
) {
  const geo = new BoxGeometry(1, 1, 1)
  const aBase = new InstancedBufferAttribute(new Float32Array(count * 3), 3)
  const aDims = new InstancedBufferAttribute(new Float32Array(count * 3), 3)
  const aTime = new InstancedBufferAttribute(new Float32Array(count * 2), 2)
  const aTone = new InstancedBufferAttribute(new Float32Array(count), 1)
  const aHot = new InstancedBufferAttribute(new Float32Array(count * 2), 2)
  geo.setAttribute("aHot", aHot)
  geo.setAttribute("aBase", aBase)
  geo.setAttribute("aDims", aDims)
  geo.setAttribute("aTime", aTime)
  geo.setAttribute("aTone", aTone)
  const mesh = new InstancedMesh(
    geo,
    new ShaderMaterial({
      uniforms: { ...shared, u_base: { value: base }, u_hot: { value: hot }, u_alt: { value: alt } },
      vertexShader: BAR_VS,
      fragmentShader: BAR_FS,
      transparent: true,
    }),
    count
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 3
  // Writes every bar's spec (a run's); bars past the list stay hidden.
  const write = (specs: BarSpec[]) => {
    for (let i = 0; i < count; i++) {
      const b = specs[i]
      aBase.setXYZ(i, b?.at.x ?? 0, b?.at.y ?? 0, b?.at.z ?? 0)
      aDims.setXYZ(i, b?.w ?? 0, b?.h ?? 0, b?.d ?? 0)
      aTime.setXY(i, b ? b.rise : -1, b?.dim ?? -1)
      aTone.setX(i, b?.alt ? 2 : b?.hot ? 1 : 0)
      aHot.setXY(i, b?.hotFrom ?? -1, b?.hotTo ?? 0)
    }
    aBase.needsUpdate = aDims.needsUpdate = aTime.needsUpdate = aTone.needsUpdate = aHot.needsUpdate = true
  }
  return { mesh, write }
}

// ---- Arcs ------------------------------------------------------------------------------------------------------------

// Curves that draw themselves from start to end over their own time: one LineSegments, each curve sampled in 20 steps;
// the fragment shader cuts each curve where its progress is, so it grows smoothly.
const ARC_VS = /* glsl */ `
  attribute float aT; attribute vec3 aTime; attribute float aTone; // start, duration, when it fades out (< 0: never)
  uniform float u_e; uniform float u_fade;
  varying float vT; varying float vK; varying float vTone; varying float vOut;
  void main() {
    vT = aT;
    vK = smoothstep(0., 1., clamp((u_e - aTime.x) / aTime.y, 0., 1.));
    vOut = aTime.z < 0. ? 1. : 1. - smoothstep(aTime.z, aTime.z + .3, u_e);
    vTone = aTone;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const ARC_FS = /* glsl */ `
  uniform vec3 u_glow; uniform vec3 u_bright; uniform vec3 u_dim; uniform float u_fade;
  varying float vT; varying float vK; varying float vTone; varying float vOut;
  void main() {
    if (vK <= 0. || vT > vK || vOut <= 0.) discard;
    // 0 glow, 1 bright, 2 dim (a line to something that's down)
    vec3 c = vTone > 1.5 ? u_dim : mix(u_glow, u_bright, vTone);
    gl_FragColor = vec4(c, (vTone > 1.5 ? .7 : mix(.55, .9, vTone)) * u_fade * vOut);
  }`

export type ArcSpec = {
  from: Vector3
  to: Vector3
  out: Vector3
  in: Vector3
  start: number
  dur: number
  hot?: boolean
  // In the dim color; and when it fades out.
  dim?: boolean
  end?: number
}

export function arcs(
  glow: Color,
  bright: Color,
  shared: { u_e: { value: number }; u_fade: { value: number } },
  dim: Color = glow
) {
  const line = new LineSegments(
    new BufferGeometry(),
    new ShaderMaterial({
      uniforms: { ...shared, u_glow: { value: glow }, u_bright: { value: bright }, u_dim: { value: dim } },
      vertexShader: ARC_VS,
      fragmentShader: ARC_FS,
      transparent: true,
      depthTest: false,
    })
  )
  line.frustumCulled = false
  line.renderOrder = 4
  const STEPS = 20
  // A cubic curve from `from` to `to`, leaving along `out` and arriving along `in`.
  const write = (specs: ArcSpec[]) => {
    const n = specs.length * STEPS * 2
    const pos = new Float32Array(n * 3)
    const t = new Float32Array(n)
    const time = new Float32Array(n * 3)
    const tone = new Float32Array(n)
    const p1 = new Vector3()
    const p2 = new Vector3()
    const at = (s: ArcSpec, u: number, out: Vector3) => {
      const v = 1 - u
      return out
        .copy(s.from)
        .multiplyScalar(v * v * v)
        .addScaledVector(p1, 3 * v * v * u)
        .addScaledVector(p2, 3 * v * u * u)
        .addScaledVector(s.to, u * u * u)
    }
    const q = new Vector3()
    let k = 0
    for (const s of specs) {
      p1.copy(s.from).add(s.out)
      p2.copy(s.to).add(s.in)
      for (let i = 0; i < STEPS; i++) {
        for (const u of [i / STEPS, (i + 1) / STEPS]) {
          at(s, u, q).toArray(pos, k * 3)
          t[k] = u
          time[k * 3] = s.start
          time[k * 3 + 1] = s.dur
          time[k * 3 + 2] = s.end ?? -1
          tone[k] = s.dim ? 2 : s.hot ? 1 : 0
          k++
        }
      }
    }
    const geo = new BufferGeometry()
    geo.setAttribute("position", new BufferAttribute(pos, 3))
    geo.setAttribute("aT", new BufferAttribute(t, 1))
    geo.setAttribute("aTime", new BufferAttribute(time, 3))
    geo.setAttribute("aTone", new BufferAttribute(tone, 1))
    line.geometry.dispose()
    line.geometry = geo
  }
  return { line, write }
}
