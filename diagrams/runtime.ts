// The diagram system's canvas runtime, with no framework (2026-12-01; it was the website's web/visuals/scene.tsx, which
// now runs on it): it sizes a canvas, reads the colors, watches the theme, the family, the pointer and visibility, and
// draws only on screen, one still frame for reduced motion (or when asked). Every diagram, on the website, in qdrant.tech's
// Hugo build, in a deck, in a social post or in the product, runs on it. Colors come from CSS variables,
// `--qd-diagram-<key>` by default (diagrams.css), so a diagram follows the theme and the family (data-diagram-tone) of
// whatever holds it; the website's own scenes (its patterns, the globe) pass their own reader for `--web-scene-<key>`.
// React uses it through canvas.tsx (SceneCanvas); any other page through mountScene, here or in dist/diagrams.js.
export const KEYS = [
  "bg",
  "star",
  "dim",
  "grid",
  "line",
  "label",
  "surface",
  "haze",
  "violet",
  "glow",
  "bright",
  "accent",
  // Qdrant's brandmark: amaranth, even where a page draws Qdrant's own parts (accent) in another color (2026-12-15).
  "brand",
  "plum",
  "faint",
  "ramp-0",
  "ramp-1",
  "ramp-2",
  "ramp-3",
  "ramp-4",
  // Categorical series for a diagram with several groups (tenants, clusters, documents), indigo always first: indigo,
  // teal, blue, orange, purple (design lead, 2026-12-11; the charts' order, teal first, before).
  "series-1",
  "series-2",
  "series-3",
  "series-4",
  "series-5",
] as const

export type PaletteKey = (typeof KEYS)[number]
export type Palette = Record<PaletteKey, string> & { mono: string }
export type Size = { width: number; height: number; dpr: number }
export type Pointer = { x: number; y: number; inside: boolean; clicks: number }

export type CanvasScene<S> = {
  // Builds the scene for a size and the theme's colors: on load, on resize and when the theme changes. It also gets
  // the canvas, for a scene that reads the page around it (the Space pattern keeps its stars off the section's text).
  setup: (size: Size, palette: Palette, canvas: HTMLCanvasElement) => S
  // Draws one frame, in CSS pixels. t is in seconds.
  draw: (
    ctx: CanvasRenderingContext2D,
    state: S,
    t: number,
    pointer: Pointer,
    size: Size
  ) => void
  // Still scenes draw once, and again when the pointer moves.
  animate?: boolean
}

// Reads a palette from CSS variables named `<prefix><key>`, on an element (a scene's canvas). The diagram system's
// prefix is `--qd-diagram-`; its values are in diagrams.css.
export function readPalette(el: Element, prefix = "--qd-diagram-"): Palette {
  const style = getComputedStyle(el)
  const palette = {
    mono: style.getPropertyValue("--qd-font-family-mono").trim() || "monospace",
  } as Palette
  for (const key of KEYS)
    palette[key] =
      style.getPropertyValue(`${prefix}${key}`).trim() || "transparent"
  return palette
}

export type PaletteReader = (el: Element) => Palette

// Any CSS color as [r, g, b] (0 to 255), read back from a 1px canvas.
const rgbCache = new Map<string, [number, number, number]>()
export function rgb(color: string): [number, number, number] {
  const cached = rgbCache.get(color)
  if (cached) return cached
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return [0, 0, 0]
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data
  const value: [number, number, number] = [r, g, b]
  rgbCache.set(color, value)
  return value
}

// A palette color with an alpha, for gradients.
export function alpha(color: string, a: number) {
  const [r, g, b] = rgb(color)
  return `rgb(${r} ${g} ${b} / ${a})`
}

// Clears the frame and paints the scene's background (--qd-diagram-bg is transparent, so the surface behind shows). Set it to lay the
// scene over another background.
export function clear(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  w: number,
  h: number
) {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, w, h)
}

export type Loop = {
  // Draw one finished frame and stop, as for reduced motion: for a render to an image (a deck, a social post).
  still?: boolean
  // Draw everything this many times larger: a 1080px post at 2 draws a 540px diagram at twice the size, so 12px labels
  // read at 24px, the kit's sizes unchanged.
  scale?: number
  setup: (size: Size, palette: Palette) => void
  frame: (t: number, pointer: Pointer) => void
  animate: boolean
}

