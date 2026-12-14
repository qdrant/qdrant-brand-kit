"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { DustPainter, dustMove, dustStrength, dustWeight } from "../patterns/explorations/dust"
import { SceneCanvas, type CanvasScene } from "./scene"

// The page's space background (design lead, 2026-12-12, Home E): a very sparse field of stars behind the whole page,
// each star a particle of the Planet ring's dust, painted like every dust pattern (patterns/explorations/dust.ts), so
// the few heaviest glow. It stays behind the page as one canvas the size of the screen and moves with the page at half
// its scroll, so it reads as far behind the content. The stars twinkle slowly, and under the pointer they part and
// settle back, like every dust pattern; they never take the spider (Home B, dust.ts). Reduced motion: still.

// About one star per 9,000 px² of the screen, in a field 1,800px tall that repeats down the page.
const DENSITY = 1 / 9000
const FIELD = 1800
// The field moves at half the page's scroll.
const DEPTH = 0.5

type Stars = {
  painter: DustPainter
  glow: string
  bright: string
  key: string
  // x, y in the field, a weight, a core and a twinkle phase.
  stars: Float32Array
  off: Float32Array
  last: number
  hover: number
}

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function layout(s: Stars, width: number) {
  const key = `${width}`
  if (s.key === key) return
  s.key = key
  const rand = mulberry(23)
  const n = Math.round(width * FIELD * DENSITY)
  s.stars = new Float32Array(n * 5)
  for (let i = 0; i < n; i += 1) {
    // Most stars small and in the middle tones, a few brighter and heavier; none so faint it disappears on the page.
    const core = 0.35 + 0.65 * rand() ** 1.5
    s.stars.set([rand() * width, rand() * FIELD, dustWeight(rand(), core), core, rand() * Math.PI * 2], i * 5)
  }
  s.off = new Float32Array(n * 2)
}

const scene: CanvasScene<Stars> = {
  setup: (_size, p) => ({ painter: new DustPainter(), glow: p.glow, bright: p.bright, key: "", stars: new Float32Array(0), off: new Float32Array(0), last: -1, hover: 0 }),
  draw(ctx, s, t, pointer, { width, height }) {
    layout(s, width)
    ctx.clearRect(0, 0, width, height)
    const dt = s.last < 0 ? 0 : Math.min(Math.max(t - s.last, 0), 0.1)
    s.last = t
    s.hover += ((pointer.inside ? 1 : 0) - s.hover) * (1 - Math.exp(-dt * 4))
    const ease = Math.min(1, dt * 6)
    const shift = (typeof window === "undefined" ? 0 : window.scrollY) * DEPTH
    const painter = s.painter
    painter.begin()
    const n = s.stars.length / 5
    for (let i = 0; i < n; i += 1) {
      const x = s.stars[i * 5]!
      // The field repeats down the page; a star is drawn once for each copy on screen.
      let y = (((s.stars[i * 5 + 1]! - shift) % FIELD) + FIELD) % FIELD
      if (y > height + 8) continue
      const wgt = s.stars[i * 5 + 2]!
      const core = s.stars[i * 5 + 3]!
      const twinkle = 0.7 + 0.3 * Math.sin(t * 0.6 + s.stars[i * 5 + 4]!)
      // The pointer parts them, as every dust pattern (a magnet on Home B, dust.ts).
      const [tx, ty] = dustMove(x - pointer.x, y - pointer.y, s.hover)
      const ox = (s.off[i * 2] ?? 0) + (tx - (s.off[i * 2] ?? 0)) * ease
      const oy = (s.off[i * 2 + 1] ?? 0) + (ty - (s.off[i * 2 + 1] ?? 0)) * ease
      s.off[i * 2] = ox
      s.off[i * 2 + 1] = oy
      for (; y < height + 8; y += FIELD)
        painter.add(x + ox, y + oy, wgt, core, Math.min(1, dustStrength(wgt, core) * 1.3 * twinkle))
    }
    painter.end(ctx, s.glow, s.bright)
  },
  animate: true,
}

// The layer: fixed behind the page (it sits first in a parent that isolates its stacking, under the page's content).
// It takes no pointer events, so the page's pointer is passed on to it.
export function DustStars({ className }: { className?: string }) {
  const host = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const layer = host.current
    if (!layer) return
    const target = () => layer.querySelector("canvas")?.parentElement ?? layer
    const move = (ev: PointerEvent) =>
      target().dispatchEvent(new PointerEvent("pointermove", { clientX: ev.clientX, clientY: ev.clientY }))
    const leave = () => target().dispatchEvent(new PointerEvent("pointerleave"))
    window.addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [])
  return (
    <div ref={host} aria-hidden className={cn("pointer-events-none fixed inset-0 -z-10", className)}>
      <SceneCanvas scene={scene} />
    </div>
  )
}
