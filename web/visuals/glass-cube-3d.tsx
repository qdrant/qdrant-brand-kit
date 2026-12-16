"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { useReducedMotion } from "../lib/use-reduced-motion"

// The radar chart's cube in three.js (design lead, 2026-12-10, tried on Home A): a white glass cube in the neutrals
// (design lead, 2026-12-15: "transparent white-y"; amaranth from 2026-12-14, after the white cube was first tried), seen
// isometric like the SVG one it replaces. Near the pointer it turns slightly toward it in 3D (design lead, 2026-12-10:
// only when the pointer comes close, within about two and a half times the cube's box around it, and settles back when
// it leaves). It brightens under the pointer; a click turns it once around, quickly, back
// to where it started, and calls `onSpin` so the chart can send its light pulse out. Reduced motion: it brightens, no
// turn.
// three.js loads only when the cube is on the page, and the canvas draws only while something moves.
//
// `edge` is the cube's edge and `box` the square it's drawn in, both in the chart's own units, so the cube lines up
// with the SVG around it.

export function GlassCube3D({
  edge,
  box,
  onSpin,
  onReady,
  className,
  style,
}: {
  edge: number
  box: number
  onSpin?: () => void
  onReady?: () => void
  className?: string
  style?: React.CSSProperties
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const api = React.useRef<{ hover: (on: boolean) => void; spin: () => void } | null>(null)
  const still = useReducedMotion()
  const stillRef = React.useRef(still)
  const readyRef = React.useRef(onReady)
  React.useEffect(() => {
    stillRef.current = still
    readyRef.current = onReady
  })

  React.useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    void import("three").then((T) => {
      const canvas = canvasRef.current
      if (disposed || !canvas) return
      const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" })
      renderer.outputColorSpace = T.SRGBColorSpace
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

      const css = getComputedStyle(canvas)
      const tone = (step: number, fallback: string) => new T.Color(css.getPropertyValue(`--qd-color-neutral-${step}`).trim() || fallback)
      // Light grays on light (.web-cube in web.css; design lead, 2026-12-15), so the white glass doesn't vanish there.
      const light = css.getPropertyValue("--web-cube-light").trim() === "1"

      const scene = new T.Scene()
      const half = box / 2
      const camera = new T.OrthographicCamera(-half, half, half, -half, 1, 1000)
      // Isometric: the camera on the cube's diagonal, so the top face is up and the +Z face on the left.
      camera.position.set(200, 200, 200)
      camera.lookAt(0, 0, 0)

      // Light from above and the left, so the top is the lightest face, the left one in between and the right the
      // darkest (design lead, 2026-12-10: more contrast between the sides; ambient 2.6, key 1.2 and fill 0.6 until
      // then). three.js divides diffuse light by pi: about 1.2 of the faces' own colors on the top, 0.85 on the left and
      // 0.7 on the right.
      scene.add(new T.AmbientLight(0xffffff, 2))
      const key = new T.DirectionalLight(0xffffff, 2)
      key.position.set(-0.2, 1, 0.4)
      scene.add(key)
      const fill = new T.DirectionalLight(0xffffff, 0.3)
      fill.position.set(1, 0.2, 0)
      scene.add(fill)

      // The turn toward the pointer is about the screen's own axes; the click's spin is about the cube's vertical.
      const tilt = new T.Group()
      scene.add(tilt)
      const cube = new T.Group()
      tilt.add(cube)
      camera.updateMatrixWorld()
      const screenRight = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
      const screenUp = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
      const qx = new T.Quaternion()
      const qy = new T.Quaternion()
      const geometry = new T.BoxGeometry(edge, edge, edge)
      // Each face a gradient in the neutrals, near white and low in contrast (design lead, 2026-12-15; amaranth from
      // 2026-12-14): the top 0 to 50 toward the viewer, the left side 50 to 200 and the right 200 to 400 downward, the
      // hidden faces 300 to 500; on light the top 100 to 200, the left 200 to 300, the right 300 to 500 and the hidden 400
      // to 600. BoxGeometry's faces come +X, -X, +Y, -Y, +Z, -Z.
      const ramps: [number, number][] = light
        ? [[300, 500], [400, 600], [100, 200], [400, 600], [200, 300], [400, 600]]
        : [[200, 400], [300, 500], [0, 50], [300, 500], [50, 200], [300, 500]]
      const fallbacks: Record<number, string> = { 0: "#FFFFFF", 50: "#F3F3F5", 100: "#E6E7EA", 200: "#D7D9DD", 300: "#CDD0D5", 400: "#ADB2B9", 500: "#889099", 600: "#636D79" }
      const position = geometry.getAttribute("position")
      const colors = new Float32Array(position.count * 3)
      const a = new T.Color()
      const b = new T.Color()
      for (let v = 0; v < position.count; v++) {
        const face = Math.floor(v / 4)
        const [from, to] = ramps[face]!
        const x = position.getX(v) / edge
        const y = position.getY(v) / edge
        const z = position.getZ(v) / edge
        // Top: from the far corner to the near one. Sides: from the top edge down.
        const t = face === 2 ? (x + z + 1) / 2 : 0.5 - y
        a.copy(tone(from, fallbacks[from]!)).lerp(b.copy(tone(to, fallbacks[to]!)), t)
        colors.set([a.r, a.g, a.b], v * 3)
      }
      geometry.setAttribute("color", new T.BufferAttribute(colors, 3))
      const glass = (side: typeof T.FrontSide | typeof T.BackSide, opacity: number) =>
        new T.MeshPhysicalMaterial({
          vertexColors: true,
          emissive: tone(0, "#FFFFFF"),
          emissiveIntensity: 0,
          roughness: 0.25,
          metalness: 0,
          clearcoat: 1,
          clearcoatRoughness: 0.15,
          transparent: true,
          opacity,
          depthWrite: false,
          side,
        })
      // Glass: the far faces first, fainter, then the near ones, so the inside shows through.
      // See-through, as a white cube (design lead, 2026-12-15; 0.3 and 0.95 in amaranth).
      const back = glass(T.BackSide, 0.18)
      const front = glass(T.FrontSide, 0.55)
      const backMesh = new T.Mesh(geometry, back)
      const frontMesh = new T.Mesh(geometry, front)
      backMesh.renderOrder = 0
      frontMesh.renderOrder = 1
      cube.add(backMesh, frontMesh)
      // Every edge in white, the far ones too, through the glass; faint, as the brandmark has none (design lead,
      // 2026-12-14; 40% before).
      const edgesGeometry = new T.EdgesGeometry(geometry)
      const edgesMaterial = new T.LineBasicMaterial({ color: light ? tone(500, "#889099") : 0xffffff, transparent: true, opacity: 0.25, depthTest: false })
      const edges = new T.LineSegments(edgesGeometry, edgesMaterial)
      edges.renderOrder = 2
      cube.add(edges)

      const fit = () => {
        const { clientWidth: w, clientHeight: h } = canvas
        if (w && h) renderer.setSize(w, h, false)
      }
      fit()

      // Brightness eases toward the pointer's state; a turn runs 0.9s, fast then settling.
      let glow = 0
      let glowTo = 0
      // The turn, in radians about the screen's up and right axes, and where it's easing to. At most about 14 degrees.
      const TILT = 0.25
      const turn = { x: 0, y: 0, toX: 0, toY: 0 }
      let spinAt = -1
      let raf = 0
      let last = 0
      const SPIN = 0.9
      const draw = (now: number) => {
        const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
        last = now
        glow += (glowTo - glow) * (1 - Math.exp(-dt * 10))
        if (Math.abs(glowTo - glow) < 0.002) glow = glowTo
        front.emissiveIntensity = glow * 0.35
        back.emissiveIntensity = glow * 0.25
        edgesMaterial.opacity = 0.4 + glow * 0.3
        const ease = 1 - Math.exp(-dt * 6)
        turn.x += (turn.toX - turn.x) * ease
        turn.y += (turn.toY - turn.y) * ease
        if (Math.abs(turn.toX - turn.x) < 0.0005) turn.x = turn.toX
        if (Math.abs(turn.toY - turn.y) < 0.0005) turn.y = turn.toY
        qy.setFromAxisAngle(screenUp, turn.y)
        qx.setFromAxisAngle(screenRight, turn.x)
        tilt.quaternion.copy(qy).multiply(qx)
        let spinning = false
        if (spinAt >= 0) {
          const k = Math.min((now - spinAt) / 1000 / SPIN, 1)
          cube.rotation.y = Math.PI * 2 * (1 - Math.pow(1 - k, 4))
          spinning = k < 1
          if (!spinning) {
            spinAt = -1
            cube.rotation.y = 0
          }
        }
        renderer.render(scene, camera)
        if (spinning || glow !== glowTo || turn.x !== turn.toX || turn.y !== turn.toY) raf = requestAnimationFrame(draw)
        else {
          raf = 0
          last = 0
        }
      }
      const wake = () => {
        if (!raf) raf = requestAnimationFrame(draw)
      }

      api.current = {
        hover: (on) => {
          glowTo = on ? 1 : 0
          wake()
        },
        spin: () => {
          if (!stillRef.current) spinAt = performance.now()
          wake()
        },
      }

      // The pointer anywhere on the page: the cube turns toward it within two and a half box widths of its center (about
      // 300px on a desktop; a box's width until 2026-12-10's "bigger area"), more toward that circle's edge.
      const onMove = (e: PointerEvent) => {
        if (stillRef.current) return
        const r = canvas.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height / 2)
        const near = r.width * 2.5
        const inside = Math.hypot(dx, dy) < near
        const toY = inside ? (dx / near) * TILT : 0
        const toX = inside ? (dy / near) * TILT : 0
        if (toX !== turn.toX || toY !== turn.toY) {
          turn.toX = toX
          turn.toY = toY
          wake()
        }
      }
      window.addEventListener("pointermove", onMove, { passive: true })

      const watch = new ResizeObserver(() => {
        fit()
        wake()
      })
      watch.observe(canvas)
      renderer.render(scene, camera)
      readyRef.current?.()

      cleanup = () => {
        cancelAnimationFrame(raf)
        window.removeEventListener("pointermove", onMove)
        watch.disconnect()
        api.current = null
        geometry.dispose()
        edgesGeometry.dispose()
        front.dispose()
        back.dispose()
        edgesMaterial.dispose()
        renderer.dispose()
        renderer.forceContextLoss()
      }
    })
    return () => {
      disposed = true
      cleanup()
    }
  }, [edge, box])

  return (
    // data-dust-cover: a graphic over the page's particles, so they don't answer the pointer on it (patterns/explorations/
    // cosmos.tsx); its hit area is a button, not the canvas, so it's marked here.
    <div aria-hidden data-dust-cover="" className={cn("pointer-events-none", className)} style={style}>
      <canvas ref={canvasRef} className="web-cube absolute inset-0 size-full" />
      {/* The cube's hit area: a circle around the cube, past its square, about twice the cube's width (design lead,
          2026-12-10: a bigger area than the cube's own 62%). Decorative, so out of the tab order. */}
      <button
        type="button"
        tabIndex={-1}
        className="pointer-events-auto absolute top-1/2 left-1/2 size-[130%] -translate-1/2 cursor-pointer rounded-full"
        onPointerEnter={() => api.current?.hover(true)}
        onPointerLeave={() => api.current?.hover(false)}
        onClick={() => {
          api.current?.spin()
          onSpin?.()
        }}
      />
    </div>
  )
}
