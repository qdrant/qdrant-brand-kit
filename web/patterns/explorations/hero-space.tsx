"use client"

import * as React from "react"

import { definePattern, type PatternDefinition, type PatternNote } from "../types"
import "./hero-lab/hero-space.css"
import { ledFieldCalm } from "./signature"

// Hero space (marketing designer, 2026-11-27): three hero backgrounds from the marketing designer's hero lab, built
// apart on three.js and brought in as they are. hero-lab/ is the lab's export with performance changes made here
// (2026-11-27, listed at the top of its README, to carry back into the lab); this file only mounts them as patterns:
// - it mounts a concept when its section comes near the screen and destroys it, WebGL context included, when it
//   scrolls away (the lab only pauses it), and again when the theme changes;
// - it passes the website's background, which picks the version (on a light one the kit draws ink instead of light,
//   2026-11-27), Mona Sans Mono for the readouts (the lab's default is Geist Mono), a quiet
//   zone over the section's heading, text and buttons, and the section's main button as the boost;
// - it places the planet and the galaxy for the room the section has: in the band under the content when the
//   section has one (the Component Explorations add 340px, like the lab's spacer), or fitted to the hero as it is
//   (Pages Explorations), where the band doesn't exist;
// - in a 50/50 hero (the split layout, 2026-11-30), it takes the section's right half instead, down to the bottom of
//   the columns, so the text on the left and the proof points under the columns stay on the plain page, and centers
//   the planet, the galaxy or the nebula there;
// - on the LED field (2026-11-30, EX-01): Vector galaxy's planet as it is, without its space (no stars, no Milky Way),
//   over the Signature set's LED field, blended so the LEDs show wherever the planet isn't (lighten on dark, darken on
//   light, where the kit draws ink).

type Concept = "vector-galaxy" | "galaxy-zoom" | "deep-field-data"
type Options = Record<string, unknown>
type Handle = { destroy(): void; setBoost(level: number): void }

const LOAD: Record<Concept, () => Promise<{ mount: (el: HTMLElement, options?: Options) => Handle }>> = {
  "vector-galaxy": () => import("./hero-lab/concepts/vector-galaxy.js"),
  "galaxy-zoom": () => import("./hero-lab/concepts/galaxy-zoom.js"),
  "deep-field-data": () => import("./hero-lab/concepts/deep-field-data.js"),
}

// Real (marketing designer, 2026-11-29): each concept in the colors a photograph of it would have, not the brand's.
// space: the stars and the Milky Way (darkest, middle, brightest); data: the planet, the galaxy or the nebula; lines:
// the kNN lines; core: a galaxy's bulge; cross: the query's crosshair.
const REAL: Record<Concept, Options> = {
  // A planet of rust and brown bands, like Jupiter or Mars, not a pale yellow that reads as a sun (2026-11-29), over a
  // warm Milky Way and stars in real stars' colors (starColors: blue, white, yellow, orange, red).
  "vector-galaxy": {
    space: ["#2B2622", "#B9A68C", "#F3EEE6"],
    data: ["#3A1D0E", "#8E4E26", "#C97A40"],
    gain: 0.9,
    lines: ["#B8743F", "#DE9A62"],
    cross: "#F5F1EA",
    starColors: true,
  },
  // A spiral galaxy: blue arms of young stars, a warm yellow bulge of old ones, white field stars.
  "galaxy-zoom": {
    space: ["#2A2C33", "#C9CCD6", "#F4F6FB"],
    data: ["#2C3F78", "#8FA9E6", "#CFDCFF"],
    core: "#FFE2A8",
    gain: 1,
  },
  // An emission nebula as a true-color photograph shows it: brown dust, a dusty rose glow, oxygen's teal where it's
  // densest, white stars. A rose, not the brand's amaranth.
  "deep-field-data": {
    space: ["#2A2A30", "#E9E4DC", "#F4F6FF"],
    data: ["#4A2A22", "#C87A86", "#A6E3DF"],
    gain: 0.95,
  },
}

// Any CSS color (oklch, color-mix…) as rgb(), which three.js reads, through a 1px canvas.
let probe: CanvasRenderingContext2D | null = null
function rgbOf(css: string) {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!probe) return "#0b0f19"
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = css
  probe.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data
  return `rgb(${r}, ${g}, ${b})`
}

