"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { ArrowLink } from "../lib/arrow-link"
import { ASSETS } from "../lib/assets"
import { CodePanel } from "../lib/code-panel"
import { CopyButton } from "../lib/copy-button"
import { Icon } from "../lib/icon"
import { heading } from "../lib/type"
import { PatternLayers } from "../patterns"
import { threeVisual } from "../patterns/explorations/three"
import { MonoImage } from "../lib/mono-image"
import { ScrambleText } from "../lib/scramble-text"
import { tabClass } from "../lib/tabs"
import { useReducedMotion } from "../lib/use-reduced-motion"
import { GlassCube3D } from "./glass-cube-3d"

// DRAFT for review (PMM, 2026-12-04), from the Homepage Brief review (Neil, Daniel, Dec 3) and Meina and Daniel's 1:1:
// - ShapeHero: the hero as a coded animation instead of a static diagram or the planet. Two options to compare, a
//   triangle (accuracy, speed, cost: Daniel's concept) and a hexagon (six axes, the Vector Space Day radar charts that
//   form the Qdrant mark: Neil). The shape reshapes as it cycles through presets, each with the Qdrant settings
//   behind it (docs: manage-data/indexing hnsw_config, manage-data/quantization TurboQuant, the default since the Dec 4
//   1:1, and ops-configuration/memory-tiers, where "memory": "cold" replaces the deprecated on_disk since 1.19).
//   Since Dec 4 (Neil) the page shows the hexagon only, bare, with no plate, over the Hex parts pattern.
// - FlipVisual: a tile that flips between faces ("Code", "Concept", "In action"), on its own and on click.
// - ResultsDemo: search results "in action", one e-commerce thread (electronics) through every row (Daniel's
//   Composable Homepage Results). Products and stores are made up, for illustration.

// Steps through `count` options every `ms` until the reader picks one.
function useCycle(count: number, ms: number) {
  const still = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  // A click holds the cycle, but only for the timing it was clicked under: switching Flips back to Auto (a new ms)
  // starts it again (Dec 4 review: a visual clicked once never moved again in Auto).
  const [heldFor, setHeldFor] = React.useState<number | null>(null)
  const held = heldFor === ms
  React.useEffect(() => {
    if (still || held || count < 2 || ms <= 0) return
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), ms)
    return () => window.clearInterval(t)
  }, [still, held, count, ms])
  return { index, pick: (i: number) => { setHeldFor(ms); setIndex(i) } }
}

// (Neil, Dec 11 Slack): "Anything we can animate on these card graphics?" (proposal for the design lead): a looping Web
// Animation on one element, as a callback ref; nothing runs for reduced motion, so the element shows its still state.
// Pass module-level frames and timing (stable references), or the loop restarts on every render.
function useLoop(frames: Keyframe[], timing: KeyframeAnimationOptions) {
  const still = useReducedMotion()
  return React.useCallback((el: Element | null) => {
    if (still || !el) return
    const a = el.animate(frames, { iterations: Infinity, ...timing })
    return () => a.cancel()
  }, [still, frames, timing])
}
function Loop({ frames, timing, children }: { frames: Keyframe[]; timing: KeyframeAnimationOptions; children: (ref: React.RefCallback<Element>) => React.ReactNode }) {
  return <>{children(useLoop(frames, timing))}</>
}

// Eases an array of numbers toward its target.
// The shape morphs in 900ms with a slow start and a slow stop (ease-in-out cubic), like the site's anchor scrolling
// (design lead, 2026-12-10: 700ms easing out read too fast).
function useTween(target: number[], ms = 900) {
  const [value, setValue] = React.useState(target)
  const from = React.useRef(target)
  React.useEffect(() => {
    const start = performance.now()
    const begin = from.current
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms)
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const next = target.map((v, i) => (begin[i] ?? v) + (v - (begin[i] ?? v)) * e)
      from.current = next
      setValue(next)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target.join(","), ms])
  return value
}

// `text`: an optional one-line description over the config lines. `config` is optional: a page's presets may have none.
type Preset = { name: string; text?: string; values: number[]; config?: string[] }
// The instrument's axes and its "Tune for" presets; a page can pass its own (the vector search page's workloads),
// with an optional `caption` line under the radial.
export type ShapeDef = { axes: string[]; presets: Preset[]; caption?: string }

const TRIANGLE = {
  axes: ["Accuracy", "Speed", "Cost"],
  presets: [
    { name: "Accuracy", values: [0.96, 0.5, 0.42], config: ['"hnsw_config": { "m": 32, "ef_construct": 256 }', '"params": { "hnsw_ef": 256 }'] },
    { name: "Speed", values: [0.72, 0.96, 0.58], config: ['"turbo": { "bits": "bits4", "memory": "pinned" }', '"quantization": { "rescore": true, "oversampling": 2.0 }'] },
    { name: "Cost", values: [0.68, 0.56, 0.96], config: ['"vectors": { "memory": "cold" }', '"turbo": { "bits": "bits2" }'] },
  ] as Preset[],
}

// The hexagon's own presets (PMM, 2026-12-04): each axis that moves is moved by a line on screen, from the docs.
// Accuracy: a denser graph and a wider search (manage-data/indexing). Speed: TurboQuant at 4 bits pinned in RAM
// (manage-data/quantization) plus indexed_only, which skips data not yet indexed, so Freshness drops
// (search/low-latency-search). Cost: originals cold on disk, 2-bit TurboQuant pinned (ops-configuration/memory-tiers),
// so Footprint and Cost gain, Accuracy and Latency give. Higher is better on every axis (Footprint: less RAM).
// ponytail: shapes are illustrative, not measured; swap in benchmark numbers when we have them.
const HEXAGON = {
  axes: ["Accuracy", "Latency", "Throughput", "Cost", "Footprint", "Freshness"],
  // Speed first, the one the hero opens on (design lead, 2026-12-10).
  presets: [
    { name: "Speed", values: [0.74, 0.96, 0.92, 0.62, 0.7, 0.5], config: ['"turbo": { "bits": "bits4", "memory": "pinned" }', '"params": { "indexed_only": true }'] },
    { name: "Accuracy", values: [0.96, 0.5, 0.45, 0.42, 0.4, 0.9], config: ['"hnsw_config": { "m": 32, "ef_construct": 256 }', '"params": { "hnsw_ef": 256 }'] },
    { name: "Cost", values: [0.66, 0.55, 0.56, 0.96, 0.96, 0.9], config: ['"vectors": { "memory": "cold" }', '"turbo": { "bits": "bits2", "memory": "pinned" }'] },
  ] as Preset[],
}

const SIZE = 360
const C = SIZE / 2
const R = 132

function corner(i: number, n: number, r: number) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const
}

const ring = (n: number, r: number) => Array.from({ length: n }, (_, i) => corner(i, n, r).join(",")).join(" ")

// The frame as a big glass cube (design lead, 2026-12-10, Home A: "very subtle", a cube rather than a slab): a
// hexagon with a corner on top is an isometric cube's outline, so its three faces fill it, the top lightest, the left
// in between, the right darkest, like the amaranth cube at its center. Its inner edges are the axes to the top-right,
// bottom and top-left corners, lit a little more; light catches the top face's outer edges. No blur.
function GlassFrame({ id }: { id: string }) {
  const P = Array.from({ length: 6 }, (_, i) => corner(i, 6, R).join(","))
  const mid = `${C},${C}`
  // Each face's tint from styles/web.css (--web-frame-*), so in light mode the top face stays the lightest; in a neutral
  // of the palette, with its hint of blue, like the cards (--web-frame-tint, design lead, 2026-12-11: pure white tints
  // read as a flat grey beside them), and so is the light on its top edges (--web-frame-rim).
  const tint = (offset: number, face: string) => <stop offset={offset} style={{ stopColor: "var(--web-frame-tint)", stopOpacity: `var(--web-frame-${face})` }} />
  const light = (offset: number, opacity: number) => <stop offset={offset} style={{ stopColor: "var(--web-frame-rim)", stopOpacity: opacity }} />
  return (
    <g aria-hidden>
      <defs>
        <linearGradient id={`${id}-frame-top`} x1="0" y1="0" x2="0" y2="1">
          {tint(0, "top-a")}
          {tint(1, "top-b")}
        </linearGradient>
        <linearGradient id={`${id}-frame-left`} x1="0" y1="0" x2="1" y2="1">
          {tint(0, "left-a")}
          {tint(1, "left-b")}
        </linearGradient>
        <linearGradient id={`${id}-frame-right`} x1="1" y1="0" x2="0" y2="1">
          {tint(0, "right-a")}
          {tint(1, "right-b")}
        </linearGradient>
        <linearGradient id={`${id}-frame-rim`} gradientUnits="userSpaceOnUse" x1={C - R} y1={C} x2={C + R} y2={C}>
          {light(0, 0.06)}
          {light(0.5, 0.4)}
          {light(1, 0.04)}
        </linearGradient>
      </defs>
      <polygon points={[P[5], P[0], P[1], mid].join(" ")} fill={`url(#${id}-frame-top)`} />
      <polygon points={[P[5], mid, P[3], P[4]].join(" ")} fill={`url(#${id}-frame-left)`} />
      <polygon points={[mid, P[1], P[2], P[3]].join(" ")} fill={`url(#${id}-frame-right)`} />
      <g fill="none" stroke="var(--web-line)" strokeWidth={1}>
        <polyline points={[P[5], mid, P[1]].join(" ")} />
        <line x1={C} y1={C} x2={C} y2={C + R} />
      </g>
      <polyline points={[P[5], P[0], P[1]].join(" ")} fill="none" stroke={`url(#${id}-frame-rim)`} strokeWidth={1} strokeLinejoin="round" />
    </g>
  )
}

