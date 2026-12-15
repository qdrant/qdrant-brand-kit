import {
  DataTexture,
  Group,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import { fit, hue, lean, planetCamera, steer, u } from "./kit"

// The LED family's characters and objects (design lead, 2026-12-11, the Visuals LED tab): the Moon's look (PL-05,
// ./moon.ts, ./led.ts) on a shape from the brand's own images instead of a sphere. Each is drawn on the website's LED
// wall, square LEDs on a 6px pitch, 2px when lit and 1px in the dark, with indigo LEDs on the terminator, where the
// light meets the dark. The image gives each LED how much light its point gives back (its luminance, stretched so a
// gray suit reads as full as a white one) and the shape's relief: the outline inflated like a cushion, so a light
// from the side rounds it like the Moon, with the image's own light and dark as fine relief on top. The light follows
// the pointer, a sun you move across it, and the shape floats a little.
// In the brand's three colors, by the brand's ratio across creatives (about 7 in 10 indigo, 2 in 10 neutral, 1 in 10
// amaranth; design lead, 2026-12-11): the lit LEDs are indigo, those on the image's brightest fifth white, the image's red parts
// (Qbot's eyes and trims, the suit's lights) amaranth and on in the dark too, and a thin line of teal where the light
// meets the dark (teal's share isn't set: it takes the smallest). The dark LEDs are the wall's own neutral.

export type LedImage = {
  // The image, from the repo's brand files (the studio's /repo route).
  src: string
  // The image has a plain sky around the shape to cut out (the Sci-Fi imagery), rather than transparency.
  matte?: boolean
  // The light at rest, before the pointer moves it: from the upper left and a little from the side, so a terminator
  // crosses the shape.
  light?: [number, number, number]
}

const SIDE = 300

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAG = /* glsl */ `
uniform sampler2D uMap; uniform sampler2D uTint; uniform float uWhite;
uniform vec3 uLight; uniform float uPitch; uniform float uDpr;
uniform vec3 uStar; uniform vec3 uLine; uniform vec3 uIndigo; uniform vec3 uAmaranth; uniform vec3 uTeal;
varying vec2 vUv;
void main() {
  vec4 m = texture2D(uMap, vUv);
  if (m.a < 0.5) discard;
  vec2 local = mod(gl_FragCoord.xy, uPitch);
  vec2 nxy = m.gb * 2.0 - 1.0;
  vec3 n = vec3(nxy, sqrt(max(0.0, 1.0 - dot(nxy, nxy))));
  float albedo = m.r;
  float glow = texture2D(uTint, vUv).r;
  float facing = clamp(dot(n, uLight), 0.0, 1.0);
  float lit = max(facing * albedo, glow * 0.9);
  float led = lit > 0.18 ? 2.0 : 1.0;
  if (local.x >= led * uDpr || local.y >= led * uDpr) discard;
  vec3 c = mix(uLine, uIndigo, smoothstep(0.1, 0.35, lit));
  c = mix(c, uStar, smoothstep(uWhite - 0.02, uWhite + 0.02, albedo) * step(0.18, lit));
  float edge = smoothstep(0.12, 0.0, abs(dot(n, uLight))) * step(0.12, albedo);
  c = mix(c, uTeal, edge * 0.9);
  c = mix(c, uAmaranth, glow);
  float a = mix(0.35, 1.0, smoothstep(0.0, 0.25, lit));
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}
`

type Maps = { map: DataTexture; tint: DataTexture; aspect: number; white: number }

const cache = new Map<string, Promise<Maps>>()

function load(def: LedImage): Promise<Maps> {
  const hit = cache.get(def.src)
  if (hit) return hit
  const promise = new Promise<Maps>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(maps(image, !!def.matte))
    image.onerror = reject
    image.src = def.src
  })
  cache.set(def.src, promise)
  return promise
}