// Where the section's content is, in fractions of the layer: the heading block (heading, text, buttons) for the
// quiet zone, and the bottom of the lowest text (the stats row) for the band under it.
function measure(scope: HTMLElement, layer: HTMLElement) {
  const box = layer.getBoundingClientRect()
  const W = Math.max(1, box.width)
  const H = Math.max(1, box.height)
  const heading = scope.querySelector("h1, h2")
  const block = heading?.parentElement?.getBoundingClientRect()
  let bottom = 0
  scope.querySelectorAll("h1, h2, p, li, a").forEach((el) => {
    if (el.closest(".web-pattern")) return
    bottom = Math.max(bottom, el.getBoundingClientRect().bottom - box.top)
  })
  const quietZone = block
    ? {
        x: (block.left + block.width / 2 - box.left) / W,
        y: (block.top + block.height / 2 - box.top) / H,
        rx: (block.width / 2 / W) * 1.15,
        ry: (block.height / 2 / H) * 1.3,
      }
    : null
  return { W, H, quietZone, band: Math.max(0, H - bottom - 24), bandTop: bottom / H }
}

// The 50/50 hero (2026-11-30): when the heading sits in the section's left half (a split hero from lg; below, the
// columns stack and the heading spans the page), the space's box, in px from the section's edges: the right half,
// down to 24px under the columns. Null for any other layout.
function splitBox(scope: HTMLElement) {
  const heading = scope.querySelector("h1, h2")
  const columns = heading?.closest(".grid")
  if (!heading || !columns) return null
  const s = scope.getBoundingClientRect()
  const h = heading.getBoundingClientRect()
  if (h.left + h.width / 2 > s.left + s.width * 0.45) return null
  return { left: s.width / 2, bottom: Math.max(0, s.bottom - columns.getBoundingClientRect().bottom - 24) }
}

// The color under the section: its own background, or the first one behind it.
function pageColor(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    const c = getComputedStyle(node).backgroundColor
    if (c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c)) return rgbOf(c)
  }
  return "#0b0f19"
}

// Each concept's position for the room it has. Fractions of the layer, as in the lab's README.
function place(concept: Concept, m: ReturnType<typeof measure>, split: boolean): Options {
  // In the 50/50 hero's right half, in its middle, a little larger than in a band.
  if (split) {
    if (concept === "vector-galaxy") return { planet: { x: 0.5, y: 0.54, size: 0.19 } }
    if (concept === "galaxy-zoom") return { galaxy: { x: 0.5, y: 0.52, size: 0.46 } }
    return { nebula: { y: 0.5, angle: -30 } }
  }
  const roomy = m.band >= 240
  const mid = m.bandTop + (1 - m.bandTop) / 2
  if (concept === "vector-galaxy") {
    // In the band, the kNN chip (1.28 radii above the planet's center) clears the stats and the planet (1 radius
    // below) the bottom. Without it, the planet rises from the bottom edge, under the stats, without the chip and
    // the record tag, which would land on them.
    if (!roomy) return { planet: { x: 0.5, y: 1.02, size: 0.2 }, labels: false }
    const R = Math.min(m.H * 0.17, m.band / 2.35)
    return { planet: { x: 0.5, y: (m.bandTop * m.H + 24 + 1.3 * R) / m.H, size: R / m.H } }
  }
  if (concept === "galaxy-zoom") return roomy ? { galaxy: { x: 0.5, y: mid + 0.04 } } : { galaxy: { x: 0.5, y: 0.98 } }
  return { nebula: { y: roomy ? mid : 0.62, angle: -30 } }
}

