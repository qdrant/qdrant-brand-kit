"use client"

import * as React from "react"
import { Calendar, ChartLine, X } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Card, CardContent } from "@qdrant/design-system/components/ui/card"
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@qdrant/design-system/components/ui/select"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  cpuSeries,
  metricsBanner,
  metricsDays,
  metricsRange,
  ramSeries,
  type Series,
  type SeriesTone,
} from "../content/console"
import { indigoIcon, tint } from "../lib/parts"
import { SelectContent } from "../lib/select"

// A cluster's Metrics tab, as the live Console shows it (2026-11-30): the observability banner, then Resources with
// its node and date range, then RAM and CPU over a week, as area charts in SVG with the palette's chart colors
// (System, Cache and Data in orange, red and blue; the curves from the site's metrics.png). Hovering a chart reads
// every series at that moment; a legend item hides or shows its series; the banner closes.

const toneClass: Record<SeriesTone, string> = {
  orange:
    "stroke-(--qd-color-orange-400) fill-(--qd-color-orange-400)/16 light:stroke-(--qd-color-orange-600) light:fill-(--qd-color-orange-600)/12",
  red: "stroke-(--qd-color-red-400) fill-(--qd-color-red-400)/16 light:stroke-(--qd-color-red-600) light:fill-(--qd-color-red-600)/12",
  blue: "stroke-(--qd-color-blue-400) fill-(--qd-color-blue-400)/16 light:stroke-(--qd-color-blue-600) light:fill-(--qd-color-blue-600)/12",
}
const dotClass: Record<SeriesTone, string> = {
  orange: "bg-(--qd-color-orange-400) light:bg-(--qd-color-orange-600)",
  red: "bg-(--qd-color-red-400) light:bg-(--qd-color-red-600)",
  blue: "bg-(--qd-color-blue-400) light:bg-(--qd-color-blue-600)",
}

// The value of a series at x (0 to 1), read along its line.
function valueAt(points: [number, number][], x: number) {
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!
    const [x1, y1] = points[i]!
    if (x <= x1) return x1 === x0 ? y1 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
  }
  return points[points.length - 1]![1]
}