// The shape cut out and cropped, then two textures at most SIDE px: light given back, the relief's normal (x, y) and
// the cover in one, the glowing parts in the other.
function maps(image: HTMLImageElement, matte: boolean): Maps {
  const scale = Math.min(
    1,
    640 / Math.max(image.naturalWidth, image.naturalHeight)
  )
  const w0 = Math.round(image.naturalWidth * scale)
  const h0 = Math.round(image.naturalHeight * scale)
  const work = canvas(w0, h0)
  const wctx = work.getContext("2d", { willReadFrequently: true })!
  wctx.drawImage(image, 0, 0, w0, h0)
  const full = wctx.getImageData(0, 0, w0, h0)
  if (matte) cutSky(full.data, w0, h0)
  wctx.putImageData(full, 0, 0)

  // The crop, with a little room so the relief can round off at the edge.
  let x0 = w0,
    y0 = h0,
    x1 = 0,
    y1 = 0
  for (let y = 0; y < h0; y++) {
    for (let x = 0; x < w0; x++) {
      if (full.data[(y * w0 + x) * 4 + 3]! < 40) continue
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  const cw = x1 - x0 + 1,
    ch = y1 - y0 + 1
  const k = SIDE / Math.max(cw, ch)
  const w = Math.max(2, Math.round(cw * k)),
    h = Math.max(2, Math.round(ch * k))
  const small = canvas(w, h)
  const sctx = small.getContext("2d", { willReadFrequently: true })!
  sctx.drawImage(work, x0, y0, cw, ch, 0, 0, w, h)
  const px = sctx.getImageData(0, 0, w, h).data

  const n = w * h
  const alpha = new Float32Array(n)
  const lum = new Float32Array(n)
  const glow = new Uint8Array(n)
  const histogram = new Uint32Array(256)
  let total = 0
  for (let i = 0; i < n; i++) {
    const r = px[i * 4]!,
      g = px[i * 4 + 1]!,
      b = px[i * 4 + 2]!,
      a = px[i * 4 + 3]! / 255
    alpha[i] = a
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
    lum[i] = l / 255
    if (a > 0.8) {
      histogram[Math.round(l)]!++
      total++
    }
    const max = Math.max(r, g, b)
    if (
      a > 0.5 &&
      max > 110 &&
      r === max &&
      (max - Math.min(r, g, b)) / max > 0.5
    )
      glow[i] = 255
  }
  const percentile = (q: number) => {
    let sum = 0
    for (let v = 0; v < 256; v++)
      if ((sum += histogram[v]!) >= total * q) return v / 255
    return 1
  }
  const lo = percentile(0.04)
  const hi = Math.max(percentile(0.97), lo + 0.2)

  // The relief: the shape inflated like a cushion, each point raised by its distance to the outline along a quarter
  // circle as wide as that part of the shape is thick (up to `reach`), so a body rounds like a sphere and an arm like
  // a tube, and the image's light as fine relief on it.
  const reach = Math.max(4, Math.max(w, h) * 0.22)
  const inside = distance(alpha, w, h)
  const thick = spread(inside, w, h, Math.round(reach * 0.5))
  const height = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const local = Math.max(2, Math.min(reach, thick[i]!))
    const d = Math.min(1, inside[i]! / local)
    // In pixels, so its slope is the surface's.
    height[i] = (Math.sqrt(1 - (1 - d) * (1 - d)) + 0.04 * lum[i]!) * local
  }

  const data = new Uint8Array(n * 4)
  const at = (x: number, y: number) =>
    height[
      Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))
    ]!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const gx = (at(x + 1, y) - at(x - 1, y)) / 2
      const gy = (at(x, y + 1) - at(x, y - 1)) / 2
      // The image's y runs down, the texture's up.
      let nx = -gx,
        ny = gy
      const len = Math.hypot(nx, ny, 1)
      nx /= len
      ny /= len
      const o = ((h - 1 - y) * w + x) * 4
      const albedo = Math.min(1, Math.max(0, (lum[i]! - lo) / (hi - lo)))
      data[o] = Math.round((0.05 + 0.95 * albedo) * 255)
      data[o + 1] = Math.round((nx * 0.5 + 0.5) * 255)
      data[o + 2] = Math.round((ny * 0.5 + 0.5) * 255)
      data[o + 3] = Math.round(alpha[i]! * 255)
    }
  }
  // The level above which a point is among the brightest fifth of the shape's lit LEDs (a dark visor never lights):
  // those LEDs are white, the brand's 2 in 10.
  const levels: number[] = []
  for (let i = 0; i < n; i++) if (data[i * 4 + 3]! > 127 && data[i * 4]! > 64) levels.push(data[i * 4]! / 255)
  levels.sort((a, b) => a - b)
  const white = levels[Math.floor(levels.length * 0.8)] ?? 1
  const tintData = new Uint8Array(n * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      tintData[((h - 1 - y) * w + x) * 4] = glow[y * w + x]!
  return {
    map: texture(data, w, h),
    tint: texture(tintData, w, h),
    aspect: w / h,
    white,
  }
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return c
}

