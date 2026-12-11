"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { ProseBlock } from "../content/listings"
import type { Link } from "../content/site"
import type {
  BenchmarkData,
  BenchmarkEngine,
  BenchmarkMetricId,
} from "../content/platform"
import { ArrowLink } from "../lib/arrow-link"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { type } from "../lib/type"
import { tabBarClass, tabClass, tabListClass } from "../lib/tabs"
import { useTabRow } from "../lib/use-tab-row"
import { Prose } from "./article"

export type BenchmarkChartProps = SectionProps & {
  // Left out when the page header above already names the benchmark.
  header?: HeaderProps
  data: BenchmarkData
  // The engine drawn in amaranth (Qdrant); the others in a neutral that keeps 3:1.
  highlight?: BenchmarkEngine
  // How the page explains its method, and where its raw data is.
  methodology?: Link
  rawData?: Link
  // The first precision stop shown.
  defaultPrecision?: string
  // The switches' labels, Plot values and Precision unless given.
  switchLabels?: { metric?: string; precision?: string }
  // Names for the stops when they aren't precision thresholds, like the filtered search benchmark's regular and
  // filtered runs (2026-12-05). Without them a stop reads as "≥ 0.95".
  stopLabels?: Record<string, string>
  // The benchmark's reading of its results, under the chart, as prose.
  notes?: ProseBlock[]
  // bars: one horizontal bar per engine, the best first. scatter: each engine's RPS against its precision, one dot per
  // engine, as the filtered search benchmark plots it (design lead, 2026-12-09); it has no metric switch.
  layout?: "bars" | "scatter"
}

// A round axis maximum and its step, about four steps up from 0.
function axis(top: number) {
  const raw = Math.max(top, 1) / 4
  const p = 10 ** Math.floor(Math.log10(raw))
  const n = raw / p
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p
  return { max: Math.ceil(top / step) * step || step, step }
}

// The axes run a little past their ends, like the site's chart (precision -0.1 to 1.1, RPS from -30), so a dot at 0 or
// at full precision sits off the axis line.
const PRECISION_TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1]
const X_MIN = -0.05
const X_MAX = 1.05
const Y_PAD = 0.05

// Where a name may sit beside its dot, in px from the dot, in the order tried: right, left, then a step further above
// or below on either side, up to four steps, for dots that crowd together.
type NameSpot = { dx: number; dy: number; align: "start" | "end" }
const NAME_SPOTS: NameSpot[] = [
  { dx: 12, dy: 0, align: "start" },
  { dx: -12, dy: 0, align: "end" },
  ...[1, 2, 3, 4].flatMap((step) =>
    [-1, 1].flatMap((up) => [
      { dx: 8, dy: up * 18 * step, align: "start" as const },
      { dx: -8, dy: up * 18 * step, align: "end" as const },
    ])
  ),
]
const NAME_HEIGHT = 16
// About the width of a 12px Mona Sans character, to size a name before it renders.
const CHAR_WIDTH = 6.8