// The moment at x, in the week the range covers (23 Nov 2026, 5:56 PM, plus seven days).
const start = Date.UTC(2026, 10, 23, 17, 56)
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]
function momentAt(x: number) {
  const d = new Date(start + x * 7 * 24 * 3600 * 1000)
  const h = d.getUTCHours()
  const m = String(d.getUTCMinutes()).padStart(2, "0")
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} 26 ${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`
}

export function AreaChart({
  axis,
  ticks,
  max,
  unit,
  series,
  legend,
}: {
  axis: string
  ticks: string[]
  max: number
  unit: string
  series: Series[]
  legend?: boolean
}) {
  const [hidden, setHidden] = React.useState<string[]>([])
  const [hover, setHover] = React.useState<number | null>(null)
  const W = 1000
  const H = 190
  const L = 84
  const R = 84
  const T = 10
  const B = 34
  const pw = W - L - R
  const ph = H - T - B
  const x = (v: number) => L + v * pw
  const y = (v: number) => T + ph - (v / max) * ph
  const line = (pts: [number, number][]) =>
    pts
      .map(
        ([a, b], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(b).toFixed(1)}`
      )
      .join(" ")
  const shown = series.filter((s) => !hidden.includes(s.name))

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setHover(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)))
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3">
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full overflow-visible text-muted-foreground"
            role="img"
            aria-label={`${axis} over the week: ${series.map((s) => s.name).join(", ")}`}
          >
            <g className="fill-current text-[11px]">
              <text
                transform={`translate(${16},${T + ph / 2}) rotate(-90)`}
                textAnchor="middle"
                className="fill-foreground text-[12px]"
              >
                {axis}
              </text>
              <text
                transform={`translate(${W - 16},${T + ph / 2}) rotate(90)`}
                textAnchor="middle"
                className="fill-foreground text-[12px]"
              >
                {axis}
              </text>
              {ticks.map((t, i) => {
                const ty = T + ph - (i / (ticks.length - 1)) * ph
                return (
                  <g key={t}>
                    <text x={L - 12} y={ty + 4} textAnchor="end">
                      {t}
                    </text>
                    <text x={W - R + 12} y={ty + 4}>
                      {t}
                    </text>
                  </g>
                )
              })}
              {/* Every other day's label, so they never overlap at the chart's size. */}
              {metricsDays.map(
                (d, i) =>
                  i % 2 === 0 && (
                    <text
                      key={d}
                      x={x(i / metricsDays.length) + 4}
                      y={H - 8}
                      textAnchor="middle"
                    >
                      {d}
                    </text>
                  )
              )}
            </g>
            <g className="stroke-current opacity-40">
              <line x1={L} x2={L} y1={T} y2={T + ph} />
              <line x1={W - R} x2={W - R} y1={T} y2={T + ph} />
              <line x1={L} x2={W - R} y1={T + ph} y2={T + ph} />
              {metricsDays.map((d, i) => (
                <line
                  key={d}
                  x1={x(i / metricsDays.length)}
                  x2={x(i / metricsDays.length)}
                  y1={T + ph}
                  y2={T + ph + 5}
                />
              ))}
            </g>
            {shown.map((s) => (
              <g key={s.name} className={toneClass[s.tone]}>
                <path
                  d={`${line(s.points)} L${x(1)},${y(0)} L${x(0)},${y(0)} Z`}
                  strokeWidth={0}
                />
                <path
                  d={line(s.points)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {hover !== null && (
              <g>
                <line
                  x1={x(hover)}
                  x2={x(hover)}
                  y1={T}
                  y2={T + ph}
                  className="stroke-foreground/40"
                  strokeDasharray="3 3"
                />
                {shown.map((s) => (
                  <circle
                    key={s.name}
                    cx={x(hover)}
                    cy={y(valueAt(s.points, hover))}
                    r={4}
                    strokeWidth={2}
                    className={cn(
                      toneClass[s.tone],
                      "fill-card light:fill-card"
                    )}
                  />
                ))}
              </g>
            )}
            <rect
              x={L}
              y={T}
              width={pw}
              height={ph}
              fill="transparent"
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </svg>
          {hover !== null && (
            <div
              className="pointer-events-none absolute top-0 z-10 flex min-w-40 flex-col gap-1 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
              style={{
                left: `${(x(hover) / W) * 100}%`,
                transform:
                  hover > 0.6
                    ? "translateX(calc(-100% - 12px))"
                    : "translateX(12px)",
              }}
            >
              <span className="text-muted-foreground">{momentAt(hover)}</span>
              {shown.map((s) => (
                <span key={s.name} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn("size-2 rounded-full", dotClass[s.tone])}
                  />
                  {s.name}
                  <span className="ml-auto tabular-nums">
                    {valueAt(s.points, hover).toFixed(2)}
                    {unit}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
        {legend && (
          <ul className="flex items-center gap-4 text-sm">
            {[...series].reverse().map((s) => {
              const off = hidden.includes(s.name)
              return (
                <li key={s.name}>
                  <button
                    type="button"
                    aria-pressed={!off}
                    onClick={() =>
                      setHidden((h) =>
                        off ? h.filter((n) => n !== s.name) : [...h, s.name]
                      )
                    }
                    className={cn(
                      "flex items-center gap-1.5 rounded-sm px-1 hover:bg-muted",
                      off && "text-muted-foreground line-through"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-3 rounded-full",
                        dotClass[s.tone],
                        off && "opacity-30"
                      )}
                    />
                    {s.name}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function MetricsBanner({ onClose }: { onClose: () => void }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-md",
            tint,
            indigoIcon
          )}
        >
          <ChartLine aria-hidden className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <p className="font-semibold">{metricsBanner.title}</p>
          <p className="text-sm text-muted-foreground">{metricsBanner.text}</p>
          <Button size="sm">Learn More</Button>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close"
          onClick={onClose}
        >
          <X />
        </Button>
      </CardContent>
    </Card>
  )
}

export function ResourcesBar({ nodes = 3 }: { nodes?: number }) {
  const items = Array.from({ length: nodes }, (_, i) => ({
    value: String(i),
    label: `Node #${i}`,
  }))
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold">Resources</p>
        <div className="flex flex-wrap items-center gap-2">
          <Select items={items} defaultValue="0">
            <SelectTrigger className="w-32" aria-label="Node">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="flex h-9 items-center gap-3 rounded-md border px-3 text-sm">
            {metricsRange}
            <Calendar aria-hidden className="size-4 text-muted-foreground" />
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

export function RamChart() {
  return (
    <AreaChart
      axis="RAM"
      unit=" GiB"
      ticks={["0.00 GiB", "0.50 GiB", "1.00 GiB", "1.50 GiB", "2.00 GiB"]}
      max={2}
      series={ramSeries}
      legend
    />
  )
}

export function CpuChart() {
  return (
    <AreaChart
      axis="CPU"
      unit=""
      ticks={["0", "0.13", "0.25", "0.38", "0.5"]}
      max={0.5}
      series={cpuSeries}
      legend
    />
  )
}

export function MetricsTab({ nodes }: { nodes?: number }) {
  const [banner, setBanner] = React.useState(true)
  return (
    <div className="flex flex-col gap-4 pt-2">
      {banner && <MetricsBanner onClose={() => setBanner(false)} />}
      <ResourcesBar nodes={nodes} />
      <RamChart />
      <CpuChart />
    </div>
  )
}