function texture(data: Uint8Array, w: number, h: number) {
  const t = new DataTexture(data, w, h, RGBAFormat)
  t.minFilter = LinearFilter
  t.magFilter = LinearFilter
  t.needsUpdate = true
  return t
}

// How far each point of the shape is from its outline, in pixels (a two-pass chamfer distance, 1 and 1.4).
function distance(alpha: Float32Array, w: number, h: number) {
  const d = new Float32Array(w * h)
  const far = w + h
  for (let i = 0; i < w * h; i++) d[i] = alpha[i]! > 0.5 ? far : 0
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (!d[i]) continue
      d[i] = Math.min(
        d[i]!,
        at(x - 1, y) + 1,
        at(x, y - 1) + 1,
        at(x - 1, y - 1) + 1.4,
        at(x + 1, y - 1) + 1.4
      )
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x
      if (!d[i]) continue
      d[i] = Math.min(
        d[i]!,
        at(x + 1, y) + 1,
        at(x, y + 1) + 1,
        at(x + 1, y + 1) + 1.4,
        at(x - 1, y + 1) + 1.4
      )
    }
  }
  return d
}

// The largest value within r pixels of each point (a square, rows then columns): how thick the shape is around it.
function spread(src: Float32Array, w: number, h: number, r: number) {
  const pass = (from: Float32Array, horizontal: boolean) => {
    const out = new Float32Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let m = 0
        for (let k = -r; k <= r; k++) {
          const xx = horizontal ? x + k : x
          const yy = horizontal ? y : y + k
          if (xx >= 0 && yy >= 0 && xx < w && yy < h)
            m = Math.max(m, from[yy * w + xx]!)
        }
        out[y * w + x] = m
      }
    }
    return out
  }
  return pass(pass(src, true), false)
}

// Takes out a plain sky. A suit's or a hull's seams can be as dark as the sky, so the shape is first grown by a few
// pixels to close them, the sky is everything joined to the image's border outside it, and the shape is then shrunk
// back by the same amount. Anything left that isn't part of the largest shape (a star, a comet) goes too.
function cutSky(px: Uint8ClampedArray, w: number, h: number) {
  const corners = [0, w - 1, (h - 1) * w, h * w - 1]
  const sky = [0, 1, 2].map(
    (c) => corners.reduce((s, p) => s + px[p * 4 + c]!, 0) / 4
  )
  const solid = new Uint8Array(w * h)
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    solid[p] =
      Math.hypot(px[i]! - sky[0]!, px[i + 1]! - sky[1]!, px[i + 2]! - sky[2]!) >
      40
        ? 1
        : 0
  }
  const R = 4
  const grown = morph(solid, w, h, R, 1)
  const gone = new Uint8Array(w * h)
  const stack: number[] = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const p = stack.pop()!
    if (gone[p] || grown[p]) continue
    gone[p] = 1
    const x = p % w
    if (x > 0) stack.push(p - 1)
    if (x < w - 1) stack.push(p + 1)
    if (p >= w) stack.push(p - w)
    if (p < w * (h - 1)) stack.push(p + w)
  }
  const inside = new Uint8Array(w * h)
  for (let p = 0; p < w * h; p++) inside[p] = gone[p] ? 0 : 1
  const shape = morph(inside, w, h, R, 0)
  const label = new Int32Array(w * h)
  let best = 0,
    bestSize = 0,
    next = 0
  for (let p = 0; p < w * h; p++) {
    if (!shape[p] || label[p]) continue
    next++
    let size = 0
    stack.push(p)
    label[p] = next
    while (stack.length) {
      const q = stack.pop()!
      size++
      const x = q % w
      for (const m of [
        x > 0 ? q - 1 : -1,
        x < w - 1 ? q + 1 : -1,
        q >= w ? q - w : -1,
        q < w * (h - 1) ? q + w : -1,
      ]) {
        if (m >= 0 && shape[m] && !label[m]) {
          label[m] = next
          stack.push(m)
        }
      }
    }
    if (size > bestSize) {
      bestSize = size
      best = next
    }
  }
  for (let p = 0; p < w * h; p++) if (label[p] !== best) px[p * 4 + 3] = 0
}

