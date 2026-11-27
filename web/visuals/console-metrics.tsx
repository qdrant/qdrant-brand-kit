"use client"

import { ArrowUpDown, Calendar, Ellipsis, SquareCode } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Card, CardContent } from "@qdrant/design-system/components/ui/card"
import { cn } from "@qdrant/design-system/lib/utils"

import { BrowserWindow } from "./browser-window"
import {
  AccountBar,
  ConsoleShell,
  ConsoleTabs,
  StatusBadge,
} from "./console-parts"

// A cluster's Metrics tab in the Console (Cloud page, "Cluster Visibility (Console)"; design lead, 2026-11-27),
// rebuilt from the design system's components the way the site's screenshot shows it (metrics.png): the whole
// Console in a browser window, its side menu, the account bar, the cluster with its tabs, and the Resources charts
// (RAM and CPU over a week). The names, dates and curves are the screenshot's; the charts are drawn in SVG in the
// palette's chart colors (System, Cache and Data in orange, red and blue, as in the screenshot).

const tabs = [
  "Overview",
  "API Keys",
  "Metrics",
  "Logs",
  "Backups",
  "Configuration",
  "Inference",
]

const days = [
  "3 Jul 26 10:47 AM",
  "4 Jul 26 10:44 AM",
  "5 Jul 26 10:40 AM",
  "6 Jul 26 10:37 AM",
  "7 Jul 26 10:33 AM",
  "8 Jul 26 10:30 AM",
  "9 Jul 26 10:26 AM",
]

type Tone = "orange" | "red" | "blue"
type Series = { name: string; tone: Tone; points: [number, number][] }

// Each series' line and its 16% fill, at 400 on dark and 600 on light, like colored marks elsewhere in the Console.
const toneClass: Record<Tone, string> = {
  orange:
    "stroke-(--qd-color-orange-400) fill-(--qd-color-orange-400)/16 light:stroke-(--qd-color-orange-600) light:fill-(--qd-color-orange-600)/12",
  red: "stroke-(--qd-color-red-400) fill-(--qd-color-red-400)/16 light:stroke-(--qd-color-red-600) light:fill-(--qd-color-red-600)/12",
  blue: "stroke-(--qd-color-blue-400) fill-(--qd-color-blue-400)/16 light:stroke-(--qd-color-blue-600) light:fill-(--qd-color-blue-600)/12",
}
const dotClass: Record<Tone, string> = {
  orange: "bg-(--qd-color-orange-400) light:bg-(--qd-color-orange-600)",
  red: "bg-(--qd-color-red-400) light:bg-(--qd-color-red-600)",
  blue: "bg-(--qd-color-blue-400) light:bg-(--qd-color-blue-600)",
}

const ram: Series[] = [
  {
    name: "Data",
    tone: "blue",
    points: [
      [0, 1.7], [0.22, 1.7], [0.225, 1.65], [0.265, 1.65], [0.27, 1.69], [0.276, 1.66], [0.282, 0.3],
      [0.29, 0.28], [0.3, 0.35], [0.33, 0.45], [0.36, 0.55], [0.37, 0.5], [0.4, 0.65], [0.42, 0.68],
      [0.45, 0.8], [0.48, 0.85], [0.5, 0.92], [0.52, 1.05], [0.55, 1.1], [0.58, 1.2], [0.6, 1.25],
      [0.625, 1.5], [1, 1.5],
    ],
  },
  {
    name: "Cache",
    tone: "red",
    points: [
      [0, 0.62], [0.22, 0.62], [0.226, 0.85], [0.27, 0.85], [0.278, 0.27], [0.286, 0.25], [0.32, 0.35],
      [0.35, 0.45], [0.37, 0.4], [0.4, 0.48], [0.43, 0.46], [0.45, 0.52], [0.48, 0.58], [0.5, 0.52],
      [0.53, 0.58], [0.55, 0.55], [0.6, 0.62], [1, 0.62],
    ],
  },
  { name: "System", tone: "orange", points: [[0, 0.15], [1, 0.15]] },
]

const cpu: Series[] = [
  {
    name: "Data",
    tone: "blue",
    points: [
      [0, 0], [0.255, 0], [0.27, 0.42], [0.28, 0.46], [0.3, 0.45], [0.31, 0.47], [0.33, 0.46],
      [0.36, 0.46], [0.38, 0.45], [0.4, 0.47], [0.43, 0.45], [0.45, 0.46], [0.47, 0.44], [0.49, 0.46],
      [0.508, 0.45], [0.515, 0], [1, 0],
    ],
  },
  { name: "System", tone: "orange", points: [[0, 0.04], [1, 0.04]] },
]

