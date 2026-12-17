"use client"

import { useEffect, useRef } from "react"

import { cn } from "@qdrant/design-system/lib/utils"
import {
  SceneCanvas as DiagramCanvas,
  afterLoad,
  alpha,
  readPalette as readDiagramPalette,
  rgb,
  runLoop,
  type CanvasScene,
  type Palette,
  type PaletteKey,
  type Size,
} from "@qdrant/diagrams/canvas"

export {
  alpha,
  clear,
  rgb,
  type CanvasScene,
  type Palette,
  type PaletteKey,
  type Pointer,
  type Size,
} from "@qdrant/diagrams/canvas"

// The website's light kit for its canvas and WebGL visuals (the globe, the depth haze, the Space pattern), from the
// studio's Space page (design lead, 2026-11-22). It runs on the diagram system's canvas runtime (diagrams/canvas.tsx,
// 2026-12-01), with the website's own palette: every scene here
// - reads its colors from the --web-scene-* variables in styles/web.css, so it follows the theme;
// - draws only while it's on screen and the tab is visible;
// - draws one still frame when the visitor prefers reduced motion;
// - gets the pointer, relative to the canvas, from the element around it.

// The website's palette: the --web-scene-* variables.
export const readPalette = (el: Element) =>
  readDiagramPalette(el, "--web-scene-")

// Mono labels in canvas scenes: 12px, the smallest size on the type scale.
export function label(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  text: string,
  x: number,
  y: number,
  // backing: a solid rounded box in the surface's color behind the text, so dots and lines drawn under it never run
  // through the letters (every label on a solid background, diagrams/AGENTS.md; 2026-12-10).
  options: { color?: string; align?: CanvasTextAlign; opacity?: number; backing?: boolean } = {}
) {
  ctx.save()
  ctx.font = `500 12px ${p.mono}`
  ctx.textBaseline = "middle"
  ctx.textAlign = options.align ?? "left"
  ctx.globalAlpha = options.opacity ?? 1
  if (options.backing) {
    const w = ctx.measureText(text).width
    const left = ctx.textAlign === "right" ? x - w : ctx.textAlign === "center" ? x - w / 2 : x
    ctx.beginPath()
    ctx.roundRect(Math.round(left - 6), Math.round(y - 10), Math.ceil(w + 12), 20, 4)
    ctx.fillStyle = p.surface
    ctx.fill()
  }
  ctx.fillStyle = options.color ?? p.label
  ctx.fillText(text, x, y)
  ctx.restore()
}

// A readout chip: mono text in a small hairline box, like an instrument's display.
export function chip(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  text: string,
  x: number,
  y: number,
  opacity = 1
) {
  ctx.save()
  ctx.font = `500 12px ${p.mono}`
  const width = Math.ceil(ctx.measureText(text).width) + 16
  ctx.globalAlpha = opacity
  ctx.beginPath()
  ctx.roundRect(Math.round(x) + 0.5, Math.round(y - 12) + 0.5, width, 24, 4)
  ctx.fillStyle = alpha(p.surface, 0.9)
  ctx.fill()
  ctx.strokeStyle = p.line
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = p.star
  ctx.textBaseline = "middle"
  ctx.fillText(text, Math.round(x) + 8, Math.round(y) + 1)
  ctx.restore()
  return width
}

// A 2D canvas scene that fills its parent (which must be positioned), in the website's palette.
// eager: it starts at once, not after the page's load (diagrams/canvas.tsx), for a hero's main visual.
export function SceneCanvas<S>({
  scene,
  className,
  eager,
}: {
  scene: CanvasScene<S>
  className?: string
  eager?: boolean
}) {
  return (
    <DiagramCanvas scene={scene} className={className} read={readPalette} eager={eager} />
  )
}

