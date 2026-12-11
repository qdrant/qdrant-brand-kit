"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { BrandMark } from "@qdrant/diagrams/brandmark"
import { ArrowLink } from "../lib/arrow-link"
import { ASSETS } from "../lib/assets"
import { CodePanel } from "../lib/code-panel"
import { Icon } from "../lib/icon"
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
  { icon: "HardDrive", name: "Storage", detail: "Gridstore, TurboQuant, memory tiers" },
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
export function CompressionInAction() {
  const rows = [
    { label: "float32", mb: 585, note: "recall 94.8" },
    { label: "turbo16", mb: 293, note: "recall 95.0" },
    { label: "turbo8", mb: 147, note: "recall 95.4" },
  ]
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
            <div className="h-2 rounded-full bg-(--web-indigo)" style={{ width: `${(r.mb / 585) * 100}%` }} />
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
export function PipnnInAction() {
  const rows = [
    { label: "glove-100", hnsw: 38.4, pipnn: 6.9, recall: "81.22% vs 80.51%" },
    { label: "sift-128", hnsw: 26.5, pipnn: 5.4, recall: "99.07% vs 98.56%" },
    { label: "cohere-1M", hnsw: 84.0, pipnn: 16.2, recall: "97.83% vs 97.32%" },
  ]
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
            <div className="h-2 rounded-full bg-(--web-indigo)" style={{ width: `${(r.pipnn / 84) * 100}%` }} />
          </div>
          <div className="h-1 rounded-full bg-(--web-line)" style={{ width: `${(r.hnsw / 84) * 100}%` }} />
        </div>
      ))}
      <p className="text-xs text-muted-foreground">PiPNN (top bar) against the default HNSW builder (bottom bar), same graph settings. In 1.20.1 behind a feature flag.</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <ArrowLink href="/blog/pipnn-faster-index-builds/">Read the PiPNN Results</ArrowLink>
        <ArrowLink href="/articles/faster-indexing-at-scale-with-pipnn/">See How PiPNN Works</ArrowLink>
      </div>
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

// (PMM, Dec 10): relevance feedback in action: the relative gain in abovethreshold@10 over the plain retriever for
// Qwen3-Embedding-0.6B with colBERTv2.0 as the feedback model, from the Results table in articles/relevance-feedback.
// The article simulated the scoring on 100 documents per query; the caption says so.
export function RelevanceFeedbackInAction() {
  const rows = [
    { label: "SCIDOCS", gain: 38.72 },
    { label: "MSMARCO", gain: 23.23 },
    { label: "NFCorpus", gain: 10.34 },
    { label: "FiQA-2018", gain: 6.45 },
    { label: "Quora", gain: 5.04 },
  ]
  return (
    <div className="flex h-full w-[552px] max-w-full flex-col justify-center gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">More relevant results in the top 10 · Qwen3-0.6B → colBERTv2.0</p>
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-foreground">{r.label}</span>
            <span className="text-muted-foreground">+{r.gain}%</span>
          </div>
          <div className="h-2 rounded-full bg-[color-mix(in_oklab,var(--web-indigo)_10%,transparent)]">
            <div className="h-2 rounded-full bg-(--web-indigo)" style={{ width: `${(r.gain / 38.72) * 100}%` }} />
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">Relative gain in abovethreshold@10 over the retriever alone, on five BEIR datasets, simulated on 100 documents per query.</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <ArrowLink href="/articles/relevance-feedback/">See All Relevance Feedback Results</ArrowLink>
      </div>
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