// The scatter: precision across, RPS up, one dot per engine with its name beside it. The RPS axis fits the dataset's
// highest value in either plot value, so it holds still when the switch changes and the dots move (the site's chart
// does the same). Qdrant's dot is amaranth, the others the one neutral, and every dot is named, so color is never the
// only cue: each name takes the first spot beside its dot that overlaps no other name or dot and stays in the plot,
// Qdrant's first. The values are in a table for screen readers.
function Scatter({
  data,
  dataset,
  stop,
  highlight,
}: {
  data: BenchmarkData
  dataset: string
  stop: string
  highlight: BenchmarkEngine
}) {
  const plot = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ width: 960, height: 320 })
  React.useEffect(() => {
    const el = plot.current
    if (!el) return
    const observer = new ResizeObserver(() => setSize({ width: el.clientWidth, height: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const runs = data.results[dataset] ?? {}
  const top = Math.max(0, ...Object.values(runs).flatMap((r) => Object.values(r.rps ?? {}) as number[]))
  const y = axis(top)
  const yMin = -y.max * Y_PAD
  const yTicks = Array.from({ length: Math.round(y.max / y.step) + 1 }, (_, i) => i * y.step)
  const left = (v: number) => ((v - X_MIN) / (X_MAX - X_MIN)) * 100
  const bottom = (v: number) => ((v - yMin) / (y.max - yMin)) * 100
  const rps = runs[stop]?.rps ?? {}
  const precision = runs[stop]?.precision ?? {}
  const label = (id: BenchmarkMetricId) => data.metrics.find((m) => m.id === id)?.label ?? id
  const points = (Object.keys(rps) as BenchmarkEngine[])
    .map((engine) => ({ engine, x: precision[engine] ?? 0, y: rps[engine] ?? 0 }))
    .sort((a, b) => (a.engine === highlight ? -1 : b.engine === highlight ? 1 : b.y - a.y))

  // Names placed in px on the measured plot.
  type Box = { x0: number; x1: number; y0: number; y1: number }
  const hits = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1
  const at = points.map((p) => ({
    px: (left(p.x) / 100) * size.width,
    py: (1 - bottom(p.y) / 100) * size.height,
  }))
  const dots: Box[] = at.map(({ px, py }) => ({ x0: px - 7, x1: px + 7, y0: py - 7, y1: py + 7 }))
  const taken: Box[] = []
  const names = points.map((p, i) => {
    const { px, py } = at[i]!
    const width = data.engines[p.engine].length * CHAR_WIDTH
    const boxOf = (s: NameSpot): Box => {
      const x0 = s.align === "start" ? px + s.dx : px + s.dx - width
      return { x0, x1: x0 + width, y0: py + s.dy - NAME_HEIGHT / 2, y1: py + s.dy + NAME_HEIGHT / 2 }
    }
    const fits = (b: Box) =>
      b.x0 >= 0 &&
      b.x1 <= size.width &&
      b.y0 >= 0 &&
      b.y1 <= size.height &&
      !taken.some((t) => hits(t, b)) &&
      !dots.some((d, j) => j !== i && hits(d, b))
    const spot = NAME_SPOTS.find((s) => fits(boxOf(s))) ?? NAME_SPOTS[px > size.width / 2 ? 1 : 0]!
    taken.push(boxOf(spot))
    return { ...p, spot }
  })
  const fmt = (v: number, digits = 2) => v.toLocaleString("en-US", { maximumFractionDigits: digits })
  const move = "motion-safe:transition-[left,bottom] motion-safe:duration-500 motion-safe:ease-out"

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 px-5 pt-8 pb-5 md:px-6">
      {/* RPS axis: its title above the ticks */}
      <span aria-hidden className={cn(type.xsmall, "col-span-2 mb-3 font-mono uppercase")}>
        {label("rps")}
      </span>
      <div aria-hidden className="relative h-72 w-12 md:h-80">
        {yTicks.map((t) => (
          <span
            key={t}
            className="absolute right-0 translate-y-1/2 font-mono text-xs text-muted-foreground tabular-nums"
            style={{ bottom: `${bottom(t)}%` }}
          >
            {fmt(t, 0)}
          </span>
        ))}
      </div>
      <div ref={plot} aria-hidden className="relative h-72 border-b border-l border-(--web-line-strong) md:h-80">
        {yTicks.map((t) => (
          <span key={t} className="absolute inset-x-0 border-t border-(--web-line)" style={{ bottom: `${bottom(t)}%` }} />
        ))}
        {PRECISION_TICKS.map((t) => (
          <span key={t} className="absolute inset-y-0 border-l border-(--web-line)" style={{ left: `${left(t)}%` }} />
        ))}
        {names.map((p) => {
          const on = p.engine === highlight
          const place = { left: `${left(p.x)}%`, bottom: `${bottom(p.y)}%` }
          return (
            <React.Fragment key={p.engine}>
              <span
                className={cn(
                  "absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full",
                  move,
                  on ? "z-10 bg-(--web-chart-qdrant)" : "bg-(--web-chart-other)"
                )}
                style={place}
              />
              <span
                className={cn(
                  "absolute text-xs leading-4 whitespace-nowrap",
                  move,
                  on ? "z-10 text-foreground" : "text-muted-foreground"
                )}
                style={{
                  ...place,
                  transform: `translate(calc(${p.spot.align === "end" ? "-100%" : "0%"} + ${p.spot.dx}px), calc(50% + ${p.spot.dy}px))`,
                }}
              >
                {data.engines[p.engine]}
              </span>
            </React.Fragment>
          )
        })}
      </div>
      {/* Precision axis: the ticks, then its title */}
      <span />
      <div aria-hidden className="relative mt-2 h-4">
        {PRECISION_TICKS.map((t) => (
          <span
            key={t}
            className="absolute -translate-x-1/2 font-mono text-xs text-muted-foreground tabular-nums"
            style={{ left: `${left(t)}%` }}
          >
            {t.toFixed(1)}
          </span>
        ))}
      </div>
      <span />
      <span aria-hidden className={cn(type.xsmall, "mt-3 text-center font-mono uppercase")}>
        {label("precision")}
      </span>
      <table className="sr-only">
        <thead>
          <tr>
            <th scope="col">Engine</th>
            <th scope="col">{label("precision")}</th>
            <th scope="col">{label("rps")}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.engine}>
              <th scope="row">{data.engines[p.engine]}</th>
              <td>{fmt(p.x, 4)}</td>
              <td>{fmt(p.y)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// A segmented switch for one choice: mono labels, the active one on the highlight with an indigo mark under it.
function Switch<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  const tabRow = useTabRow()
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className={cn(type.xsmall, "font-mono uppercase")}>{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        ref={tabRow}
        className={tabListClass}
      >
        {options.map((o) => {
          const on = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={tabClass(on)}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// An interactive benchmark (2026-11-21): dataset tabs, a metric and a precision switch, and one horizontal bar per
// engine, the best first. Qdrant, the highlighted engine, is amaranth, the brand's color, and the others a neutral that
// keeps 3:1 on the card, so they don't read as disabled (design lead, 2026-12-01 and 2026-12-03). Only published
// figures, with a link to how they were measured. The filtered search benchmark (2026-12-05) names its stops (regular and
// filtered search), plots precision as a result, has no dataset facts or thread counts, and reads its results under the
// chart.
export function BenchmarkChart({
  header,
  data,
  highlight = "qdrant",
  methodology,
  rawData,
  defaultPrecision,
  switchLabels,
  stopLabels,
  notes,
  layout = "bars",
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: BenchmarkChartProps) {
  const [datasetId, setDatasetId] = React.useState(data.datasets[0]?.id ?? "")
  const [metricId, setMetricId] = React.useState<BenchmarkMetricId>(
    data.metrics[0]?.id ?? "rps"
  )
  const [precision, setPrecision] = React.useState(
    defaultPrecision ?? data.precisions[0] ?? ""
  )

  const dataset =
    data.datasets.find((d) => d.id === datasetId) ?? data.datasets[0]
  const metric = data.metrics.find((m) => m.id === metricId) ?? data.metrics[0]
  const values =
    (dataset && metric && data.results[dataset.id]?.[precision]?.[metric.id]) ||
    {}
  const rows = (Object.entries(values) as [BenchmarkEngine, number][]).sort(
    (a, b) => (metric?.lowerIsBetter ? a[1] - b[1] : b[1] - a[1])
  )
  const max = Math.max(...rows.map(([, v]) => v), 0)
  const facts = (
    [
      [dataset?.vectors, "vectors"],
      [dataset?.dimensions, "dimensions"],
      [dataset?.distance, "distance"],
    ] as const
  ).filter(([value]) => value)

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={className}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)"
    >
      {header && (
        <SectionHeader
          kicker={header.kicker}
          title={header.title}
          description={header.description}
        />
      )}

      <div className="web-tray rounded-[calc(var(--radius-xl)+4px)]">
        <Plate as="figure" className="flex min-w-0 flex-col rounded-xl">
          {/* Dataset tabs */}
          <div role="tablist" aria-label="Dataset" className={tabBarClass}>
            {data.datasets.map((d) => {
              const on = d.id === dataset?.id
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setDatasetId(d.id)}
                  // A long row of datasets takes the compact tab (design lead, 2026-12-09).
                  className={tabClass(
                    on,
                    undefined,
                    data.datasets.length > 6 ? "compact" : "default"
                  )}
                >
                  {d.id}
                </button>
              )
            })}
          </div>

          {/* The dataset's facts and the switches */}
          <div className="flex flex-col gap-6 border-b border-(--web-line) p-5 md:flex-row md:items-end md:justify-between md:p-6">
            {/* Without facts the switches start on the left. */}
            {facts.length > 0 && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground tabular-nums">
                {facts.map(([value, name]) => (
                  <span key={name}>
                    <span className="text-foreground">{value}</span> {name}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-6">
              {layout === "bars" && (
                <Switch
                  label={switchLabels?.metric ?? "Plot values"}
                  options={data.metrics.map((m) => ({
                    value: m.id,
                    label: m.label,
                  }))}
                  value={metricId}
                  onChange={setMetricId}
                />
              )}
              <Switch
                label={switchLabels?.precision ?? "Precision"}
                options={data.precisions.map((p) => ({
                  value: p,
                  label: stopLabels?.[p] ?? `≥ ${p}`,
                }))}
                value={precision}
                onChange={setPrecision}
              />
            </div>
          </div>

          <figcaption className="sr-only">
            {layout === "scatter" ? "RPS against precision" : metric?.label} on{" "}
            {dataset?.id}
            {stopLabels
              ? `, ${stopLabels[precision] ?? precision}`
              : ` at precision ${precision} or higher`}
          </figcaption>
          {layout === "scatter" ? (
            dataset && (
              <Scatter
                data={data}
                dataset={dataset.id}
                stop={precision}
                highlight={highlight}
              />
            )
          ) : (
            <ol className="flex flex-col gap-4 p-5 md:p-6">
              {rows.map(([engine, value], i) => {
                const on = engine === highlight
                const width = max > 0 ? Math.max((value / max) * 100, 1.5) : 0
                return (
                  <li
                    key={engine}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 md:grid-cols-[9rem_minmax(0,1fr)_7rem]"
                  >
                    <span
                      className={cn(
                        "flex items-center gap-2 text-sm",
                        on ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      <span className="font-mono text-xs text-muted-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {data.engines[engine]}
                    </span>
                    <span className="col-span-2 row-start-2 h-3 overflow-hidden rounded-xs bg-(--web-tray) md:col-span-1 md:row-start-auto">
                      <span
                        className={cn(
                          "block h-full rounded-xs transition-[width] duration-500 ease-out",
                          on
                            ? "bg-(--web-chart-qdrant)"
                            : "bg-(--web-chart-other)"
                        )}
                        style={{ width: `${width}%` }}
                      />
                    </span>
                    <span
                      className={cn(
                        "col-start-2 row-start-1 text-right font-mono text-sm tabular-nums md:col-start-3",
                        on ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {value.toLocaleString("en-US")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {metric?.unit}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ol>
          )}

          {/* Footer: how to read it, and the method */}
          <div className="flex flex-col gap-3 border-t border-(--web-line) px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
            <p className={type.xsmall}>
              {[
                layout === "bars" &&
                  (metric?.lowerIsBetter
                    ? "Lower is better"
                    : "Higher is better"),
                metric?.threads &&
                  `${metric.threads} ${metric.threads === 1 ? "search thread" : "search threads"}`,
                data.updated,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {methodology && (
                <ArrowLink href={methodology.href} className="text-sm">
                  {methodology.label}
                </ArrowLink>
              )}
              {rawData && (
                <ArrowLink href={rawData.href} className="text-sm">
                  {rawData.label}
                </ArrowLink>
              )}
            </div>
          </div>
        </Plate>
      </div>

      {notes && notes.length > 0 && <Prose blocks={notes} />}
    </Section>
  )
}
