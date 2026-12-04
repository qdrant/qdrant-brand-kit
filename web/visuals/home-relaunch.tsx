"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { CodePanel } from "../lib/code-panel"
import { Icon } from "../lib/icon"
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
  const [held, setHeld] = React.useState(false)
  React.useEffect(() => {
    if (still || held || count < 2 || ms <= 0) return
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), ms)
    return () => window.clearInterval(t)
  }, [still, held, count, ms])
  return { index, pick: (i: number) => { setHeld(true); setIndex(i) } }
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

type Preset = { name: string; values: number[]; config: string[] }

const TRIANGLE = {
  axes: ["Accuracy", "Speed", "Cost"],
  presets: [
    { name: "Accuracy", values: [0.96, 0.5, 0.42], config: ['"hnsw_config": { "m": 32, "ef_construct": 256 }', '"params": { "hnsw_ef": 256 }'] },
    { name: "Speed", values: [0.72, 0.96, 0.58], config: ['"turbo": { "bits": "bits4", "memory": "pinned" }', '"quantization": { "rescore": true, "oversampling": 2.0 }'] },
    { name: "Cost", values: [0.68, 0.56, 0.96], config: ['"vectors": { "memory": "cold" }', '"turbo": { "bits": "bits2" }'] },
  ] as Preset[],
}