// The drawing is wider than it's tall (PAD on each side), so the side corners' labels sit beside them, outside the frame.
const PAD = 40
const WIDE = SIZE + PAD * 2

// A glass cube in amaranth at the center, in place of the Qdrant mark (design lead, 2026-12-10): an isometric cube whose
// three faces are short amaranth gradients around the brandmark's own faces, the top 500, the left 600 and the right
// 700, nearly solid (design lead, 2026-12-14: closer to the brandmark's cube, after a white cube was tried that day),
// with hairline edges and a light along the top face. The three.js cube (glass-cube-3d.tsx) takes its place once loaded.
function GlassCube({ id, size = 30 }: { id: string; size?: number }) {
  const w = size * Math.cos(Math.PI / 6)
  const h = size / 2
  const P = {
    top: [C, C - size],
    upRight: [C + w, C - h],
    downRight: [C + w, C + h],
    bottom: [C, C + size],
    downLeft: [C - w, C + h],
    upLeft: [C - w, C - h],
    mid: [C, C],
  }
  const pts = (...k: (keyof typeof P)[]) => k.map((key) => P[key].join(",")).join(" ")
  const stop = (offset: number, color: string, opacity: number) => (
    <stop offset={offset} style={{ stopColor: `var(--qd-color-amaranth-${color})`, stopOpacity: opacity }} />
  )
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          {stop(0, "400", 0.95)}
          {stop(1, "500", 0.9)}
        </linearGradient>
        <linearGradient id={`${id}-left`} x1="0" y1="0" x2="1" y2="1">
          {stop(0, "600", 0.95)}
          {stop(1, "700", 0.9)}
        </linearGradient>
        <linearGradient id={`${id}-right`} x1="1" y1="0" x2="0" y2="1">
          {stop(0, "700", 0.95)}
          {stop(1, "800", 0.9)}
        </linearGradient>
      </defs>
      <polygon points={pts("upLeft", "mid", "bottom", "downLeft")} fill={`url(#${id}-left)`} />
      <polygon points={pts("mid", "upRight", "downRight", "bottom")} fill={`url(#${id}-right)`} />
      <polygon points={pts("top", "upRight", "mid", "upLeft")} fill={`url(#${id}-top)`} />
      <g fill="none" stroke="white" strokeOpacity={0.45} strokeWidth={0.75} strokeLinejoin="round">
        <polygon points={pts("top", "upRight", "downRight", "bottom", "downLeft", "upLeft")} />
        <polyline points={pts("upLeft", "mid", "upRight")} />
        <line x1={C} y1={C} x2={C} y2={C + size} />
      </g>
    </g>
  )
}

// 7.5s a preset, the page's pace for things that change on their own (the flip tiles, Dec 4 review), so the config
// lines can be read before the shape moves on (design lead, 2026-12-10: 3.2s was too fast).
const CYCLE = 7500

// The SVG cube's edge as a three.js box: its outline is 2 * 30 tall, and an isometric cube is edge * 2 * sqrt(2/3) tall.
const CUBE_EDGE = 60 / (2 * Math.sqrt(2 / 3))
const CUBE_BOX = 100

// `interactive` (design lead, 2026-12-10, tried on Home A only): the cube in three.js, brighter under the pointer, and a
// click turns it once and sends a light pulse from it out to the frame; the axis labels 0.5px apart; the tabs on the
// agent prompt's outlined background, so the two line up.
// `bare` (Home E, design lead, 2026-12-12): no glass cube behind the chart, and the page's pattern passes behind it
// (data-pattern-through), only its labels kept clear, so it sits in the background rather than on a dark panel. The
// chart's hexagon, the code window and the selected tab are then one surface, the code window's glass with a lighter
// blur (web-glass-clear), so the particles show through, moving behind them (design lead, 2026-12-12). The tabs' tray
// is that glass too, and the selected tab on it the site's selected tab (web-selected), like every other tab set on the
// page (design lead, 2026-12-14; a brighter glass of its own, from 2026-12-12).
// `def`: another set of axes and presets (the vector search page's use cases), in place of the shape's own.
export function ShapeHero({
  shape = "hexagon",
  def: given,
  interactive = false,
  bare = false,
}: {
  shape?: "triangle" | "hexagon"
  def?: ShapeDef
  interactive?: boolean
  bare?: boolean
}) {
  const def: ShapeDef = given ?? (shape === "triangle" ? TRIANGLE : HEXAGON)
  const n = def.axes.length
  const { index, pick } = useCycle(def.presets.length, CYCLE)
  const preset = def.presets[index]!
  const values = useTween(preset.values)
  const points = values.map((v, i) => corner(i, n, R * v).join(",")).join(" ")
  const id = `shape${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  // The axis labels are 10px on screen whatever the drawing's width (design lead, 2026-12-10; 10px is the kit's size
  // for small labels in an illustration): the drawing scales with its box, so the font size is set in its own units.
  // With `interactive`, the chart's lines are the text color at the website's line strength (--web-line-mix, 8% on dark,
  // 9% on light), translucent, so they read with the polygon objects' lines (design lead, 2026-12-14; the website's
  // border, --web-line, from 2026-12-10, which the home's solid neutral border made too faint).
  const line = interactive ? "color-mix(in oklab, var(--foreground) var(--web-line-mix), transparent)" : "var(--web-scene-line)"
  const [cube3d, setCube3d] = React.useState(false)
  const [pulse, setPulse] = React.useState(0)
  const still = useReducedMotion()
  const svgRef = React.useRef<SVGSVGElement>(null)
  const [labelSize, setLabelSize] = React.useState(10 * (WIDE / 486))
  React.useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const fit = () => el.clientWidth && setLabelSize(10 * (WIDE / el.clientWidth))
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const presets = () => (
    // The tabs in Mona Sans, not the chart's mono (design lead, 2026-12-10). In the agent chip's frame (`interactive`),
    // a tab's corners are the frame's less its 2px padding, so the two curves run parallel.
    <div
      role="tablist"
      aria-label="Tune for"
      data-pattern-through={bare ? "all" : undefined}
      // Wraps, centered, only when the preset names outgrow the row (the vector search page's use cases).
      className={cn(
        "flex flex-wrap justify-center gap-1 font-sans",
        interactive && "rounded-lg border border-(--web-shape-glass-edge) p-0.5",
        interactive && (bare ? "web-shape-glass web-glass-clear" : "bg-background")
      )}
    >
      {def.presets.map((p, i) => (
        <button
          key={p.name}
          type="button"
          role="tab"
          aria-selected={i === index}
          onClick={() => pick(i)}
          className={tabClass(
            i === index,
            cn("px-2 py-1 text-xs", interactive && "rounded-[calc(var(--radius-lg)-2px)]")
          )}
        >
          {p.name}
        </button>
      ))}
    </div>
  )
  const config = (className?: string) => (
    <div className={cn("flex flex-col gap-1 text-foreground", className)} aria-live="polite">
      {preset.text && <p className="mb-1 text-center font-sans text-sm text-muted-foreground">{preset.text}</p>}
      {(preset.config ?? []).map((line, i) =>
        interactive ? (
          <ScrambleText key={i} text={line} className="truncate" />
        ) : (
          <span key={line} className="truncate">{line}</span>
        )
      )}
    </div>
  )
  // With `interactive`, the config in a glass code strip under the chart, a copy button at its right (design lead,
  // 2026-12-10, Home A: the Card layout's footer, compared earlier), in the secondary text color.
  const code = (preset.config ?? []).join("\n")
  const codeWindow = () => (
    // The code at 10px, under the tabs' 12px, on both homes (design lead, 2026-12-11; 11px earlier that day).
    // It hugs the text, the copy icon about 14px after the longest line (design lead, 2026-12-10: 8 to 16px; the
    // button's own padding is 10px of it).
    <div
      data-pattern-through={bare ? "all" : undefined}
      className={cn("web-shape-glass flex w-fit max-w-full items-start gap-1 rounded-lg py-2 pr-2 pl-4", bare && "web-glass-clear")}
    >
      {config("min-h-10 min-w-0 overflow-x-auto py-1 text-[10px]/4 text-muted-foreground")}
      <CopyButton text={code} label="Copy the config" />
    </div>
  )
  // The shape stays still under the pointer (design lead, 2026-12-10); only the small cube answers it.
  // At most 486px wide, 10% under the 540px it had (design lead, 2026-12-11).
  const chart = (className?: string) => (
    <div className={cn("relative mx-auto w-full max-w-[486px]", className)} data-pattern-through={bare ? "" : undefined}>
      {/* bare: the hexagon in the code window's glass, under the drawing, its outline the chart's outer ring. */}
      {bare && n === 6 && (
        <div
          aria-hidden
          className="web-shape-glass web-glass-clear absolute inset-0 border-0"
          style={{
            clipPath: `polygon(${Array.from({ length: 6 }, (_, i) => {
              const [x, y] = corner(i, 6, R)
              return `${((x + PAD) / WIDE) * 100}% ${(y / SIZE) * 100}%`
            }).join(", ")})`,
          }}
        />
      )}
      <svg ref={svgRef} viewBox={`${-PAD} 0 ${WIDE} ${SIZE}`} className="relative block w-full" role="img" aria-label={`A ${shape} of ${def.axes.join(", ")}, reshaped for ${preset.name.toLowerCase()}`}>
        <defs>
          {/* The moving area: dark at the center, the indigo gathering toward its edges (design lead, 2026-12-10). */}
          <filter id={`${id}-pulse-blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={4} />
          </filter>
          <radialGradient id={`${id}-area`} gradientUnits="userSpaceOnUse" cx={C} cy={C} r={R}>
            <stop offset={0} style={{ stopColor: "var(--web-indigo)", stopOpacity: 0.04 }} />
            <stop offset={0.5} style={{ stopColor: "var(--web-indigo)", stopOpacity: 0.16 }} />
            <stop offset={1} style={{ stopColor: "var(--web-indigo)", stopOpacity: 0.6 }} />
          </radialGradient>
        </defs>
        {interactive && !bare && n === 6 && <GlassFrame id={id} />}
        {/* Two rings: the innermost one sat too close to the cube (design lead, 2026-12-10). With `interactive`, the
            inner ring sits halfway between the cube's outline (its corners 30 out) and the frame, so the two bands
            are the same width (design lead, 2026-12-10, Home A). */}
        {[1, interactive ? (30 + (R - 30) / 2) / R : 0.66].map((k) => (
          <polygon key={k} points={ring(n, R * k)} fill="none" stroke={line} strokeWidth={1} />
        ))}
        {def.axes.map((_, i) => {
          const [x, y] = corner(i, n, R)
          return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke={line} strokeWidth={1} />
        })}
        <polygon points={points} fill={`url(#${id}-area)`} stroke="var(--web-indigo)" strokeWidth={1.5} strokeLinejoin="round" />
        {/* A small neutral square on each corner of the frame (design lead, 2026-12-10). */}
        {def.axes.map((_, i) => {
          const [x, y] = corner(i, n, R)
          return <rect key={i} x={x - 1.5} y={y - 1.5} width={3} height={3} fill="var(--web-scene-label)" />
        })}
        {values.map((v, i) => {
          const [x, y] = corner(i, n, R * v)
          // The values end in squares, like the corners (design lead, 2026-12-10).
          return <rect key={i} x={x - 3} y={y - 3} width={6} height={6} fill="var(--web-indigo)" />
        })}
        {/* The light pulse: the frame's outline grows from the cube to the corners, amaranth turning indigo as it goes. */}
        {pulse > 0 && !still && (
          <g key={pulse} className="web-shape-pulse" fill="none" strokeLinejoin="round">
            <polygon points={ring(n, R)} strokeWidth={6} vectorEffect="non-scaling-stroke" filter={`url(#${id}-pulse-blur)`} opacity={0.6} />
            <polygon points={ring(n, R)} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          </g>
        )}
        {!cube3d && <GlassCube id={id} />}
        {def.axes.map((a, i) => {
          // Labels outside the frame: above and below its top and bottom corners, beside the others.
          const [cx, cy] = corner(i, n, R)
          const side = Math.abs(cx - C) < 1 ? 0 : cx > C ? 1 : -1
          const x = cx + side * 8
          const y = side ? cy : cy + (cy < C ? -12 : 12)
          return (
            // The secondary text color, quieter than the scene's labels on dark (design lead, 2026-12-10: lower contrast);
            // the lowest that still passes contrast for small text.
            <text key={a} x={x} y={y} textAnchor={side === 0 ? "middle" : side > 0 ? "start" : "end"} dominantBaseline="middle" fill="var(--muted-foreground)" fontSize={labelSize} letterSpacing={interactive ? labelSize * 0.05 : undefined} style={{ textTransform: "uppercase" }}>
              {a}
            </text>
          )
        })}
      </svg>
      {interactive && (
        <GlassCube3D
          edge={CUBE_EDGE}
          box={CUBE_BOX}
          onReady={() => setCube3d(true)}
          onSpin={() => setPulse((k) => k + 1)}
          className="absolute"
          style={{
            left: `${((C - CUBE_BOX / 2 + PAD) / WIDE) * 100}%`,
            top: `${((C - CUBE_BOX / 2) / SIZE) * 100}%`,
            width: `${(CUBE_BOX / WIDE) * 100}%`,
            height: `${(CUBE_BOX / SIZE) * 100}%`,
          }}
        />
      )}
    </div>
  )

  return (
    <div className="w-[560px] max-w-full font-mono text-xs">
      {chart()}
      {/* The presets alone, no "Tune for" label on screen (design lead, 2026-12-10); screen readers still hear it. Under
          the chart, right over the config they change, joined to it by a 16px line in the code window's edge color,
          ending in a small square on the window's top edge like the chart's corners, so a click reads as changing the
          code (design lead, 2026-12-11; above the chart before). */}
      {/* Pulled up into the drawing's empty space under its bottom label, so the tabs sit 24px under it at the chart's
          full width (design lead, 2026-12-11: 12px, then 16px, then a step more; about 50px before). */}
      <div className="relative -mt-2.5 flex flex-col items-center">
        {presets()}
        <span aria-hidden className="relative h-4 w-px bg-(--web-shape-glass-edge)">
          <span className="absolute -bottom-[1.5px] left-1/2 size-[3px] -translate-x-1/2 bg-(--web-scene-label)" />
        </span>
        {interactive ? codeWindow() : config("min-h-16 items-center rounded-lg border border-(--web-shape-glass-edge) px-3 py-2.5 text-[10px]/4")}
      </div>
      {def.caption && <p className="px-3 pt-2 text-center font-sans text-xs text-muted-foreground">{def.caption}</p>}
    </div>
  )
}

