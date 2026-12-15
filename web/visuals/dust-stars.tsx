"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { DustPainter, dustMove, dustStrength, dustWeight } from "../patterns/explorations/dust"
import { SceneCanvas, type CanvasScene } from "./scene"

// The page's space background (design lead, 2026-12-12, Home E): a very sparse field of stars, each star a particle of
// the Planet ring's dust, painted like every dust pattern (patterns/explorations/dust.ts), so the few heaviest glow. It
// stays behind the page as one canvas the size of the screen and moves with the page at half its scroll, so it reads
// as far behind the content. The stars twinkle slowly, and under the pointer they part and settle back, like every
// dust pattern; they never take the spider (Home B, dust.ts). While nothing moves (no scroll, the pointer still, the
// stars settled), the twinkle pauses and nothing is drawn: the field holds its last frame, and twinkles on from there
// as soon as the page scrolls or the pointer moves (design lead, 2026-12-15, to keep an idle page from working; the
// twinkle ran all the time until then).
// Only at the page's ends (design lead, 2026-12-14; behind the whole page from 2026-12-12): the stars show over the
// sections marked data-web-stars (the hero or page header, the closing call to action and the footer), and outside
// them the field thins out, star by star, over FADE px, so the middle of the page is plain. No layer covers them: each
// star has its own threshold, and the further from those sections, the fewer stars pass it; one near its threshold
// is fainter, so a star the parallax carries across the fade dims in or out instead of popping.
// Reduced motion: still, the field fixed to the page (no parallax), drawn again as the page scrolls.

// About one star per 9,000 px² of the screen, in a field 1,800px tall that repeats down the page.
const DENSITY = 1 / 9000
const FIELD = 1800
// The field moves at half the page's scroll.
const DEPTH = 0.5
// How far past the marked sections the stars thin out to none.
const FADE = 640
// Per star: x, y in the field, a weight, a core, a twinkle phase and its threshold.
const STRIDE = 6

// A section the stars show over, in the page's coordinates.
type Zone = { top: number; bottom: number }

// How many of the stars show at y on the page, from 1 over a marked section to 0 FADE px or more away from all of them.
function density(zones: Zone[], y: number) {
  let f = 0
  for (const z of zones) {
    const d = y < z.top ? z.top - y : y > z.bottom ? y - z.bottom : 0
    f = Math.max(f, 1 - d / FADE)
  }
  return f
}

type Stars = {
  // The element the marked sections are read from (the page, Page in lib/page.tsx, or the studio's frame), their places
  // on the page, and the page's height when they were read: they're read again when it changes.
  root: Element
  zones: Zone[]
  measured: number
  painter: DustPainter
  glow: string
  bright: string
  key: string
  stars: Float32Array
  off: Float32Array
  last: number
  hover: number
  still: boolean
  // What the last drawing showed: the canvas is cleared once and left blank in the middle of the page, and while
  // nothing moves it isn't drawn at all.
  blank: boolean
  // The twinkle's own clock, which runs only while the field is drawn, so it goes on from where it paused.
  twinkle: number
  scroll: number
  px: number
  py: number
  inside: boolean
  moving: boolean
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
  s.stars = new Float32Array(n * STRIDE)
  for (let i = 0; i < n; i += 1) {
    // Most stars small and in the middle tones, a few brighter and heavier; none so faint it disappears on the page.
    const core = 0.35 + 0.65 * rand() ** 1.5
    s.stars.set([rand() * width, rand() * FIELD, dustWeight(rand(), core), core, rand() * Math.PI * 2, rand()], i * STRIDE)
  }
  s.off = new Float32Array(n * 2)
}

function measure(s: Stars) {
  const height = s.root.scrollHeight
  if (height === s.measured) return
  s.measured = height
  s.zones = [...s.root.querySelectorAll("[data-web-stars]")].map((el) => {
    const r = el.getBoundingClientRect()
    return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY }
  })
}

