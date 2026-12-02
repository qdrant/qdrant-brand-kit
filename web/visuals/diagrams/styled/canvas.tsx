"use client"

import * as React from "react"

import { SceneCanvas, clear, type CanvasScene, type Palette } from "../../scene"
import { decor, field, type DiagramStyle, type Tone } from "@qdrant/diagrams/kit"
import { prefersStill } from "@qdrant/diagrams/lib"

// The canvas a home graphic draws in when a page sets a diagram style (styled/context.tsx): the style's field behind
// the marks and its decor over them, the family on the box (data-diagram-tone, which sets the --web-scene-* colors),
// and the scene in between drawn with the kit's parts in the style. It fills its DiagramFrame, like the originals.

export type StyledDraw<S> = {
  // Built on load, on resize and when the theme changes.
  setup: (w: number, h: number, p: Palette, still: boolean) => S
  // One frame, between the field and the decor. still: reduced motion, the finished frame.
  draw: (ctx: CanvasRenderingContext2D, st: S, t: number) => void
  // The caption, for styles with one (Isometric, Ink, Terminal).
  caption?: string
  // False for a graphic that doesn't move (it draws again on resize and theme changes).
  animate?: boolean
}

type Base = { w: number; h: number; p: Palette; still: boolean }

export function StyledCanvas<S>({ style, tone, scene }: { style: DiagramStyle; tone: Tone; scene: StyledDraw<S> }) {
  const canvas = React.useMemo<CanvasScene<{ base: Base; st: S }>>(
    () => ({
      animate: scene.animate ?? true,
      setup({ width: w, height: h }, p) {
        const still = prefersStill()
        return { base: { w, h, p, still }, st: scene.setup(w, h, p, still) }
      },
      draw(ctx, { base, st }, t) {
        const { w, h, p, still } = base
        const time = still ? 0 : t
        clear(ctx, p, w, h)
        field(ctx, p, style, w, h, time)
        scene.draw(ctx, st, time)
        decor(ctx, p, style, w, h, time, scene.caption)
      },
    }),
    [style, scene]
  )
  return (
    <div data-diagram-tone={tone} className="absolute inset-0">
      <SceneCanvas scene={canvas} />
    </div>
  )
}