// Grows (keep = 1) or shrinks (keep = 0) a mask by r pixels, a square at a time, rows then columns.
function morph(mask: Uint8Array, w: number, h: number, r: number, keep: 0 | 1) {
  const pass = (src: Uint8Array, horizontal: boolean) => {
    const out = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = keep ? 0 : 1
        for (let d = -r; d <= r; d++) {
          const xx = horizontal ? x + d : x
          const yy = horizontal ? y : y + d
          const s =
            xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : src[yy * w + xx]!
          if (s === keep) {
            v = keep
            break
          }
        }
        out[y * w + x] = v
      }
    }
    return out
  }
  return pass(pass(mask, true), false)
}

export function ledImage(def: LedImage): ThreeScene {
  const rest = new Vector3(...(def.light ?? [-0.75, 0.45, 0.5])).normalize()
  return {
    build({ color, size }) {
      const scene = new Scene()
      const camera = planetCamera()
      const pivot = new Group()
      scene.add(pivot)
      const light = new Vector3()
      const uniforms = {
        uMap: u<DataTexture | null>(null),
        uTint: u<DataTexture | null>(null),
        uWhite: u(1),
        uLight: u(light),
        uPitch: u(6 * size.dpr),
        uDpr: u(size.dpr),
        uStar: u(color("star")),
        uLine: u(color("line")),
        uIndigo: u(color("glow")),
        uAmaranth: u(color("accent")),
        // Teal itself: the series lead with indigo since 2026-12-11.
        uTeal: u(hue(color("bg"), "teal-400", "teal-600")),
      }
      const plane = new Mesh(
        new PlaneGeometry(1, 1),
        new ShaderMaterial({
          uniforms,
          vertexShader: VERT,
          fragmentShader: FRAG,
          transparent: true,
        })
      )
      plane.visible = false
      pivot.add(plane)
      // The shape's half width and height, 1 on its long side.
      let half: [number, number] = [1, 1]
      let stage = size
      const frame = () => {
        const a = stage.width / stage.height
        fit(
          camera,
          stage,
          Math.max(half[1] * Math.min(1, a), half[0] * Math.min(1, 1 / a)) *
            1.04,
          0.8
        )
      }
      load(def).then((m) => {
        uniforms.uMap.value = m.map
        uniforms.uTint.value = m.tint
        uniforms.uWhite.value = m.white
        half = m.aspect >= 1 ? [1, 1 / m.aspect] : [m.aspect, 1]
        plane.scale.set(half[0] * 2, half[1] * 2, 1)
        plane.visible = true
        frame()
      })

      return {
        scene,
        camera,
        resize(s) {
          stage = s
          frame()
          uniforms.uPitch.value = 6 * s.dpr
          uniforms.uDpr.value = s.dpr
        },
        frame({ t, pointer }) {
          steer(light, pointer, 1.4, rest)
          lean(pivot, pointer, 0.3)
          // Floating: a slow bob and a little roll.
          plane.position.y = Math.sin(t * 0.55) * 0.035
          plane.rotation.z = Math.sin(t * 0.37) * 0.025
        },
      }
    },
  }
}