// An area chart as in the Console: its axis label and ticks on both sides, the days below, no grid.
function AreaChart({
  axis,
  ticks,
  max,
  series,
  legend,
}: {
  axis: string
  ticks: string[]
  max: number
  series: Series[]
  legend?: boolean
}) {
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
    pts.map(([a, b], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(" ")
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible text-muted-foreground" aria-hidden>
          <g className="fill-current text-[11px]">
            <text transform={`translate(${16},${T + ph / 2}) rotate(-90)`} textAnchor="middle" className="fill-foreground text-[12px]">
              {axis}
            </text>
            <text transform={`translate(${W - 16},${T + ph / 2}) rotate(90)`} textAnchor="middle" className="fill-foreground text-[12px]">
              {axis}
            </text>
            {ticks.map((t, i) => {
              const ty = T + ph - (i / (ticks.length - 1)) * ph
              return (
                <g key={t}>
                  <text x={L - 12} y={ty + 4} textAnchor="end">{t}</text>
                  <text x={W - R + 12} y={ty + 4}>{t}</text>
                </g>
              )
            })}
            {days.map((d, i) => (
              <text key={d} x={x(i / days.length) + 4} y={H - 8} textAnchor="middle">
                {d}
              </text>
            ))}
          </g>
          <g className="stroke-current opacity-40">
            <line x1={L} x2={L} y1={T} y2={T + ph} />
            <line x1={W - R} x2={W - R} y1={T} y2={T + ph} />
            <line x1={L} x2={W - R} y1={T + ph} y2={T + ph} />
            {days.map((d, i) => (
              <line key={d} x1={x(i / days.length)} x2={x(i / days.length)} y1={T + ph} y2={T + ph + 5} />
            ))}
          </g>
          {series.map((s) => (
            <g key={s.name} className={toneClass[s.tone]}>
              <path d={`${line(s.points)} L${x(1)},${y(0)} L${x(0)},${y(0)} Z`} strokeWidth={0} />
              <path d={line(s.points)} fill="none" strokeWidth={2} strokeLinejoin="round" />
            </g>
          ))}
        </svg>
        {legend && (
          <ul className="flex items-center gap-4 text-sm">
            {[...series].reverse().map((s) => (
              <li key={s.name} className="flex items-center gap-1.5">
                <span aria-hidden className={cn("size-3 rounded-full", dotClass[s.tone])} />
                {s.name}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export function ConsoleMetrics({ className }: { className?: string }) {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: a cluster's Metrics tab, with its RAM and CPU over a week"
      width={1200}
      height={760}
      className={className}
    >
      <ConsoleShell active="Clusters">
        <AccountBar className="h-14 px-5" />
        <div className="flex flex-col gap-4 px-6 pt-6">
          <div className="flex items-center gap-3">
            <p className="text-2xl font-semibold">specific-gecko-rose</p>
            <StatusBadge>Healthy</StatusBadge>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline">
                Scale Cluster
                <ArrowUpDown aria-hidden />
              </Button>
              <Button>
                Cluster UI
                <SquareCode aria-hidden />
              </Button>
              <Button variant="ghost" size="icon">
                <Ellipsis aria-hidden />
              </Button>
            </div>
          </div>
          <ConsoleTabs tabs={tabs} active="Metrics" />
          <Card>
            <CardContent className="flex items-center justify-between">
              <p className="text-lg font-semibold">Resources</p>
              <span className="flex h-10 items-center gap-3 rounded-md border px-3 text-sm">
                03 Jul 2026, 10:43:33 - 10 Jul 2026, 10:43:33
                <Calendar aria-hidden className="size-4 text-muted-foreground" />
              </span>
            </CardContent>
          </Card>
          <AreaChart
            axis="RAM"
            ticks={["0.00 GiB", "0.50 GiB", "1.00 GiB", "1.50 GiB", "2.00 GiB"]}
            max={2}
            series={ram}
            legend
          />
          <AreaChart axis="CPU" ticks={["0", "0.13", "0.25", "0.38", "0.5"]} max={0.5} series={cpu} />
        </div>
      </ConsoleShell>
    </BrowserWindow>
  )
}