// extra: options over the concept's own; blend: drawn over another layer (lighten on dark, darken on light), so
// what's under it shows wherever the scene is only its background.
function HeroSpaceLayer({ concept, extra, blend = false }: { concept: Concept; extra?: Options; blend?: boolean }) {
  const host = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const layer = host.current
    const scope = layer?.closest(".web-pattern")?.parentElement as HTMLElement | null
    if (!layer || !scope) return
    let handle: Handle | null = null
    let near = false
    let run = 0
    let split = false

    const stop = () => {
      run += 1
      handle?.destroy()
      handle = null
    }
    const start = () => {
      stop()
      const mine = run
      // Measured once the fonts are in: the heading's size, so the quiet zone, changes with them.
      void Promise.all([LOAD[concept](), document.fonts?.ready]).then(([{ mount }]) => {
        if (mine !== run || !near) return
        const style = getComputedStyle(layer)
        // The 50/50 hero: the right half, its left and bottom edges fading into the page.
        const box = splitBox(scope)
        split = box !== null
        // On the section's own color in the 50/50 hero, so its edges melt into the page (--web-scene-bg is the cards'
        // color, a step lighter than the page in light).
        const background = box ? pageColor(scope) : rgbOf(style.getPropertyValue("--web-scene-bg").trim() || "#0b0f19")
        layer.style.setProperty("--hs-bg", background)
        layer.style.left = box ? `${box.left}px` : ""
        layer.style.bottom = box ? `${box.bottom}px` : ""
        layer.style.maskImage = box ? "linear-gradient(to right, transparent, #000 22%)" : ""
        const m = measure(scope, layer)
        // The website's Pattern color (web.css): Primary makes the data amaranth (the planet, the galaxy, the data
        // stars and their values) and the space neutral grays (2026-11-27); Real, the colors of a real photograph
        // (2026-11-29, these three only).
        const tone = layer.closest("[data-web-pattern-tone]")?.getAttribute("data-web-pattern-tone")
        handle = mount(layer, {
          ...(tone === "primary" || tone === "real" ? { tone } : {}),
          ...(tone === "real" ? { colors: REAL[concept] } : {}),
          // Vector galaxy's space is gray in Secondary too, as in Primary (2026-11-29): only the planet is indigo.
          ...(concept === "vector-galaxy" ? { neutralSpace: true } : {}),
          background,
          monoFont: style.getPropertyValue("--qd-font-family-mono").trim() || "ui-monospace, monospace",
          // No text over the right half: nothing to quiet.
          quietZone: split ? null : m.quietZone,
          boostOn: scope.querySelector("a") ?? null,
          ...place(concept, m, split),
          ...extra,
        })
        layer.style.mixBlendMode = blend ? (layer.classList.contains("hs-light") ? "darken" : "lighten") : ""
        // The bottom edge fades on the canvas itself: two fades composited in one mask leave a hairline seam at the
        // layer's left edge in Chrome.
        const canvas = layer.querySelector<HTMLElement>("canvas.hs-canvas")
        if (canvas) canvas.style.maskImage = box ? "linear-gradient(to top, transparent, #000 14%)" : ""
      })
    }

    // Holds a WebGL context only near the screen: browsers keep about 16 at once.
    const io = new IntersectionObserver(
      ([entry]) => {
        const was = near
        near = entry?.isIntersecting ?? false
        if (near && !was) start()
        else if (!near && was) stop()
      },
      { rootMargin: "200px" }
    )
    io.observe(layer)
    // Mount again when the hero switches between 50/50 and stacked (at lg), or its columns change height.
    let last = ""
    const ro = new ResizeObserver(() => {
      const box = splitBox(scope)
      const key = box ? `${Math.round(box.left)},${Math.round(box.bottom)}` : "none"
      if (key === last) return
      const first = last === ""
      last = key
      if (!first && near && (box !== null || split)) start()
    })
    ro.observe(scope)
    // The background color is read once per mount: mount again when the theme changes.
    const theme = new MutationObserver(() => {
      if (near) start()
    })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] })
    // And when the Pattern color changes, wherever it's set (only that attribute: mounting itself changes classes).
    // Its own observer: a second observe() on the same node would replace the first one's options.
    const tone = new MutationObserver(() => {
      if (near) start()
    })
    tone.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-web-pattern-tone"],
    })

    return () => {
      io.disconnect()
      ro.disconnect()
      theme.disconnect()
      tone.disconnect()
      stop()
    }
  }, [concept, extra, blend])

  return (
    <div
      ref={host}
      aria-hidden
      className="pointer-events-none absolute inset-0"
      // The lab's labels read the page's colors from these.
      style={
        {
          "--fg": "var(--foreground)",
          "--muted-fg": "var(--muted-foreground)",
          "--line": "var(--web-line)",
          "--hs-mono": "var(--qd-font-family-mono)",
        } as React.CSSProperties
      }
    />
  )
}

// ---- Where they stretch the rules ---------------------------------------------------------------------------------