// The engine built from scratch, layer by layer (proposal, Dec 10, 3pm review: Neil asked for a diagram like the
// Vector Space Day keynote's "What a Retrieval Engine Looks Like When You Build It for This"). Same five layers; each
// line from the docs, not the slide: the Query API (prefetch, fusion, formulas, MMR), the query planner's cardinality
// estimate, filterable HNSW with sparse and multivectors, Gridstore since 1.13 with quantization and memory tiers, and
// the Rust core (blog/vector-space-day-2026-recap). Storage is lit: it is the row this visual sits beside.
// Exported for the vector search page's stack tabs (feature-tabs layout "stack", Dec 10).
export const LAYERS = [
  { icon: "Braces", name: "Query", detail: "Query API: prefetch, fusion, formulas, MMR" },
  { icon: "Workflow", name: "Execution", detail: "Planner picks the search path by filter cardinality" },
  { icon: "Network", name: "Indexes", detail: "Filterable HNSW, GPU indexing, sparse vectors, multivectors" },
  { icon: "HardDrive", name: "Storage", detail: "TurboQuant, Gridstore, memory tiers" },
  { icon: "Cpu", name: "Rust Core", detail: "The engine, written in Rust" },
]

export function EngineLayers({ lit = "Storage" }: { lit?: string }) {
  return (
    <ol className="flex w-[480px] max-w-full flex-col gap-1.5 p-4 font-mono text-xs" aria-label="Qdrant's layers, from the query down to the Rust core">
      {LAYERS.map((l) => (
        <li key={l.name} className={cn("flex items-center gap-3 rounded-md border px-3 py-2.5", l.name === lit ? "border-(--web-indigo) bg-[color-mix(in_oklab,var(--web-indigo)_12%,transparent)]" : "border-(--web-line)")}>
          <Icon name={l.icon} className={cn("size-4 shrink-0", l.name === lit ? "text-(--web-indigo-text)" : "text-muted-foreground")} />
          <span className="w-20 shrink-0 uppercase text-foreground">{l.name}</span>
          <span className="text-muted-foreground">{l.detail}</span>
        </li>
      ))}
    </ol>
  )
}

// A tile that flips between faces on its own every `ms`, and on click (which stops the flipping).
// `auto={false}` flips on click only (Neil, Dec 4: the flipping was too much; the calmer option).
// 7.5 s a face in Auto (Dec 4 review: 6 s too fast, 9 s too slow).
// `height`: the faces' area in px from lg, each face centered in it, so a set of cards side by side or in rows can share
// one height (Home A's feature rows, design lead, 2026-12-10). Under lg each card keeps its own height.
export function FlipVisual({ faces, ms = 7500, auto = true, height }: { faces: { label: string; node: React.ReactNode }[]; ms?: number; auto?: boolean; height?: number }) {
  const { index, pick } = useCycle(faces.length, auto ? ms : 0)
  return (
    <div className="flex w-[552px] max-w-full flex-col">
      <div role="tablist" className="flex justify-end gap-1 border-b border-(--web-line) px-2 py-1.5">
        {faces.map((f, i) => (
          <button key={f.label} type="button" role="tab" aria-selected={i === index} onClick={() => pick(i)} className={tabClass(i === index, "px-2 py-1 text-xs")}>
            {f.label}
          </button>
        ))}
      </div>
      <div
        className={cn("grid", height && "lg:h-(--flip-height) lg:overflow-hidden")}
        style={height ? ({ "--flip-height": `${height}px` } as React.CSSProperties) : undefined}
      >
        {faces.map((f, i) => (
          <div
            key={f.label}
            aria-hidden={i !== index}
            className={cn(
              // A fade, not a 3D turn: a turned-away face has no area on screen, so a canvas diagram in it never starts.
              "col-start-1 row-start-1 transition-opacity duration-500",
              height && "lg:flex lg:items-center lg:justify-center",
              i === index ? "opacity-100" : "pointer-events-none opacity-0"
            )}
          >
            {f.node}
          </div>
        ))}
      </div>
    </div>
  )
}

type Result = { title: string; meta: string; icon: string; tag: string; miss?: boolean }
type Mode = { label: string; results: Result[]; caption: string }