// Runs a scene on a canvas: sizes it, watches the theme, the pointer and visibility, and calls frame().
// Returns the cleanup.
export function runLoop(
  canvas: HTMLCanvasElement,
  loop: Loop,
  read: PaletteReader = readPalette
) {
  const host = canvas.parentElement ?? canvas
  const reduce =
    loop.still || matchMedia("(prefers-reduced-motion: reduce)").matches
  const pointer: Pointer = { x: 0, y: 0, inside: false, clicks: 0 }
  const start = performance.now()
  let ready = false
  let visible = false
  let raf = 0

  // The scene's clock stops while it doesn't draw (off screen, a hidden tab): any gap between frames over 250ms is
  // taken out of the time it sees, so it carries on where it stopped. Counting that time, a scene easing toward a
  // time-based target raced to catch up on its return: the home planet spun several times after a scroll back up
  // (qdrant.tech's port, KIT-PENDING, 2026-12-16).
  let paused = 0
  let last = -1
  const clock = (now: number) => {
    const t = (now - start) / 1000
    if (last >= 0 && t - last > 0.25) paused += t - last - 1 / 60
    last = t
    return t - paused
  }

  const draw = (now: number) => {
    raf = 0
    if (!ready) return
    loop.frame(reduce ? 12 : clock(now), pointer)
    if (loop.animate && !reduce && visible && !document.hidden)
      raf = requestAnimationFrame(draw)
  }
  const request = () => {
    if (!raf && visible) raf = requestAnimationFrame(draw)
  }
  let stopped = false
  const build = () => {
    if (stopped) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    const k = loop.scale ?? 1
    loop.setup(
      { width: rect.width / k, height: rect.height / k, dpr: dpr * k },
      read(canvas)
    )
    ready = true
    request()
  }
  const move = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    pointer.x = (event.clientX - rect.left) / (loop.scale ?? 1)
    pointer.y = (event.clientY - rect.top) / (loop.scale ?? 1)
    pointer.inside = true
    request()
  }
  const leave = () => {
    pointer.inside = false
    request()
  }
  const click = () => {
    pointer.clicks += 1
    request()
  }

  const resize = new ResizeObserver(build)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    request()
  })
  const theme = new MutationObserver(build)
  resize.observe(canvas)
  seen.observe(canvas)
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "class"],
  })
  // A scene also takes its colors from the elements around it: a diagram's family (data-diagram-tone) or a section's
  // own theme. When one of those changes on an element that holds this canvas, read the colors again.
  const around = new MutationObserver((records) => {
    if (
      records.some(
        (r) => r.target instanceof Element && r.target.contains(canvas)
      )
    )
      build()
  })
  around.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: [
      "data-diagram-tone",
      "data-theme",
      "data-web-pattern-tone",
    ],
  })
  host.addEventListener("pointermove", move)
  host.addEventListener("pointerleave", leave)
  host.addEventListener("click", click)
  document.addEventListener("visibilitychange", request)
  // Labels are drawn in Mona Sans Mono: draw again once the fonts are in.
  document.fonts?.ready.then(build)

  return () => {
    stopped = true
    cancelAnimationFrame(raf)
    resize.disconnect()
    seen.disconnect()
    theme.disconnect()
    around.disconnect()
    host.removeEventListener("pointermove", move)
    host.removeEventListener("pointerleave", leave)
    host.removeEventListener("click", click)
    document.removeEventListener("visibilitychange", request)
  }
}

// Scenes on a website page start once the page has loaded and the browser is idle, so their setup and first frames
// don't compete with loading the page, and fade in when they do (qdrant.tech's port: about 15% less script time
// while loading its home on a slowed phone, 2026-12-16). A slow third-party script holding the load event back makes
// them wait 4s at most. runLoop still decides when a started scene draws: only on screen, in a visible tab. A page's
// main visual in view as it opens doesn't wait (SceneCanvas's eager, the home hero's planet, 2026-12-17).
let loaded: Promise<void> | null = null
const pageLoaded = () =>
  (loaded ??= new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window
        ? requestIdleCallback(() => resolve(), { timeout: 1000 })
        : setTimeout(resolve, 200)
    if (document.readyState === "complete") idle()
    else {
      addEventListener("load", idle, { once: true })
      setTimeout(resolve, 4000)
    }
  }))

// Calls start() once the page has loaded (pageLoaded), fading the canvas in from there (at once for reduced motion),
// and marks it data-live. Returns the cleanup, which also cancels a start still waiting.
export function afterLoad(canvas: HTMLCanvasElement, start: () => () => void) {
  let stop: (() => void) | null = null
  let cancelled = false
  const fade = !matchMedia("(prefers-reduced-motion: reduce)").matches
  if (fade && !canvas.dataset.live) canvas.style.opacity = "0"
  void pageLoaded().then(() => {
    if (cancelled) return
    stop = start()
    canvas.dataset.live = ""
    if (fade) {
      canvas.style.transition = "opacity 400ms ease-out"
      requestAnimationFrame(() => (canvas.style.opacity = ""))
    }
  })
  return () => {
    cancelled = true
    stop?.()
  }
}

// Runs a scene on a canvas without React, for any page: a deck, a social post, a docs figure. The canvas fills its
// positioned parent (set its CSS width and height to 100%). Returns the cleanup.
export function mountScene<S>(
  canvas: HTMLCanvasElement,
  scene: CanvasScene<S>,
  options: { read?: PaletteReader; still?: boolean; scale?: number } = {}
) {
  const read = options.read ?? readPalette
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  let state: S | null = null
  let size: Size = { width: 0, height: 0, dpr: 1 }
  return runLoop(
    canvas,
    {
      animate: scene.animate ?? true,
      still: options.still,
      scale: options.scale,
      setup(next, palette) {
        size = next
        state = scene.setup(next, palette, canvas)
      },
      frame(t, pointer) {
        if (!state) return
        ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0)
        scene.draw(ctx, state, t, pointer, size)
        canvas.dataset.drawn = ""
      },
    },
    read
  )
}