const scene: CanvasScene<Stars> = {
  setup: (_size, p, canvas) => ({
    root: canvas.closest("[data-web-page]") ?? canvas.parentElement?.parentElement ?? document.body,
    zones: [],
    measured: -1,
    painter: new DustPainter(),
    glow: p.glow,
    bright: p.bright,
    key: "",
    stars: new Float32Array(0),
    off: new Float32Array(0),
    last: -1,
    hover: 0,
    still: matchMedia("(prefers-reduced-motion: reduce)").matches,
    blank: false,
    twinkle: 0,
    scroll: -1,
    px: 0,
    py: 0,
    inside: false,
    moving: true,
  }),
  draw(ctx, s, t, pointer, { width, height }) {
    layout(s, width)
    const dt = s.last < 0 ? 0 : Math.min(Math.max(t - s.last, 0), 0.1)
    s.last = t
    const scroll = window.scrollY
    measure(s)
    // In the middle of a page, far from every marked section, there's nothing to draw: clear it once.
    if (!s.zones.some((z) => z.bottom + FADE > scroll && z.top - FADE < scroll + height)) {
      if (!s.blank) ctx.clearRect(0, 0, width, height)
      s.blank = true
      return
    }
    const idle = scroll === s.scroll && pointer.x === s.px && pointer.y === s.py && pointer.inside === s.inside && !s.moving
    if (idle && !s.blank) return
    s.blank = false
    s.twinkle += dt
    s.scroll = scroll
    s.px = pointer.x
    s.py = pointer.y
    s.inside = pointer.inside
    ctx.clearRect(0, 0, width, height)
    let moving = Math.abs((pointer.inside ? 1 : 0) - s.hover) > 0.001
    s.hover += ((pointer.inside ? 1 : 0) - s.hover) * (1 - Math.exp(-dt * 4))
    const ease = Math.min(1, dt * 6)
    const shift = scroll * (s.still ? 1 : DEPTH)
    const painter = s.painter
    painter.begin()
    const n = s.stars.length / STRIDE
    for (let i = 0; i < n; i += 1) {
      const k = i * STRIDE
      const x = s.stars[k]!
      // The field repeats down the page; a star is drawn once for each copy on screen.
      let y = (((s.stars[k + 1]! - shift) % FIELD) + FIELD) % FIELD
      if (y > height + 8) continue
      const wgt = s.stars[k + 2]!
      const core = s.stars[k + 3]!
      const twinkle = 0.7 + 0.3 * Math.sin(s.twinkle * 0.6 + s.stars[k + 4]!)
      const threshold = s.stars[k + 5]!
      // The pointer parts them, as every dust pattern (a magnet on Home B, dust.ts).
      const [tx, ty] = dustMove(x - pointer.x, y - pointer.y, s.hover)
      const ox = (s.off[i * 2] ?? 0) + (tx - (s.off[i * 2] ?? 0)) * ease
      const oy = (s.off[i * 2 + 1] ?? 0) + (ty - (s.off[i * 2 + 1] ?? 0)) * ease
      if (Math.abs(ox - (s.off[i * 2] ?? 0)) > 0.01 || Math.abs(oy - (s.off[i * 2 + 1] ?? 0)) > 0.01) moving = true
      s.off[i * 2] = ox
      s.off[i * 2 + 1] = oy
      for (; y < height + 8; y += FIELD) {
        // Shown in full where the density clears its threshold by a fifth, faint just above it, gone under it.
        const shown = Math.min(1, (density(s.zones, y + scroll) * 1.25 - threshold) / 0.25)
        if (shown <= 0) continue
        painter.add(x + ox, y + oy, wgt, core, Math.min(1, dustStrength(wgt, core) * 1.3 * twinkle) * shown)
      }
    }
    painter.end(ctx, s.glow, s.bright)
    s.moving = moving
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
    let last = { x: -1e4, y: -1e4 }
    const move = (ev: PointerEvent) => {
      last = { x: ev.clientX, y: ev.clientY }
      target().dispatchEvent(new PointerEvent("pointermove", { clientX: ev.clientX, clientY: ev.clientY }))
    }
    const leave = () => target().dispatchEvent(new PointerEvent("pointerleave"))
    // Reduced motion draws one frame at a time: as the page scrolls, a pointer event asks the canvas for the next one.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const scrolled = () => {
      if (still) target().dispatchEvent(new PointerEvent("pointermove", { clientX: last.x, clientY: last.y }))
    }
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("scroll", scrolled, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("scroll", scrolled)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [])
  return (
    <div ref={host} aria-hidden className={cn("pointer-events-none fixed inset-0 -z-10", className)}>
      <SceneCanvas scene={scene} />
    </div>
  )
}