// Search results in action: a query, optional filter chips, and a toggle between modes.
export function ResultsDemo({ query, chips, modes, start = modes.length - 1 }: { query: string; chips?: string[]; modes: Mode[]; start?: number }) {
  const [index, setIndex] = React.useState(start)
  const mode = modes[index]!
  return (
    <div className="flex flex-col gap-3 p-4 text-sm">
      <div className="flex items-center gap-2 rounded-md border border-(--web-line) px-3 py-2 text-foreground">
        <Icon name="Search" className="size-3.5 text-muted-foreground" />
        {query}
      </div>
      {chips && (
        <ul className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <li key={c} className="rounded-full border border-(--web-indigo) px-2 py-0.5 text-xs text-(--web-indigo-text)">{c}</li>
          ))}
        </ul>
      )}
      <div role="tablist" className="flex gap-1 self-start rounded-md border border-(--web-line) p-1">
        {modes.map((m, i) => (
          <button key={m.label} type="button" role="tab" aria-selected={i === index} onClick={() => setIndex(i)} className={tabClass(i === index, "px-2 py-1 text-xs")}>
            {m.label}
          </button>
        ))}
      </div>
      <ol className="grid grid-cols-3 gap-2">
        {mode.results.map((r, i) => (
          <li key={r.title} className={cn("flex flex-col gap-1 rounded-md border border-(--web-line) p-2", r.miss && "opacity-60")}>
            <span className="text-xs text-muted-foreground">{i + 1}</span>
            <span className="grid h-14 place-items-center rounded bg-[color-mix(in_oklab,var(--web-indigo)_10%,transparent)]">
              <Icon name={r.icon} className="size-6 text-(--web-indigo-text)" />
            </span>
            <span className="text-xs font-medium text-foreground">{r.title}</span>
            <span className="text-[11px] text-muted-foreground">{r.meta}</span>
            <span className={cn("text-[11px]", r.miss ? "text-muted-foreground line-through" : "text-(--web-link)")}>{r.tag}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">{mode.caption}</p>
    </div>
  )
}

// The filter query from the live home page, broken so no line scrolls sideways (Neil, Dec 3).
// 16px around the code and lines at 1.5, so the panel fits the feature rows' 368px cards (design lead, 2026-12-11).
export function FilterCode() {
  return (
    <CodePanel
      title="POST /collections/products/points/query"
      language="json"
      className="w-[552px] max-w-full rounded-none border-0 [&_pre]:p-4 [&_pre]:leading-normal"
      code={`{
  "query": [0.2, 0.1, 0.9, 0.7],
  "filter": {
    "must": [
      { "key": "category",
        "match": { "value": "electronics" } },
      { "key": "price", "range": { "lte": 500 } },
      { "key": "store_location",
        "geo_radius": {
          "center": { "lon": 13.40, "lat": 52.52 },
          "radius": 1000.0 } }
    ]
  },
  "limit": 10
}`}
    />
  )
}

// Memory for 10 million 768-dimension vectors: float32 is 4 bytes per dimension (30.7 GB); TurboQuant at 4 bits is 8x
// smaller (3.84 GB) and at 1 bit 32x smaller (0.96 GB), before the index (docs: manage-data/quantization, TurboQuant
// encoding options; TurboQuant for every quantization example since the Dec 4 1:1).
// Compression in action: Qdrant's published benchmark, not illustrative math (Dec 4 review: "feels thin, link out or
// quote real benchmarks"). Storage and recall from the Qdrant 1.20 performance post (100,000 vectors, 1,536
// dimensions); the 4-bit line from the TurboQuant article's dbpedia-openai-ada run (8x smaller, recall 0.930 vs
// 0.963 for float32). Both link out.
// (Neil, Dec 11 Slack): "Anything we can animate on these card graphics?" (proposal): each bar starts at the float32
// size and shrinks to its measured size, holds, and grows back; the held state is the measured one.
const COMP_ROWS = [
  { label: "float32", mb: 585, note: "recall 94.8" },
  { label: "turbo16", mb: 293, note: "recall 95.0" },
  { label: "turbo8", mb: 147, note: "recall 95.4" },
].map((r) => {
  const w = `${(r.mb / 585) * 100}%`
  return { ...r, w, frames: [{ width: "100%" }, { width: w, offset: 0.25 }, { width: w, offset: 0.85 }, { width: "100%" }] as Keyframe[] }
})
const COMP_TIMING: KeyframeAnimationOptions = { duration: 6000, easing: "ease-in-out" }
export function CompressionInAction() {
  const rows = COMP_ROWS
  return (
    <div className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">100K vectors × 1,536 dimensions · Qdrant 1.20 benchmark</p>
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-foreground">{r.label}</span>
            <span className="text-muted-foreground">{r.mb} MB · {r.note}</span>
          </div>
          <div className="h-2 rounded-full bg-[color-mix(in_oklab,var(--web-indigo)_10%,transparent)]">
            <Loop frames={r.frames} timing={COMP_TIMING}>{(ref) => <div ref={ref} className="h-2 rounded-full bg-(--web-indigo)" style={{ width: r.w }} />}</Loop>
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">A quarter of the storage, with recall level with float32. At 4 bits, 8x smaller, recall was 93.0 vs 96.3 on dbpedia-openai-ada.</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <ArrowLink href="/blog/qdrant-1.20-performance/">Read the 1.20 Benchmark</ArrowLink>
        <ArrowLink href="/articles/turboquant-quantization/">See All TurboQuant Results</ArrowLink>
      </div>
    </div>
  )
}

// PiPNN in action (vector search page, Dec 4 thread: "cutting edge retrieval research like PiPNN"): build time for the
// same segment, default HNSW builder vs PiPNN, on a Ryzen 5 9600X, from the PiPNN blog post (Nov 27, 2026; 1.20.1,
// behind a feature flag). Recall@10 from the same table.
// (Neil, Dec 11 Slack): "PiPNN will be non-experimental in 1.21 ... Let's just go out assuming that's released."
// Caption's "In 1.20.1 behind a feature flag." cut. (Neil, Dec 11 Slack): "Anything we can animate on these card
// graphics?" (proposal): every bar fills like a build timer at one speed (84 s of build = 4.2 s on screen), so PiPNN's
// bar stops in proportion to its measured time; the held state is the measured one.
const PIPNN_TIMING: KeyframeAnimationOptions = { duration: 6000, easing: "linear" }
const pipnnFrames = (s: number): Keyframe[] => {
  const w = `${(s / 84) * 100}%`
  return [{ width: "0%" }, { width: w, offset: (s * 50) / 6000 }, { width: w }]
}
const PIPNN_ROWS = [
  { label: "glove-100", hnsw: 38.4, pipnn: 6.9, recall: "81.22% vs 80.51%" },
  { label: "sift-128", hnsw: 26.5, pipnn: 5.4, recall: "99.07% vs 98.56%" },
  { label: "cohere-1M", hnsw: 84.0, pipnn: 16.2, recall: "97.83% vs 97.32%" },
].map((r) => ({ ...r, pipnnFrames: pipnnFrames(r.pipnn), hnswFrames: pipnnFrames(r.hnsw) }))
export function PipnnInAction() {
  const rows = PIPNN_ROWS
  return (
    <div className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">Index build time · about 1M vectors · Ryzen 5 9600X</p>
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-foreground">{r.label}</span>
            <span className="text-muted-foreground">{r.pipnn} s vs {r.hnsw} s · recall@10 {r.recall}</span>
          </div>
          <div className="h-2 rounded-full bg-[color-mix(in_oklab,var(--web-indigo)_10%,transparent)]">
            <Loop frames={r.pipnnFrames} timing={PIPNN_TIMING}>{(ref) => <div ref={ref} className="h-2 rounded-full bg-(--web-indigo)" style={{ width: `${(r.pipnn / 84) * 100}%` }} />}</Loop>
          </div>
          <Loop frames={r.hnswFrames} timing={PIPNN_TIMING}>{(ref) => <div ref={ref} className="h-1 rounded-full bg-(--web-line)" style={{ width: `${(r.hnsw / 84) * 100}%` }} />}</Loop>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">PiPNN (top bar) against the default HNSW builder (bottom bar), same graph settings.</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <ArrowLink href="/blog/pipnn-faster-index-builds/">Read the PiPNN Results</ArrowLink>
        <ArrowLink href="/articles/faster-indexing-at-scale-with-pipnn/">See How PiPNN Works</ArrowLink>
      </div>
    </div>
  )
}

// (Meina, Dec 11, proposal for the design lead): how Gridstore avoids latency spikes, from
// articles/gridstore-key-value-storage: a store that compacts pauses for compaction, which "caused random latency
// spikes"; Gridstore keeps values in fixed-size blocks and its Mask Layer, a bitmask of used and free blocks, handles
// "updates and deletions without the need for expensive data compaction". Lines and blocks are illustrative.
const GS_N = 60
const GS_SPIKES = [14, 31, 49]
const gsNoise = (i: number) => (((i * 53) % 17) / 17) * 0.12
const gsCompacting = Array.from({ length: GS_N }, (_, i) => 0.22 + gsNoise(i) + (GS_SPIKES.some((k) => i >= k && i < k + 3) ? 0.55 : 0))
const gsGridstore = Array.from({ length: GS_N }, (_, i) => 0.22 + gsNoise(i))
const GS_BLOCKS = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1]
// (Neil, Dec 11 Slack): "Anything we can animate on these card graphics?" (proposal): the lines draw left to right on a
// loop, and the blocks free and refill: each tick the next write takes the oldest free block and an update or delete
// frees another, so three blocks stay free (GS_FREE walks GS_SEQ). Reduced motion holds the first state, GS_BLOCKS.
const GS_SEQ = [2, 6, 11, 4, 9, 14, 0, 7, 12]
const gsFree = (t: number) => new Set([0, 1, 2].map((k) => GS_SEQ[(t + k) % GS_SEQ.length]))
const GS_DRAW: Keyframe[] = [{ strokeDasharray: "1", strokeDashoffset: 1 }, { strokeDasharray: "1", strokeDashoffset: 0, offset: 0.6 }, { strokeDasharray: "1", strokeDashoffset: 0 }]
const GS_DRAW_TIMING: KeyframeAnimationOptions = { duration: 5000, easing: "ease-out" }
function GsLine({ vals, label }: { vals: number[]; label: string }) {
  const W = 512
  const H = 70
  const pts = vals.map((y, i) => `${(i / (GS_N - 1)) * W},${H - y * H}`).join(" ")
  const draw = useLoop(GS_DRAW, GS_DRAW_TIMING)
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">{label}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
        <line x1={0} y1={H - 1} x2={W} y2={H - 1} stroke="var(--web-line)" />
        <polyline ref={draw} points={pts} pathLength={1} fill="none" stroke="var(--web-indigo)" strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </div>
  )
}
export function GridstoreInAction() {
  const { index } = useCycle(GS_SEQ.length, 1400)
  const free = gsFree(index)
  return (
    <div role="img" aria-label="A store that compacts shows write latency spikes at each compaction; Gridstore reuses free blocks in place, so its latency stays smooth. Illustrative." className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <GsLine vals={gsCompacting} label="A store that compacts · spikes at each compaction" />
      <GsLine vals={gsGridstore} label="Gridstore · no compaction pass" />
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs text-(--web-scene-label) uppercase">Fixed-size blocks · bitmask of used and free</p>
        <div className="flex gap-1">
          {GS_BLOCKS.map((_, i) => {
            const b = free.has(i) ? 0 : 1
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className={cn("h-5 w-full rounded-sm border border-(--web-indigo) transition-colors duration-500", b ? "bg-(--web-indigo)" : "border-dashed bg-transparent")} />
                <span className="font-mono text-[10px] text-muted-foreground">{b}</span>
              </div>
            )
          })}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">An update or delete frees a block (0), and the next write reuses it in place. Lines and blocks are illustrative.</p>
    </div>
  )
}