const HEXAGON = {
  axes: ["Accuracy", "Latency", "Throughput", "Cost", "Footprint", "Freshness"],
  presets: [
    { name: "Accuracy", values: [0.96, 0.55, 0.5, 0.45, 0.4, 0.8], config: TRIANGLE.presets[0]!.config },
    { name: "Speed", values: [0.75, 0.96, 0.9, 0.6, 0.62, 0.8], config: TRIANGLE.presets[1]!.config },
    { name: "Cost", values: [0.7, 0.55, 0.6, 0.96, 0.95, 0.8], config: TRIANGLE.presets[2]!.config },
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

export function ShapeHero({ shape }: { shape: "triangle" | "hexagon" }) {
  const def = shape === "triangle" ? TRIANGLE : HEXAGON
  const n = def.axes.length
  const { index, pick } = useCycle(def.presets.length, 3200)
  const preset = def.presets[index]!
  const values = useTween(preset.values)
  const points = values.map((v, i) => corner(i, n, R * v).join(",")).join(" ")
  return (
    <div className="w-[480px] max-w-full font-mono text-xs">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <span className="text-(--web-scene-label) uppercase">Tune for</span>
        <div role="tablist" className="flex gap-1">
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
        {def.axes.map((a, i) => {
          const [x, y] = corner(i, n, R + 18)
          return (
            <text key={a} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="var(--web-scene-label)" fontSize={11} style={{ textTransform: "uppercase" }}>
              {a}
            </text>
          )
        })}
      </svg>
      <div className="flex min-h-16 flex-col items-center gap-1 px-3 py-2.5 text-(--web-indigo-text)" aria-live="polite">
        {preset.config.map((line) => (
          <span key={line} className="truncate">{line}</span>
        ))}
      </div>
    </div>
  )
}

// A tile that flips between faces on its own every `ms`, and on click (which stops the flipping).
// `auto={false}` flips on click only (Neil, Dec 4: the flipping was too much; the calmer option).
export function FlipVisual({ faces, ms = 6000, auto = true }: { faces: { label: string; node: React.ReactNode }[]; ms?: number; auto?: boolean }) {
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
export function CompressionInAction() {
  const rows = [
    { label: "float32", gb: 30.7, note: "Original vectors" },
    { label: "TurboQuant 4-bit", gb: 3.84, note: "8x smaller" },
    { label: "TurboQuant 1-bit", gb: 0.96, note: "32x smaller" },
  ]
  return (
    <div className="flex flex-col gap-4 p-5 text-sm">
      <p className="font-mono text-xs text-(--web-scene-label) uppercase">10M vectors × 768 dimensions, in RAM</p>
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-foreground">{r.label}</span>
            <span className="text-muted-foreground">{r.gb} GB · {r.note}</span>
          </div>
          <div className="h-2 rounded-full bg-[color-mix(in_oklab,var(--web-indigo)_10%,transparent)]">
            <div className="h-2 rounded-full bg-(--web-indigo)" style={{ width: `${(r.gb / 30.7) * 100}%`, minWidth: 4 }} />
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">Rescore the top results with the original vectors to keep accuracy.</p>
    </div>
  )
}

export const hybridDemo = {
  query: "AX-700 noise cancelling",
  modes: [
    { label: "Keyword", caption: "BM25 finds the exact model name, including accessories that share it.", results: [
      { title: "AX-700 Ear Pads", meta: "€29 · Replacement pads", icon: "Ear", tag: "Keyword" },
      { title: "AX-700 Headphones", meta: "€329 · Over-ear, ANC", icon: "Headphones", tag: "Keyword" },
      { title: "AX-700 Case", meta: "€39 · Travel case", icon: "Briefcase", tag: "Keyword" },
    ] },
    { label: "Semantic", caption: "Dense vectors find what the query means, even under other names.", results: [
      { title: "Halo Over-Ear ANC", meta: "€349 · Over-ear, ANC", icon: "Headphones", tag: "Semantic" },
      { title: "Drift Wireless ANC", meta: "€279 · Over-ear, ANC", icon: "Headphones", tag: "Semantic" },
      { title: "AX-700 Headphones", meta: "€329 · Over-ear, ANC", icon: "Headphones", tag: "Semantic" },
    ] },
    { label: "Hybrid", caption: "Reciprocal Rank Fusion puts the product both lists found first, then mixes in the rest by rank.", results: [
      { title: "AX-700 Headphones", meta: "€329 · Over-ear, ANC", icon: "Headphones", tag: "In both lists" },
      { title: "Halo Over-Ear ANC", meta: "€349 · Over-ear, ANC", icon: "Headphones", tag: "Top semantic" },
      { title: "AX-700 Ear Pads", meta: "€29 · Replacement pads", icon: "Ear", tag: "Top keyword" },
    ] },
  ] as Mode[],
}

export const filterDemo = {
  query: "wireless noise cancelling headphones",
  chips: ["Electronics", "Price ≤ €500", "Store within 1 km"],
  modes: [
    { label: "Vector only", caption: "The closest vectors, wherever they are and whatever they cost.", results: [
      { title: "Studio Max ANC", meta: "€649 · 12 km away", icon: "Headphones", tag: "Over budget", miss: true },
      { title: "Drift Wireless ANC", meta: "€279 · 0.6 km away", icon: "Headphones", tag: "Matches" },
      { title: "Nimbus ANC Earbuds", meta: "€199 · 8 km away", icon: "Headphones", tag: "Too far", miss: true },
    ] },
    { label: "One-stage filter", caption: "Qdrant checks the filter while it walks the graph, so every result matches.", results: [
      { title: "Drift Wireless ANC", meta: "€279 · 0.6 km away", icon: "Headphones", tag: "Matches" },
      { title: "Arc Wireless ANC", meta: "€229 · 0.9 km away", icon: "Headphones", tag: "Matches" },
      { title: "Nimbus Lite ANC", meta: "€149 · 0.4 km away", icon: "Headphones", tag: "Matches" },
    ] },
  ] as Mode[],
}

export const multivectorDemo = {
  query: "headphones that fold flat for flights",
  modes: [
    { label: "One vector", caption: "One vector per product sums up the whole listing.", results: [
      { title: "Halo Over-Ear ANC", meta: "€349 · Over-ear", icon: "Headphones", tag: "General match" },
      { title: "Drift Wireless ANC", meta: "€279 · Over-ear", icon: "Headphones", tag: "General match" },
      { title: "Studio Max ANC", meta: "€649 · Over-ear", icon: "Headphones", tag: "General match" },
    ] },
    { label: "Multivector", caption: "Token vectors score each listing on its best-matching parts, like \"folds flat\" in the specs.", results: [
      { title: "Arc Fold ANC", meta: "€229 · Folds flat", icon: "Headphones", tag: "Matches \"fold flat\"" },
      { title: "Drift Travel ANC", meta: "€299 · Airline adapter", icon: "Plane", tag: "Matches \"flights\"" },
      { title: "Halo Over-Ear ANC", meta: "€349 · Over-ear", icon: "Headphones", tag: "General match" },
    ] },
  ] as Mode[],
}

export const rerankDemo = {
  query: "noise cancelling headphones",
  modes: [
    { label: "Similarity only", caption: "Ranked by vector score alone.", results: [
      { title: "Studio Max ANC", meta: "Out of stock", icon: "Headphones", tag: "Score 0.91" },
      { title: "Halo Over-Ear ANC", meta: "In stock · 4.7 stars", icon: "Headphones", tag: "Score 0.89" },
      { title: "Drift Wireless ANC", meta: "In stock · 4.8 stars", icon: "Headphones", tag: "Score 0.88" },
    ] },
    { label: "With your rules", caption: "A score formula in the query boosts what's in stock and well rated.", results: [
      { title: "Drift Wireless ANC", meta: "In stock · 4.8 stars", icon: "Headphones", tag: "Boosted" },
      { title: "Halo Over-Ear ANC", meta: "In stock · 4.7 stars", icon: "Headphones", tag: "Boosted" },
      { title: "Studio Max ANC", meta: "Out of stock", icon: "Headphones", tag: "Lowered" },
    ] },
  ] as Mode[],
}

// The GitHub stars as an old-school counter, one boxed digit each, to the exact count (Daniel, Dec 4 1:1), read live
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
      <span className="flex gap-0.5 font-mono" aria-label={`${stars.toLocaleString("en-US")} GitHub stars`}>
        {String(stars).split("").map((d, i) => (
          <span key={i} aria-hidden className="web-plate rounded-sm border border-(--web-line) px-1 py-0.5 leading-none tabular-nums">
            {d}
          </span>
        ))}
      </span>
      GitHub Stars
    </a>
  )
}