const ENGINE: PatternNote = {
  rule: "Canvas and WebGL visuals run on visuals/scene.tsx",
  source: "web/AGENTS.md, How sections are built",
  text: "It runs on three.js with the hero lab's own runtime (hero-lab/kit.js), not on the website's scene engine or the three.js stage in three/.",
}
const REAL_NOTE: PatternNote = {
  rule: "Brand colors only",
  source: "AGENTS.md; primitives/colors",
  text: "Its Real colors (2026-11-29) are a real photograph's: a rust and brown planet under stars in real stars' colors, a galaxy's blue arms and warm core, a nebula's red and teal, warm and white stars. None of them is a brand primitive.",
}
const COLORS: PatternNote = {
  rule: "In the website's variables, never a hex",
  source: "web/AGENTS.md, Adding a pattern",
  text: "Its colors are fixed in the shaders (indigo-900, indigo-600, indigo-400, amaranth-600, all brand primitives), not read from --web-scene-*. In dark it adds them as light; in light (2026-11-27) it lays them down as indigo ink, darker where the dark version is brighter. With the Pattern color Primary (2026-11-27), the data (the planet, the galaxy, Deep field's clouds, the data stars, their values and the cursor's marks) is amaranth and the space (stars, Milky Way) neutral grays; Vector galaxy's space is neutral gray in Secondary too (2026-11-29).",
}
const TEXT: PatternNote = {
  rule: "A pattern never holds text",
  source: "web/patterns/types.ts",
  text: "It shows readouts in Mona Sans Mono beside the cursor (values, a record tag, the zoom or the vector count).",
}
const GLOW: PatternNote = {
  rule: "Space comes from light, type and motion, never glow",
  source: "design-system/DESIGN.md",
  text: "Halos, an Einstein ring and star spikes are glows, drawn in the shader.",
}
const CURSOR: PatternNote = {
  rule: "Slow or still, and subtle",
  source: "web/AGENTS.md, Adding a pattern",
  text: "It follows the cursor closely and drifts on its own when nobody points; clicks send a wave and the main button's hover boosts it.",
}
const UNDER: PatternNote = {
  rule: "No pattern marks under letters",
  source: "Patterns brief (marketing designer)",
  text: "A quiet zone dims it behind the heading and buttons, but the stats row has none: without the band, points can pass under the stats.",
}

const make = (concept: Concept, def: Omit<PatternDefinition, "Layer" | "status" | "kind">): PatternDefinition =>
  definePattern({
    ...def,
    kind: "background",
    status: "exploring",
    tones: ["real"],
    Layer: () => <HeroSpaceLayer concept={concept} />,
  })

// The planet with no space around it: no stars or star powder, no Milky Way (which also skips its cost).
const NO_SPACE: Options = { space: 0, milkyWay: 0 }

export const heroSpacePatterns: PatternDefinition[] = [
  make("vector-galaxy", {
    id: "hero-space-vector-galaxy",
    name: "Hero space: Vector galaxy",
    description:
      "A ringed planet of 4,500 vectors over a faint Milky Way; the cursor is a kNN query that lights its five nearest points and tags the closest record.",
    notes: [ENGINE, COLORS, REAL_NOTE, TEXT, GLOW, CURSOR, UNDER],
  }),
  make("galaxy-zoom", {
    id: "hero-space-galaxy-zoom",
    name: "Hero space: Galaxy zoom",
    description:
      "A spiral galaxy of data points; the cursor is a loupe that magnifies about 3.5 times and shows some of the points as values.",
    notes: [ENGINE, COLORS, REAL_NOTE, TEXT, CURSOR, UNDER],
  }),
  make("deep-field-data", {
    id: "hero-space-deep-field",
    name: "Hero space: Deep field, data",
    description:
      "A nebula band with three layers of stars and grain; the cursor bends space like a gravitational lens and the stars near it show values.",
    notes: [ENGINE, COLORS, REAL_NOTE, TEXT, GLOW, CURSOR, UNDER],
  }),
  // Vector galaxy on the LED field (marketing designer, 2026-11-30): the planet as it is, its space replaced by the
  // Signature set's LED field, calm (no light under the pointer), so the composition is clean and simple. EX-01 uses it.
  definePattern({
    id: "hero-space-vector-galaxy-led",
    name: "Hero space: Vector galaxy on LED field",
    kind: "background",
    status: "exploring",
    tones: ["real"],
    description:
      "Vector galaxy's ringed planet and its kNN cursor, as they are, over the LED field instead of a starry space: the panel's dots barely there, white stars drifting across it. Only the planet answers the cursor (2026-11-30).",
    notes: [ENGINE, COLORS, REAL_NOTE, TEXT, GLOW, CURSOR, ...(ledFieldCalm.notes ?? [])],
    Layer: () => (
      <>
        <ledFieldCalm.Layer />
        <HeroSpaceLayer concept="vector-galaxy" extra={NO_SPACE} blend />
      </>
    ),
  }),
]