// (PMM, Dec 10): research items as rows like Compression and PiPNN. ACORN in action: the "ACORN on a Normal
// Collection" table in articles/filtered-vector-search-acorn (1M deep-image-96 vectors, default configuration, Qdrant
// 1.18.2, hnsw_ef=64), recall@10 with the planner's ACORN off vs on, three of its seven filters.
export function AcornInAction() {
  const rows = [
    { label: "Two keywords (4%)", off: 39.7, on: 100, ms: "7.3 ms vs 1.1 ms" },
    { label: "One keyword (20%)", off: 90.8, on: 100, ms: "5.7 ms vs 1.1 ms" },
    { label: "Two keywords (1%)", off: 97.2, on: 100, ms: "2.5 ms vs 2.1 ms" },
  ]
  return (
    <div className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">Recall@10 · 1M vectors · filtered search</p>
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-foreground">{r.label}</span>
            <span className="text-muted-foreground">{r.on}% vs {r.off}% · {r.ms}</span>
          </div>
          <div className="h-2 rounded-full bg-[color-mix(in_oklab,var(--web-indigo)_10%,transparent)]">
            <div className="h-2 rounded-full bg-(--web-indigo)" style={{ width: `${r.on}%` }} />
          </div>
          <div className="h-1 rounded-full bg-(--web-line)" style={{ width: `${r.off}%` }} />
        </div>
      ))}
      <p className="text-xs text-muted-foreground">ACORN on (top bar) against ACORN off (bottom bar), default configuration, Qdrant 1.18.2. The latency is the cost.</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <ArrowLink href="/articles/filtered-vector-search-acorn/">Read the ACORN Benchmark</ArrowLink>
      </div>
    </div>
  )
}


// (Meina, Dec 11, proposal for the design lead): the small world, close up. A new scene,
// patterns/explorations/three/filtered-route-labeled.tsx, built from the marketing designer's filterable HNSW scene
// (filtered-route.tsx, 2026-11-29, left untouched): the dense base layer as the one grid, the sparser upper graph above
// it, cities at their heights on the z axis, and two labeled phases (link by payload value, query by country) with city names on the points.
// Behind an option switch with the three-panel schematic until a pick.
const FilteredRoute3D = threeVisual(() => import("../patterns/explorations/three/filtered-route-labeled"))
export function FilterableHnsw3D() {
  return (
    <div role="img" aria-label="Filterable HNSW, close up: cities on the base layer of the graph, a sparser upper graph above it, and each city that reaches an upper layer joined to its copies by a vertical line. First, cities that share a payload value, their country (Germany, the UK, France), get extra links between them. Then a query filtered to one country: the other countries fade, and the search starts at the top layer's entry point, steps only on that country's cities, and drops down the vertical lines, layer by layer, to the nearest match." className="relative aspect-[4/3] w-[552px] max-w-full">
      <FilteredRoute3D />
    </div>
  )
}

// (Meina, Dec 11, proposal for the design lead): query cutting by its outcome, not its code. Top: a sparse query's
// dimensions by weight, the strongest kept and the long tail cut. Bottom: the measured result from
// articles/sparse-query-cutting (2 million embeddings, four sparse models, against exact search). Weights are
// illustrative; the two figures are measured.
const QC_W = Array.from({ length: 28 }, (_, i) => 0.08 + 0.92 * Math.exp(-i / 5))
const QC_KEEP = 9
// (Neil, Dec 11 Slack): "Anything we can animate on these card graphics?" (proposal): the cut sweeps in from the right
// and each tail bar it passes drops out (indigo to the line color), holds, then resets. Reduced motion shows the held state.
const QC_SVG_W = 512
const QC_BW = QC_SVG_W / QC_W.length
const QC_CUT_X = QC_KEEP * QC_BW - 1
const QC_TIMING: KeyframeAnimationOptions = { duration: 6000, easing: "ease-in-out" }
const QC_SWEEP: Keyframe[] = [{ transform: `translateX(${QC_SVG_W - QC_CUT_X}px)` }, { transform: "translateX(0px)", offset: 0.4 }, { transform: "translateX(0px)", offset: 0.9 }, { transform: `translateX(${QC_SVG_W - QC_CUT_X}px)` }]
const QC_DROP: Keyframe[][] = QC_W.map((_, i) => {
  const t = 0.4 * Math.max(0, Math.min(1, (QC_SVG_W - i * QC_BW) / (QC_SVG_W - QC_CUT_X)))
  return [{ fill: "var(--web-indigo)" }, { fill: "var(--web-indigo)", offset: t }, { fill: "var(--web-line)", offset: t + 0.04 }, { fill: "var(--web-line)", offset: 0.9 }, { fill: "var(--web-indigo)" }]
})
export function QueryCutInAction() {
  const W = QC_SVG_W, H = 90, bw = QC_BW
  const sweep = useLoop(QC_SWEEP, QC_TIMING)
  return (
    <div role="img" aria-label="A sparse query keeps its strongest dimensions and cuts the long tail. Measured on 2 million embeddings from four sparse models: 95% recall@10 or more, and the slowest searches 1.4x to 2.6x faster than exact search." className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">Sparse query dimensions · keep the strongest</p>
      <svg viewBox={`0 0 ${W} ${H + 14}`} className="w-full" aria-hidden>
        {QC_W.map((h, i) => i < QC_KEEP
          ? <rect key={i} x={i * bw + 1} y={H - h * H} width={bw - 3} height={h * H} rx={1} fill="var(--web-indigo)" />
          : <Loop key={i} frames={QC_DROP[i]!} timing={QC_TIMING}>{(ref) => <rect ref={ref} x={i * bw + 1} y={H - h * H} width={bw - 3} height={h * H} rx={1} fill="var(--web-line)" />}</Loop>)}
        <g ref={sweep}>
          <line x1={QC_CUT_X} y1={0} x2={QC_CUT_X} y2={H + 14} stroke="var(--web-indigo)" strokeDasharray="4 4" />
          <text x={QC_KEEP * bw + 6} y={H + 12} className="fill-(--web-scene-label) font-mono text-[11px]">cut</text>
        </g>
      </svg>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1"><span className={heading.card}>95%+</span><span className="text-xs text-muted-foreground">recall@10 kept</span></div>
        <div className="flex flex-col gap-1"><span className={heading.card}>1.4x to 2.6x</span><span className="text-xs text-muted-foreground">faster slowest searches than exact search</span></div>
      </div>
      <p className="text-xs text-muted-foreground">On 2 million embeddings from four sparse models. Bar weights are illustrative.</p>
    </div>
  )
}