const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`

// A WebGL2 fragment shader that fills its parent. It gets:
//   uniform vec2 u_res;      the drawing buffer's size, in device pixels
//   uniform float u_time;    seconds
//   uniform vec2 u_pointer;  the pointer in device pixels (y up), or (-1, -1) when it's away
//   uniform float u_dpr;     device pixels per CSS pixel
//   uniform vec3 u_c0 ...    the palette colors listed in `colors`, in order
// Browsers keep about 16 WebGL contexts alive at once, so a shader holds its context only while it's on screen or
// near it, and gives it back when it scrolls away.
export function SceneShader({
  fragment,
  colors,
  className,
}: {
  fragment: string
  colors: readonly PaletteKey[]
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    // It starts once the page has loaded (afterLoad), fading in.
    return afterLoad(canvas, () => watchShader(canvas, fragment, colors))
  }, [fragment, colors])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        className
      )}
    />
  )
}

// Holds a context while the canvas is on screen or near it, and gives it back when it scrolls away.
function watchShader(canvas: HTMLCanvasElement, fragment: string, colors: readonly PaletteKey[]) {
  let live: (() => void) | null = null
  let wanted = false

  const start = () => {
    if (live || !wanted) return
    const gl =
      contexts.get(canvas) ??
      canvas.getContext("webgl2", { antialias: false, alpha: false })
    if (!gl) return
    contexts.set(canvas, gl)
    if (gl.isContextLost()) {
      // It continues on webglcontextrestored.
      try {
        loseContext.get(canvas)?.restoreContext()
      } catch {
        // Lost by the browser, not by us: it can't be restored here.
      }
      return
    }
    if (!loseContext.has(canvas)) {
      const ext = gl.getExtension("WEBGL_lose_context")
      if (ext) loseContext.set(canvas, ext)
    }
    live = mount(gl, canvas, fragment, colors)
  }
  const end = () => {
    live?.()
    live = null
    // Only a context this canvas already has: asking for one here would create it.
    const gl = contexts.get(canvas)
    if (gl && !gl.isContextLost()) loseContext.get(canvas)?.loseContext()
  }
  const lost = (event: Event) => {
    event.preventDefault() // so the context can be restored later
    live?.()
    live = null
  }
  const near = new IntersectionObserver(
    ([entry]) => {
      wanted = entry?.isIntersecting ?? false
      if (wanted) start()
      else end()
    },
    { rootMargin: "200px" }
  )
  canvas.addEventListener("webglcontextlost", lost)
  canvas.addEventListener("webglcontextrestored", start)
  near.observe(canvas)
  return () => {
    near.disconnect()
    wanted = false
    end()
    canvas.removeEventListener("webglcontextlost", lost)
    canvas.removeEventListener("webglcontextrestored", start)
  }
}

const contexts = new WeakMap<HTMLCanvasElement, WebGL2RenderingContext>()
const loseContext = new WeakMap<HTMLCanvasElement, WEBGL_lose_context>()

// Compiles the shader into the context and runs it. Returns the cleanup.
function mount(
  gl: WebGL2RenderingContext,
  canvas: HTMLCanvasElement,
  fragment: string,
  colors: readonly PaletteKey[]
) {
  const program = link(gl, VERTEX, fragment)
  if (!program) return () => {}
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  // One triangle that covers the screen.
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  const position = gl.getAttribLocation(program, "position")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const uRes = at("u_res")
  const uTime = at("u_time")
  const uPointer = at("u_pointer")
  const uDpr = at("u_dpr")
  let size: Size = { width: 0, height: 0, dpr: 1 }

  const stop = runLoop(
    canvas,
    {
      animate: true,
      setup(next, palette) {
        size = next
        gl.viewport(0, 0, canvas.width, canvas.height)
        colors.forEach((key, i) => {
          const [r, g, b] = rgb(palette[key])
          gl.uniform3f(at(`u_c${i}`), r / 255, g / 255, b / 255)
        })
      },
      frame(t, pointer) {
        gl.uniform2f(uRes, canvas.width, canvas.height)
        gl.uniform1f(uTime, t)
        gl.uniform1f(uDpr, size.dpr)
        if (pointer.inside)
          gl.uniform2f(
            uPointer,
            pointer.x * size.dpr,
            canvas.height - pointer.y * size.dpr
          )
        else gl.uniform2f(uPointer, -1, -1)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
    },
    readPalette
  )
  return () => {
    stop()
    if (!gl.isContextLost()) {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }
}

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader))
      return null
    }
    return shader
  }
  const vs = compile(gl.VERTEX_SHADER, vertex)
  const fs = compile(gl.FRAGMENT_SHADER, fragment)
  const program = gl.createProgram()
  if (!vs || !fs || !program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    return null
  }
  return program
}

// GLSL helpers the shaders share: value noise, fbm, and the 4 x 4 Bayer matrix for ordered dithering.
export const GLSL_NOISE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
float bayer4(vec2 cell) {
  int x = int(mod(cell.x, 4.0)), y = int(mod(cell.y, 4.0));
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[y * 4 + x]) + 0.5) / 16.0;
}
`
