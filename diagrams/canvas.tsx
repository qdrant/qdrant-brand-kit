"use client"

import { useEffect, useRef } from "react"

import {
  afterLoad,
  readPalette,
  runLoop,
  type CanvasScene,
  type PaletteReader,
  type Size,
} from "./runtime"

export * from "./runtime"

// The runtime for React (the website, the studio, the product): SceneCanvas runs a scene on a canvas that fills its
// positioned parent. Everything else is in runtime.ts, which needs no framework.

// A 2D canvas scene that fills its parent (which must be positioned).
export function SceneCanvas<S>({
  scene,
  className,
  read = readPalette,
}: {
  scene: CanvasScene<S>
  className?: string
  read?: PaletteReader
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    let state: S | null = null
    let size: Size = { width: 0, height: 0, dpr: 1 }
    // It starts once the page has loaded (afterLoad), fading in.
    return afterLoad(canvas, () => runLoop(
      canvas,
      {
        animate: scene.animate ?? true,
        setup(next, palette) {
          size = next
          state = scene.setup(next, palette, canvas)
        },
        frame(t, pointer) {
          if (!state) return
          ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0)
          scene.draw(ctx, state, t, pointer, size)
        },
      },
      read
    ))
  }, [scene, read])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={["pointer-events-none absolute inset-0 size-full", className]
        .filter(Boolean)
        .join(" ")}
    />
  )
}