// (Meina, Dec 11, proposal for Neil): Jenny's other two figures from articles/relevance-feedback, redrawn in code, and
// an option switch so Neil can pick one; the switch goes once he picks. Teal for feedback (Neil: teal over red).
const RF_TEAL = "var(--web-tone-teal-fg)"
const rfOff = "color-mix(in oklab, var(--web-line) 60%, transparent)"
const rfOn = (c: string, pct = 100) => `color-mix(in oklab, ${c} ${pct}%, transparent)`
// (Neil, Dec 11 Slack): "Anything we can animate on these card graphics?" (proposal): the feedback marks land on the
// retrieved list one result at a time, top down, hold, then clear. Reduced motion shows the marked list.
const RF_MARK_TIMING: KeyframeAnimationOptions = { duration: 5000, easing: "ease-out" }
const rfMark = (f: string, i: number): Keyframe[] | null => f === rfOff ? null : [{ background: rfOff }, { background: rfOff, offset: 0.08 + 0.1 * i }, { background: f, offset: 0.14 + 0.1 * i }, { background: f, offset: 0.9 }, { background: rfOff }]
function RfBars({ fills }: { fills: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {fills.map((f, i) => {
        const frames = RF_MARKS.get(f)?.[i]
        return frames
          ? <Loop key={i} frames={frames} timing={RF_MARK_TIMING}>{(ref) => <div ref={ref} className="h-3 rounded-sm" style={{ background: f }} />}</Loop>
          : <div key={i} className="h-3 rounded-sm" style={{ background: f }} />
      })}
    </div>
  )
}
// "Types of relevance feedback": the same retrieved list, marked three ways.
const RF_TYPE_COLS = [
  { name: "Pseudo-relevance", by: "Top-K, assumed relevant", icon: "ListOrdered", fills: [rfOn(RF_TEAL), rfOn(RF_TEAL), rfOn(RF_TEAL), rfOff, rfOff] },
  { name: "Binary feedback", by: "A user or a classifier", icon: "User", fills: [rfOff, rfOn("var(--web-indigo)", 35), rfOff, rfOn(RF_TEAL), rfOff] },
  { name: "Rescored feedback", by: "A feedback model", icon: "Network", fills: [rfOn(RF_TEAL, 40), rfOn(RF_TEAL), rfOn("var(--web-indigo)", 35), rfOn(RF_TEAL, 20), rfOff] },
]
// Stable frames per fill and position, so each bar's loop keeps running across renders.
const RF_MARKS = new Map(RF_TYPE_COLS.flatMap((c) => c.fills).map((f) => [f, [0, 1, 2, 3, 4].map((i) => rfMark(f, i))]))
export function RelevanceFeedbackTypes() {
  const cols = RF_TYPE_COLS
  return (
    <div role="img" aria-label="Three kinds of relevance feedback on the same retrieved list: pseudo-relevance marks the top results, binary feedback marks some relevant and some not, rescored feedback gives each a graded score." className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">Retrieved results · three kinds of feedback</p>
      <div className="grid grid-cols-3 gap-5">
        {cols.map((c) => (
          <div key={c.name} className="flex flex-col gap-3">
            <p className="text-xs text-foreground">{c.name}</p>
            <RfBars fills={c.fills} />
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon name={c.icon} className="size-4 text-(--web-indigo)" />{c.by}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Teal marks relevant results, indigo marks results judged not relevant. Schematic, after the article by Evgeniya Sukhodolskaya.</p>
    </div>
  )
}

// The "in action" examples, one kind of search each instead of one headphone catalog (Neil, Dec 4: "another
// iteration that doesn't have all the headphone concepts"; Dec 4 1:1: catalogs where meaning matters more, and
// diversified results). Illustrative data, not a real index.

// Hybrid: a help center, where the exact error code matters as much as what the question means.
export const hybridDemo = {
  query: "E-4012 after firmware update",
  modes: [
    { label: "Keyword", caption: "BM25 finds the exact error code, including pages that only list it.", results: [
      { title: "Error Code List", meta: "Reference · Lists E-4012", icon: "ListOrdered", tag: "Keyword" },
      { title: "Fix E-4012 on the P5", meta: "Support article", icon: "Wrench", tag: "Keyword" },
      { title: "Firmware 3.2 Notes", meta: "Release notes · Mentions E-4012", icon: "ScrollText", tag: "Keyword" },
    ] },
    { label: "Semantic", caption: "Dense vectors find what the question means, even on pages that never name the code.", results: [
      { title: "Printer Stops After an Update", meta: "Support article", icon: "Printer", tag: "Semantic" },
      { title: "Roll Back a Firmware Update", meta: "How-to", icon: "RotateCcw", tag: "Semantic" },
      { title: "Fix E-4012 on the P5", meta: "Support article", icon: "Wrench", tag: "Semantic" },
    ] },
    { label: "Hybrid", caption: "Reciprocal Rank Fusion puts the article both lists found first, then mixes in the rest by rank.", results: [
      { title: "Fix E-4012 on the P5", meta: "Support article", icon: "Wrench", tag: "In both lists" },
      { title: "Printer Stops After an Update", meta: "Support article", icon: "Printer", tag: "Top semantic" },
      { title: "Error Code List", meta: "Reference · Lists E-4012", icon: "ListOrdered", tag: "Top keyword" },
    ] },
  ] as Mode[],
}

// Filtering: a store, matching the filter in FilterCode (electronics, up to €500, a store within 1 km).
export const filterDemo = {
  query: "waterproof speaker for the beach",
  chips: ["Electronics", "Price ≤ €500", "Store within 1 km"],
  modes: [
    { label: "Vector only", caption: "The closest vectors, wherever they are and whatever they cost.", results: [
      { title: "Boom Max Outdoor", meta: "€649 · 12 km away", icon: "Speaker", tag: "Over budget", miss: true },
      { title: "Tide Mini Waterproof", meta: "€129 · 0.6 km away", icon: "Speaker", tag: "Matches" },
      { title: "Reef Go Speaker", meta: "€89 · 8 km away", icon: "Speaker", tag: "Too far", miss: true },
    ] },
    { label: "One-stage filter", caption: "Qdrant checks the filter while it walks the graph, so every result matches.", results: [
      { title: "Tide Mini Waterproof", meta: "€129 · 0.6 km away", icon: "Speaker", tag: "Matches" },
      { title: "Wave Pro Waterproof", meta: "€249 · 0.9 km away", icon: "Speaker", tag: "Matches" },
      { title: "Shore Speaker Lite", meta: "€79 · 0.4 km away", icon: "Speaker", tag: "Matches" },
    ] },
  ] as Mode[],
}

// Multivectors: contracts, where one clause deep in a long document carries the match (late interaction scores each
// query token against its best-matching document token).
export const multivectorDemo = {
  query: "either party can end the agreement with 30 days notice",
  modes: [
    { label: "One vector", caption: "One vector per contract sums up the whole document.", results: [
      { title: "Master Services Agreement", meta: "42 pages", icon: "FileText", tag: "General match" },
      { title: "Data Processing Addendum", meta: "12 pages", icon: "FileText", tag: "General match" },
      { title: "Reseller Agreement", meta: "28 pages", icon: "FileText", tag: "General match" },
    ] },
    { label: "Multivector", caption: "Token vectors match each word of the query to its best match in the contract, so one clause can carry the result.", results: [
      { title: "Reseller Agreement", meta: "§ 14.2 · Termination for convenience", icon: "FileText", tag: "Matches \"30 days notice\"" },
      { title: "Consulting Agreement", meta: "§ 9.1 · Either party may terminate", icon: "Handshake", tag: "Matches \"either party\"" },
      { title: "Master Services Agreement", meta: "42 pages", icon: "FileText", tag: "General match" },
    ] },
  ] as Mode[],
}

// Reranking: an art catalog, where the closest matches are often one artist's series (Dec 4 1:1: diversify the
// results). Opens on the diversified results.
export const rerankDemo = {
  query: "abstract painting in deep blues",
  modes: [
    { label: "Similarity only", caption: "Ranked by vector score alone: three works from one series, one already sold.", results: [
      { title: "Blue Field No. 3", meta: "Lena Ortiz · Oil · Sold", icon: "Image", tag: "Score 0.92" },
      { title: "Blue Field No. 4", meta: "Lena Ortiz · Oil · Available", icon: "Image", tag: "Score 0.91" },
      { title: "Blue Field No. 7", meta: "Lena Ortiz · Oil · Available", icon: "Image", tag: "Score 0.90" },
    ] },
    { label: "With your rules", caption: "A score formula in the query boosts available works and lowers sold ones.", results: [
      { title: "Blue Field No. 4", meta: "Lena Ortiz · Oil · Available", icon: "Image", tag: "Boosted" },
      { title: "Blue Field No. 7", meta: "Lena Ortiz · Oil · Available", icon: "Image", tag: "Boosted" },
      { title: "Blue Field No. 3", meta: "Lena Ortiz · Oil · Sold", icon: "Image", tag: "Lowered" },
    ] },
    { label: "Diversified", caption: "MMR balances similarity with variety, so the top results show different artists and media.", results: [
      { title: "Blue Field No. 4", meta: "Lena Ortiz · Oil · Available", icon: "Image", tag: "Most similar" },
      { title: "Night Current", meta: "Sami Haddad · Ink · Available", icon: "Brush", tag: "Adds variety" },
      { title: "Cobalt Study", meta: "Ana Ruiz · Textile · Available", icon: "Palette", tag: "Adds variety" },
    ] },
  ] as Mode[],
}

// (PMM, Dec 10): miniCOIL in action: the docs' own run, not illustrative data. The top result (limit 1) and its score
// for "Vectors in Medicine" over 30 titles, BM25 vs miniCOIL, from documentation/fastembed/fastembed-minicoil/.
export const minicoilDemo = {
  query: "Vectors in Medicine",
  modes: [
    { label: "BM25", caption: "BM25 weighs \"vector\" the same in every title, so a calculus title comes first.", results: [
      { title: "Advanced Vector Calculus for Engineers", meta: "Score 0.8405", icon: "Sigma", tag: "Keyword match" },
    ] },
    { label: "miniCOIL", caption: "miniCOIL reads \"vector\" in the context of medicine and ranks the public health title first.", results: [
      { title: "Vector Control Strategies in Public Health", meta: "Score 0.7006", icon: "HeartPulse", tag: "Keyword match, in context" },
    ] },
  ] as Mode[],
}

// The SSO tile's providers, matching its caption (Dec 4): Microsoft's mark for Active Directory and Azure AD, Okta's,
// and LDAP, SAML and OIDC as names, since they're protocols with no logo. Docs: cloud-premium (SSO, Premium tier).
// On a circle (design lead, 2026-12-12: "more circular", balanced rather than raised to a peak; a wide, tall ellipse
// earlier that day, 350 by 900 each way; the top half of a 140-radius circle before that, and in two centered rows
// before 2026-12-11), in the rails' 1px line, the chips set on it, Microsoft at its top and two on each side, the line
// passing behind them. Its top 44 units down a 190-tall box, its sides falling outside the card (the card clips them). Each chip
// sits where the circle crosses its x, the ones that overlap across at least a chip's height (40) apart, so none touch,
// and the outer ones about 16px in from the card's edges (design lead, 2026-12-12: tighter chips, 40px tall with 12px
// sides, the Microsoft mark smaller, and off the card's edges; 48px chips with 16px sides, touching the edges, before).
// A wider, flatter arc (the home, design lead, 2026-12-14: "more natural"; the 200 circle in the 340 box before): a circle
// of radius 260, drawn across the card's whole width (a 388 box, the 1200px container's bento card at 1:1, reaching over
// its 24px padding), so the chips have room along a gentler curve; their sides 10px (12 before), Microsoft a touch left
// of the top so the four outer chips sit evenly, 7 units apart at the closest and about 17px in from the card's edges.
const ARC = { w: 388, h: 190, cx: 194, top: 44, r: 260 }
const ARC_CY = ARC.top + ARC.r
const ARC_X = [46, 105, 188, 277, 342]
const CHIP_H = 40
const ARC_AT = ARC_X.map((x) => {
  const dx = x - ARC.cx
  const y = ARC_CY - Math.sqrt(ARC.r * ARC.r - dx * dx)
  return { left: (x / ARC.w) * 100, top: (y / ARC.h) * 100 }
})
// A point on a circle about the arc's center, at an angle from straight up (degrees, clockwise).
const arcPoint = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return { x: ARC.cx + r * Math.sin(a), y: ARC_CY - r * Math.cos(a) }
}
// How far round the bridge runs each side (degrees), past where the circle leaves the card, and where it fades out
// below the chips (units), so its inner chord doesn't stop short inside the card.
const BRIDGE_SPAN = 100
const BRIDGE_DEPTH = 44
const BRIDGE_FADE = [150, 250]
// The arc as a bridge (Home A, design lead, 2026-12-12: "a bridge on the background that should follow the path with
// the polygon style"): a truss along the providers' arc, in the vector globe's mesh style, straight lines only. Its top
// chord is the arc itself, as straight segments every 8 degrees (28 units); its bottom chord runs 44 units inside it,
// below the chips; diagonals zigzag between the two, so the truss is a row of triangles, as the globe's mesh is. Its
// lines are the globe's (visuals/vector-globe.tsx; design lead, 2026-12-12: the arc's hairline color before): 1px in
// the scene's label color, the chords at 18%, as the globe's nearest lines, the diagonals at 10%, passing behind the
// chips (design lead, 2026-12-14: 35% lower, as the globe's; 28% and 16% before). The truss sits in the polygon
// objects' glass, in its outline, as the globe does (design lead, 2026-12-14). It fades out downward toward the card's
// sides.
function arcBridge() {
  const STEP = 8
  const upper: { x: number; y: number }[] = []
  for (let a = -BRIDGE_SPAN; a <= BRIDGE_SPAN; a += STEP) upper.push(arcPoint(a, ARC.r))
  const lower = upper.slice(0, -1).map((_, i) => arcPoint(-BRIDGE_SPAN + i * STEP + STEP / 2, ARC.r - BRIDGE_DEPTH))
  const line = (pts: { x: number; y: number }[]) => pts.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ")
  const zigzag = upper.flatMap((q, i) => (lower[i] ? [q, lower[i]!] : [q]))
  // The truss's outline, for its glass: along the top chord and back along the bottom one.
  const outline = `${line(upper)} ${lower
    .slice()
    .reverse()
    .map((q) => `L${q.x.toFixed(1)},${q.y.toFixed(1)}`)
    .join(" ")} Z`
  return { lines: [line(upper), line(lower), line(zigzag)], outline }
}

// The polygon objects' glass (web.css, .web-glass-soft) as an SVG gradient, for a polygon object drawn in SVG: the same
// tint and fade, top to bottom of the shape (design lead, 2026-12-14).
const softGlass = (stop: "a" | "b") =>
  `color-mix(in oklab, var(--web-frame-tint) calc(var(--web-glass-${stop}) * var(--web-glass-soft)), transparent)`

// bridge: the arc as a bridge's truss, Home A's polygon style (design lead, 2026-12-12).
export function SsoProviders({ bridge = false }: { bridge?: boolean }) {
  // The chips are laid out in the box's own units and scale with it as one drawing (foreignObject), so on a narrow tile
  // they shrink together instead of crowding on a smaller arc.
  // On the elevated surface, neutral (web.css, .web-elevated; design lead, 2026-12-12: the plate with a hairline edge
  // before, and the icon tiles' indigo, then a color family each, tried that day and reverted).
  const chip = "web-elevated flex h-10 items-center rounded-full px-2.5"
  const name = "font-mono text-sm text-foreground"
  const providers = [
    { key: "ldap", w: 58, node: <span className={name}>LDAP</span> },
    { key: "okta", w: 46, node: <MonoImage src={`${ASSETS}/logos/integrations/okta.svg`} label="Okta" className="size-6 text-foreground" /> },
    { key: "microsoft", w: 106, node: <MonoImage src={`${ASSETS}/logos/customers/microsoft-mono.svg`} label="Microsoft Active Directory and Azure AD" className="h-4 w-[77px] text-foreground" /> },
    { key: "saml", w: 58, node: <span className={name}>SAML</span> },
    { key: "oidc", w: 58, node: <span className={name}>OIDC</span> },
  ]
  const { w, h, cx, r } = ARC
  const fade = `ssofade${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const bridgeShape = arcBridge()
  const drawing = (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto block w-full max-w-[388px]" overflow="visible" role="list" aria-label="Single sign-on providers">
      {bridge ? (
        <>
          <defs>
            <linearGradient id={`${fade}g`} gradientUnits="userSpaceOnUse" x1="0" y1={BRIDGE_FADE[0]} x2="0" y2={BRIDGE_FADE[1]}>
              <stop offset="0" stopColor="white" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id={fade} maskUnits="userSpaceOnUse" x={-100} y={-50} width={w + 200} height={400}>
              <rect x={-100} y={-50} width={w + 200} height={400} fill={`url(#${fade}g)`} />
            </mask>
            <linearGradient id={`${fade}glass`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: softGlass("a") }} />
              <stop offset="1" style={{ stopColor: softGlass("b") }} />
            </linearGradient>
          </defs>
          <g mask={`url(#${fade})`}>
        <path aria-hidden d={bridgeShape.outline} fill={`url(#${fade}glass)`} />
        {bridgeShape.lines.map((d, i) => (
          <path
            key={d}
            aria-hidden
            d={d}
            fill="none"
            stroke="var(--web-scene-label)"
            strokeOpacity={i < 2 ? 0.18 : 0.1}
            strokeWidth={1}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
          </g>
        </>
      ) : (
        <path
          aria-hidden
          d={`M ${cx - r} ${ARC_CY} A ${r} ${r} 0 0 1 ${cx + r} ${ARC_CY}`}
          fill="none"
          stroke="var(--web-line)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      )}
      {providers.map((p, i) => {
        const x = (ARC_AT[i]!.left / 100) * w
        const y = (ARC_AT[i]!.top / 100) * h
        return (
          <foreignObject key={p.key} role="listitem" x={x - p.w / 2} y={y - CHIP_H / 2} width={p.w} height={CHIP_H} overflow="visible">
            <div className={cn(chip, "w-full justify-center")}>{p.node}</div>
          </foreignObject>
        )
      })}
    </svg>
  )
  // Over the tile's 24px side padding, so the arc spans the card's whole width.
  return <div className="-mx-6">{drawing}</div>
}

// The compliance card's badges, all three it names (the home page's ComplianceBadges has no HIPAA): SOC 2, HIPAA and
// GDPR in the text color (design lead, 2026-12-12: the footer's four for a moment that day, reverted), each 52px on a
// 76px round tile (20% smaller than 64 on 96, design lead, 2026-12-12) on the monitoring logos' elevated surface
// (web.css, .web-elevated), round as the badges are (design lead, 2026-12-12; bare at 80px before), centered in the
// tile. Behind them, one line across the whole card through the badges' middles, 1px in the scene's label color at
// 28%, the polygon lines' (the SSO bridge, the zone globe), and every 8 seconds a short indigo line runs along it from
// left to right, behind the badges (web.css, .web-seal-pulse; the home, design lead, 2026-12-14: three lines with a
// truss of triangles between them, and before that day three plain lines gathering at the middle badge). It fills the
// tile's 128px visual slot and reaches out over its 20px side padding.
const SEAL_H = 128
// glow: the Security tile's indigo, Space's horizon coming down from the tile's top, kept to the tile's top-right
// corner and faded out toward the left and down, under the line (the home, design lead, 2026-12-14: like Security's;
// a plain radial indigo glow before, Home A, 2026-12-12).
export function ComplianceBadgesAll({ glow = false }: { glow?: boolean }) {
  return (
    <div className="relative -mx-5 flex w-[calc(100%+40px)] shrink-0 items-center justify-center" style={{ height: SEAL_H }}>
      {glow && (
        <span
          aria-hidden
          className="web-tile-pattern pointer-events-none absolute -top-5 right-0 h-[240px] w-full overflow-hidden rounded-tr-xl [mask-image:radial-gradient(70%_90%_at_100%_0%,black_10%,transparent_70%)]"
        >
          <PatternLayers ids={["space-horizon"]} />
        </span>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px overflow-hidden">
        <span className="absolute inset-0 bg-(--web-scene-label) opacity-28" />
        <span className="web-seal-pulse absolute inset-y-0 w-16" />
      </span>
      <ul aria-label="Compliance" className="relative flex items-center gap-4">
        {[["soc-2", "SOC 2 Type II"], ["hipaa", "HIPAA"], ["gdpr", "GDPR"]].map(([file, label]) => (
          <li key={file} className="web-elevated grid size-19 place-items-center rounded-full">
            <MonoImage src={`${ASSETS}/badges/${file}.svg`} label={label!} className="size-13 text-foreground" />
          </li>
        ))}
      </ul>
    </div>
  )
}

// The observability card's tools as a monitoring graph (design lead, 2026-12-12, on every home, from a sketch, then
// a reference chart): a value line rising to the right in Home A's polygon style (design lead, 2026-12-12: smooth
// curves before), straight from point to point like the hero chart's outline, in its indigo at 1.5px, with its 6px
// indigo squares at the points, over a very subtle indigo gradient that fades out downward, and a faint dotted line,
// straight too, beside it for comparison, high in the slot,
// with no background lines (design lead, 2026-12-12: three card-wide hairlines behind it before). The tools are points
// on the value line, each its brand mark alone in a small tile (the SSO chips' elevated surface, web.css .web-elevated, the mark in the text color; no
// names, the text under it names them), 56px with the mark at 28px, the size the round chips had (design lead,
// 2026-12-12; 36px and 20px for a moment that day), toward the middle: Prometheus low at a quarter of the width, Grafana in the
// middle, Datadog high at three quarters. It fills the tile's 128px visual slot and reaches out over its 20px side
// padding (sections/bento.tsx, compact), so the lines meet the card's edges.
const GRAPH_H = 128

// A line straight from point to point, as the hero chart's polygon and the vector globe's mesh are drawn.
const polyline = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")

// The graph's points for a width: each tool's tile center, the value line through them, and the comparison line.
function graphPoints(w: number) {
  const tools = [
    { file: "prometheus", name: "Prometheus", at: [w * 0.24, 88] as [number, number] },
    { file: "grafana", name: "Grafana", at: [w * 0.5, 56] as [number, number] },
    { file: "datadog", name: "Datadog", at: [w * 0.76, 28] as [number, number] },
  ]
  const value: [number, number][] = [
    [0, 66],
    [w * 0.11, 80],
    tools[0]!.at,
    [w * 0.37, 62],
    tools[1]!.at,
    [w * 0.62, 70],
    tools[2]!.at,
    [w * 0.89, 20],
    [w, 32],
  ]
  const compare: [number, number][] = [
    [0, 48],
    [w * 0.2, 74],
    [w * 0.44, 58],
    [w * 0.6, 76],
    [w * 0.84, 36],
    [w, 50],
  ]
  return { tools, value, compare }
}

// deep: the fill in the Compliance tile's corner glow's indigo, deeper at the line and blending down (Home A, design
// lead, 2026-12-12, to balance it with the bento's other indigo; web.css, --web-glow-deep).
export function MonitoringSteps({ deep = false }: { deep?: boolean }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [w, setW] = React.useState(388)
  const fill = `obs${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setW(el.clientWidth || 388)
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const { tools, value, compare } = graphPoints(w)
  const line = polyline(value)
  return (
    <div ref={box} className="relative -mx-5 w-[calc(100%+40px)] shrink-0" style={{ height: GRAPH_H }}>
      <svg aria-hidden viewBox={`0 0 ${w} ${GRAPH_H}`} className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            {deep ? (
              <>
                <stop offset="0" style={{ stopColor: "var(--web-glow-deep)" }} />
                <stop offset="0.35" style={{ stopColor: "var(--web-glow-mid)" }} />
                <stop offset="0.8" stopColor="var(--web-indigo)" stopOpacity="0" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="var(--web-indigo)" stopOpacity="0.14" />
                <stop offset="1" stopColor="var(--web-indigo)" stopOpacity="0" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d={polyline(compare)}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeOpacity={0.45}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeDasharray="0 5"
        />
        <path d={`${line} L${w},${GRAPH_H} L0,${GRAPH_H} Z`} fill={`url(#${fill})`} />
        <path d={line} fill="none" stroke="var(--web-indigo)" strokeWidth={1.5} strokeLinejoin="round" />
        {value
          .filter(([x], i) => x > 0 && x < w && !tools.some((t) => t.at === value[i]))
          .map(([x, y]) => (
            <rect key={x} x={Math.round(x - 3)} y={Math.round(y - 3)} width={6} height={6} fill="var(--web-indigo)" />
          ))}
      </svg>
      <ul aria-label="Monitoring tools: Prometheus, Grafana and Datadog">
        {tools.map((t) => (
          <li
            key={t.file}
            className="web-elevated absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl"
            style={{ left: t.at[0], top: t.at[1] }}
          >
            <MonoImage src={`${ASSETS}/logos/integrations/${t.file}.svg`} label={t.name} className="size-7 text-foreground" />
          </li>
        ))}
      </ul>
    </div>
  )
}

// The private networking card's clouds: AWS, Google Cloud and Azure (docs cloud-premium: private connectivity).
export function CloudLogos() {
  return (
    <ul className="flex items-center gap-3">
      {[["aws", "AWS PrivateLink"], ["google-cloud", "GCP Private Service Connect"], ["azure", "Azure Private Link"]].map(([file, label]) => (
        <li key={file} className="web-plate grid h-14 w-24 place-items-center rounded-full border border-(--web-line)">
          <MonoImage src={`${ASSETS}/logos/partners/${file}.svg`} label={label!} className="h-7 w-16 text-foreground" />
        </li>
      ))}
    </ul>
  )
}

// The multitenancy card: tenants as a payload field in one collection (docs manage-data/multitenancy).
// Two rows of tenants' payloads drifting sideways, one left and one right (design lead, 2026-12-12, from a reference,
// on every home; three still chips stacked before): each tag a tenant's group_id, in mono, on the Observability
// tiles' elevated surface (web.css, .web-elevated), neutral, its value in the text color (design lead, 2026-12-12: the icon tiles'
// indigo, then a color family per tenant, were tried that day and reverted), in 10px type, the charts' label size (design lead, 2026-12-12; 14px, then 12px, earlier that day). The rows fill the tile's 128px visual slot and reach out over its 20px side
// padding (sections/bento.tsx, compact), so the card's edges cut the tags, with no fade. Each row is drawn twice, so a
// lap ends where it began (web.css, .web-marquee-track), 72s a lap, slow (design lead, 2026-12-12; 36s before); still
// for reduced motion. Screen readers get one list.
const TENANT_ROWS = [
  ["tenant_a", "tenant_b", "tenant_c", "tenant_d"],
  ["tenant_e", "tenant_f", "tenant_g", "tenant_h"],
]
export function TenantKeys() {
  const tag = "web-elevated flex h-8 shrink-0 items-center rounded-lg px-2.5 font-mono text-[10px] whitespace-nowrap"
  return (
    <div className="relative -mx-5 flex h-32 w-[calc(100%+40px)] shrink-0 flex-col justify-center gap-3 overflow-hidden">
      <ul className="sr-only" aria-label="Tenants, each by its payload's group_id">
        {TENANT_ROWS.flat().map((t) => (
          <li key={t}>{`"group_id": "${t}"`}</li>
        ))}
      </ul>
      {TENANT_ROWS.map((row, r) => (
        <div
          key={r}
          aria-hidden
          className={cn("web-marquee-track flex w-max gap-3", r === 1 && "web-marquee-reverse")}
          style={{ animationDuration: "72s" }}
        >
          {[...row, ...row].map((t, i) => (
            <span key={i} className={tag}>
              <span className="text-muted-foreground">"group_id":&nbsp;</span>
              <span className="text-foreground">"{t}"</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

// All-time downloads as a running counter (Dec 4 review). The base is the sum of the public registries pulled on
// Dec 4, 2026: PyPI qdrant-client 318,912,482 (pepy.tech), Docker Hub qdrant/qdrant 62,947,702, npm JS clients
// 45,795,047, crates.io qdrant-client 6,842,674, NuGet Qdrant.Client 3,616,519, GitHub release assets 1,361,373.
// It then ticks at the combined recent rate, about 0.78M a day (PyPI 0.49M since Sep, Docker 0.17M since Jun,
// npm 0.11M since Mar), so it's an estimate past Dec 4. FastEmbed and the integrations are left out.
// ponytail: extrapolated, not fetched live (Docker Hub and pepy don't allow browser requests); refresh the base.
const DOWNLOADS_BASE = 439_475_797
const DOWNLOADS_AT = Date.UTC(2026, 11, 4)
const DOWNLOADS_PER_SECOND = 9
// Short counts on the counters (Meina, Dec 4): 35.8K+, 440M+. Rounded down, so the "+" stays true.
const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3, roundingMode: "floor" } as Intl.NumberFormatOptions)
export function DownloadsCounter() {
  const reduce = useReducedMotion()
  const count = () => DOWNLOADS_BASE + Math.max(0, Math.floor(((Date.now() - DOWNLOADS_AT) / 1000) * DOWNLOADS_PER_SECOND))
  const [n, setN] = React.useState(DOWNLOADS_BASE)
  React.useEffect(() => {
    const tick = () => setN(count())
    const first = setTimeout(tick, 0)
    const id = reduce ? undefined : setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [reduce])
  return <span className="tabular-nums">{short.format(n)}+ Downloads</span>
}

// The GitHub stars to the exact count as plain text (Daniel, Dec 4 1:1; the boxed counter dropped Dec 4 review), read live
// from the GitHub API, with the Dec 4 count until it answers (or if it's rate limited).
export function GitHubStars() {
  const [stars, setStars] = React.useState(35884)
  React.useEffect(() => {
    let live = true
    fetch("https://api.github.com/repos/qdrant/qdrant")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { stargazers_count?: number } | null) => {
        if (live && d?.stargazers_count) setStars(d.stargazers_count)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return (
    <a href="https://github.com/qdrant/qdrant" className="flex items-center gap-2 hover:underline">
      {short.format(stars)}+ GitHub Stars
    </a>
  )
}
