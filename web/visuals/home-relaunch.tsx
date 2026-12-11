"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { BrandMark } from "@qdrant/diagrams/brandmark"
import { ArrowLink } from "../lib/arrow-link"
import { ASSETS } from "../lib/assets"
import { CodePanel } from "../lib/code-panel"
import { Icon } from "../lib/icon"
import { heading } from "../lib/type"
import { threeVisual } from "../patterns/explorations/three"
import { MonoImage } from "../lib/mono-image"
import { tabClass } from "../lib/tabs"
import { useReducedMotion } from "../lib/use-reduced-motion"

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
function useTween(target: number[], ms = 700) {
  const [value, setValue] = React.useState(target)
  const from = React.useRef(target)
  React.useEffect(() => {
    const start = performance.now()
    const begin = from.current
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms)
      const e = 1 - Math.pow(1 - t, 3)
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
  presets: [
    { name: "Accuracy", values: [0.96, 0.5, 0.45, 0.42, 0.4, 0.9], config: ['"hnsw_config": { "m": 32, "ef_construct": 256 }', '"params": { "hnsw_ef": 256 }'] },
    { name: "Speed", values: [0.74, 0.96, 0.92, 0.62, 0.7, 0.5], config: ['"turbo": { "bits": "bits4", "memory": "pinned" }', '"params": { "indexed_only": true }'] },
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

export function ShapeHero({ shape = "hexagon", def: given }: { shape?: "triangle" | "hexagon"; def?: ShapeDef }) {
  const def: ShapeDef = given ?? (shape === "triangle" ? TRIANGLE : HEXAGON)
  const n = def.axes.length
  const { index, pick } = useCycle(def.presets.length, 3200)
  const preset = def.presets[index]!
  const values = useTween(preset.values)
  const points = values.map((v, i) => corner(i, n, R * v).join(",")).join(" ")
  return (
    <div className="w-[480px] max-w-full font-mono text-xs">
      {/* Wraps only when the preset names outgrow the row (the vector search page's use cases). */}
      <div className="flex flex-wrap items-center justify-center gap-3 px-3 py-2">
        <span className="text-(--web-scene-label) uppercase">Tune for</span>
        <div role="tablist" className="flex flex-wrap justify-center gap-1">
          {def.presets.map((p, i) => (
            <button key={p.name} type="button" role="tab" aria-selected={i === index} onClick={() => pick(i)} className={tabClass(i === index, "px-2 py-1 text-xs")}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto block w-full max-w-[360px]" role="img" aria-label={`A ${shape} of ${def.axes.join(", ")}, reshaped for ${preset.name.toLowerCase()}`}>
        {[1, 0.66, 0.33].map((k) => (
          <polygon key={k} points={ring(n, R * k)} fill="none" stroke="var(--web-scene-line)" strokeWidth={1} />
        ))}
        {def.axes.map((_, i) => {
          const [x, y] = corner(i, n, R)
          return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="var(--web-scene-line)" strokeWidth={1} />
        })}
        <polygon points={points} fill="color-mix(in oklab, var(--web-indigo) 22%, transparent)" stroke="var(--web-indigo)" strokeWidth={1.5} strokeLinejoin="round" />
        {values.map((v, i) => {
          const [x, y] = corner(i, n, R * v)
          return <circle key={i} cx={x} cy={y} r={3.5} fill="var(--web-indigo)" />
        })}
        <foreignObject x={C - 14} y={C - 14} width={28} height={28}>
          <BrandMark name="qdrant" size={28} className="text-(--web-scene-star)" title="Qdrant" />
        </foreignObject>
        {def.axes.map((a, i) => {
          const [x, y] = corner(i, n, R + 18)
          return (
            <text key={a} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="var(--web-scene-label)" fontSize={11} style={{ textTransform: "uppercase" }}>
              {a}
            </text>
          )
        })}
      </svg>
      {(preset.text || preset.config) && (
        <div className="flex min-h-16 flex-col items-center gap-1 px-3 py-2.5 text-foreground" aria-live="polite">
          {preset.text && <p className="mb-1 text-center font-sans text-sm text-muted-foreground">{preset.text}</p>}
          {preset.config?.map((line) => (
            <span key={line} className="truncate">{line}</span>
          ))}
        </div>
      )}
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
export function FlipVisual({ faces, ms = 7500, auto = true }: { faces: { label: string; node: React.ReactNode }[]; ms?: number; auto?: boolean }) {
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
      <div className="grid">
        {faces.map((f, i) => (
          <div
            key={f.label}
            aria-hidden={i !== index}
            className={cn(
              // A fade, not a 3D turn: a turned-away face has no area on screen, so a canvas diagram in it never starts.
              "col-start-1 row-start-1 transition-opacity duration-500",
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
export function FilterCode() {
  return (
    <CodePanel
      title="POST /collections/products/points/query"
      language="json"
      className="w-[552px] max-w-full rounded-none border-0"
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
export function SsoProviders() {
  const chip = "web-plate flex h-12 items-center rounded-full border border-(--web-line) px-4"
  return (
    <ul className="flex max-w-80 flex-wrap items-center justify-center gap-3">
      <li className={chip}>
        <MonoImage src={`${ASSETS}/logos/customers/microsoft-mono.svg`} label="Microsoft Active Directory and Azure AD" className="h-5 w-24 text-foreground" />
      </li>
      <li className={chip}>
        <MonoImage src={`${ASSETS}/logos/integrations/okta.svg`} label="Okta" className="size-6 text-foreground" />
      </li>
      {["LDAP", "SAML", "OIDC"].map((p) => (
        <li key={p} className={cn(chip, "font-mono text-sm text-foreground")}>{p}</li>
      ))}
    </ul>
  )
}

// The compliance card's badges, all three it names (the home page's ComplianceBadges has no HIPAA).
export function ComplianceBadgesAll() {
  return (
    <div className="flex items-center gap-6">
      {[["soc-2", "SOC 2 Type II"], ["hipaa", "HIPAA"], ["gdpr", "GDPR"]].map(([file, label]) => (
        <MonoImage key={file} src={`${ASSETS}/badges/${file}.svg`} label={label!} className="size-20" />
      ))}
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
export function TenantKeys() {
  return (
    <ul className="flex flex-wrap gap-2 font-mono text-xs">
      {["tenant_a", "tenant_b", "tenant_c"].map((t) => (
        <li key={t} className="web-plate rounded-md border border-(--web-line) px-2 py-1 text-foreground">
          <span className="text-muted-foreground">"group_id": </span>"{t}"
        </li>
      ))}
    </ul>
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
