import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { HeroChart as Chart, HeroGraph as HeroGraphData } from "../content/listings"

// A card's hero graph (proposal, PMM 2026-12-10: a teammate via the product marketing lead, then the product marketing lead after clickhouse.com/benchmarks): a
// small chart as the card's picture, a different kind per entry where the data allows (line, ranked bars, grouped
// bars, slope, paired metrics, interval, waffle, bit blocks, scatter), with the headline figure under it. SVG in the
// website's variables, one viewBox for every kind so the cards line up. Qdrant, or the change measured, is indigo;
// everything else neutral. Proposal (PMM 2026-12-15): indigo on the benchmarks page, where guidelines.ts says
// amaranth ("Charts: Qdrant in amaranth"), for the design lead to decide. Each chart's aria-label says its numbers.

const W = 300
const H = 168
const Q = "var(--qd-color-indigo-500)"
// Readability pass (Dec 14, a teammate: "the results are the dimmest"): labels and the
// other series sit closer to the foreground than the site's muted grey, and the type is a step larger.
const O = "color-mix(in oklab, var(--foreground) 45%, transparent)"
const T = "var(--foreground)"
const M = "color-mix(in oklab, var(--foreground) 74%, transparent)"
const L = "var(--web-line-strong)"
const G = "var(--web-line)"
const mono = { fontFamily: "var(--font-mono)" }
const fs = 13
// Rough text widths, for placing labels: proportional and mono.
const cw = fs * 0.55
const mw = fs * 0.62

export function HeroChart({ hero, className }: { hero: HeroGraphData; className?: string }) {
  return (
    <figure className={cn("m-0 flex flex-col gap-2 rounded-lg border border-(--web-tray-edge) bg-(--web-tray) p-3", className)}>
      <figcaption className="truncate font-mono text-xs uppercase tracking-wide text-foreground/75">{hero.caption}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${hero.caption}. ${describe(hero.chart)}`} className="block h-auto w-full overflow-visible">
        {draw(hero.chart)}
      </svg>
    </figure>
  )
}

// The figure and its line, under the chart on a card and in the summary.
export function HeroStat({ hero, size = "card", className }: { hero: HeroGraphData; size?: "card" | "dialog"; className?: string }) {
  if (!hero.stat) return null
  return (
    <p className={cn("flex flex-col gap-1", className)}>
      <span className={cn("font-display font-medium leading-none tracking-tight text-foreground", size === "card" ? "text-3xl" : "text-5xl")}>{hero.stat}</span>
      {hero.label && <span className={cn("leading-snug text-foreground/85", size === "card" ? "text-base" : "text-lg")}>{hero.label}</span>}
    </p>
  )
}

function draw(c: Chart): React.ReactNode {
  switch (c.kind) {
    case "hbars":
      return <HBars c={c} />
    case "vbars":
      return <VBars c={c} />
    case "lines":
      return <Lines c={c} />
    case "slope":
      return <Slope c={c} />
    case "pairs":
      return <Pairs c={c} />
    case "interval":
      return <Interval c={c} />
    case "waffle":
      return <Waffle c={c} />
    case "blocks":
      return <Blocks c={c} />
    case "scatter":
      return <Scatter c={c} />
    case "curves":
      return <Curves c={c} />
    case "panel":
      return <Panel c={c} />
  }
}

function describe(c: Chart): string {
  switch (c.kind) {
    case "hbars":
      return `${c.bars.map((b) => `${b.label} ${b.display}`).join(", ")}${c.better ? `; ${c.better} is better` : ""}${c.log ? "; log scale" : ""}.`
    case "vbars":
      return c.groups.map((g) => `${g.label}: ${g.values.map((v, i) => `${c.series[i]?.name} ${v.display}`).join(", ")}`).join("; ")
    case "lines":
      return c.series.map((s) => `${s.name}: ${s.values.join(", ")} ${c.unit}`).join("; ")
    case "slope":
      return c.items.map((i) => `${i.label}: ${i.beforeDisplay} ${c.before}, ${i.afterDisplay} ${c.after}`).join("; ")
    case "pairs":
      return c.rows.map((r) => `${r.metric}: ${c.series[0]} ${r.a.display}, ${c.series[1]} ${r.b.display}`).join("; ")
    case "interval":
      return `${c.valueLabel} against ${c.baseline}; ${c.note}`
    case "waffle":
      return `${c.highlight} of ${c.total} cells: ${c.highlightLabel}; all ${c.total}: ${c.restLabel}`
    case "blocks":
      return c.rows.map((r) => `${r.label} ${r.display}`).join(", ")
    case "scatter":
      return c.points.map((p) => `${p.label}: ${p.x}, ${p.y}`).join("; ")
    case "curves":
      return c.series.map((s) => `${s.name}: ${s.points.map((p) => `${p.y} at ${p.x}`).join(", ")}`).join("; ")
    case "panel":
      return `${c.value}, ${c.note}`
  }
}

function Legend({ items, y = 8 }: { items: { name: string; color: string }[]; y?: number }) {
  // Laid out from the right edge: each item starts where the widths of those after it end.
  const widths = items.map((it) => it.name.length * cw + 16)
  const placed = items.map((it, i) => ({ ...it, x: W - widths.slice(i).reduce((a, b) => a + b, 0) }))
  return (
    <g>
      {placed.map((it) => (
        <g key={it.name}>
          <circle cx={it.x + 4} cy={y} r={4} fill={it.color} />
          <text x={it.x + 11} y={y + 4} fontSize={fs - 0.5} fill={M}>
            {it.name}
          </text>
        </g>
      ))}
    </g>
  )
}

function Better({ better, note }: { better: "lower" | "higher"; note?: string }) {
  return (
    <text x={0} y={H - 2} fontSize={fs - 1} fill={M}>
      {better === "lower" ? "Lower is better" : "Higher is better"}
      {note && ` · ${note}`}
    </text>
  )
}

// Ranked horizontal bars with a value at each end.
function HBars({ c }: { c: Extract<Chart, { kind: "hbars" }> }) {
  const labelW = Math.min(110, Math.max(...c.bars.map((b) => b.label.length)) * cw + 4)
  const x0 = labelW + 6
  const x1 = W - Math.max(...c.bars.map((b) => b.display.length)) * mw - 8
  const max = Math.max(...c.bars.map((b) => b.value), c.marker?.value ?? 0)
  // On a log scale the bars start half the power of ten under the smallest value, so the shortest still shows.
  const floor = c.log ? 10 ** Math.floor(Math.log10(Math.min(...c.bars.map((b) => b.value)))) / 2 : 0
  const top = 6
  const rowH = Math.min(32, (H - (c.marker ? 34 : 22) - top) / c.bars.length)
  const barH = Math.min(16, rowH * 0.62)
  const f = (v: number) => (c.log ? Math.log10(v) : v)
  const lo = c.log ? f(floor) : 0
  const x = (v: number) => x0 + ((f(v) - lo) / (f(max) - lo)) * (x1 - x0)
  return (
    <g>
      {c.bars.map((b, i) => {
        const y = top + i * rowH
        return (
          <g key={b.label}>
            <text x={labelW} y={y + barH / 2 + 4} fontSize={fs} fill={b.qdrant ? T : M} textAnchor="end">
              {b.label}
            </text>
            <rect x={x0} y={y} width={Math.max(3, x(b.value) - x0)} height={barH} rx={2} fill={b.qdrant ? Q : O} />
            <text x={Math.max(x0 + 3, x(b.value)) + 5} y={y + barH / 2 + 4} fontSize={fs} fill={T} style={mono}>
              {b.display}
            </text>
          </g>
        )
      })}
      {c.marker && (
        <g>
          <line x1={x(c.marker.value)} x2={x(c.marker.value)} y1={top - 4} y2={top + c.bars.length * rowH - rowH + barH + 4} stroke={T} strokeDasharray="2 2" />
          <text x={x(c.marker.value)} y={top + c.bars.length * rowH + 10} fontSize={fs - 1} fill={M} textAnchor="middle">
            {c.marker.label}
          </text>
        </g>
      )}
      {c.better ? (
        <Better better={c.better} note={c.note} />
      ) : (
        c.note && (
          <text x={0} y={H - 2} fontSize={fs - 1} fill={M}>
            {c.note}
          </text>
        )
      )}
    </g>
  )
}

// Grouped vertical bars: one group per dataset, one bar per series, the value over each bar.
function VBars({ c }: { c: Extract<Chart, { kind: "vbars" }> }) {
  const top = 34
  const bottom = H - 36
  const max = Math.max(...c.groups.flatMap((g) => g.values.map((v) => v.value)))
  const gw = W / c.groups.length
  const bw = Math.min(30, (gw - 18) / c.series.length)
  const y = (v: number) => bottom - (v / max) * (bottom - top)
  return (
    <g>
      <Legend items={c.series.map((s) => ({ name: s.name, color: s.qdrant ? Q : O }))} />
      <line x1={0} x2={W} y1={bottom} y2={bottom} stroke={L} />
      {c.groups.map((g, gi) => {
        const gx = gi * gw + (gw - bw * c.series.length - 4 * (c.series.length - 1)) / 2
        return (
          <g key={g.label}>
            {g.values.map((v, si) => {
              const bx = gx + si * (bw + 4)
              const q = c.series[si]?.qdrant
              return (
                <g key={si}>
                  <rect x={bx} y={y(v.value)} width={bw} height={Math.max(2, bottom - y(v.value))} rx={2} fill={q ? Q : O} />
                  <text x={bx + bw / 2} y={y(v.value) - 4} fontSize={fs - 1} fill={q ? T : M} textAnchor="middle" style={mono}>
                    {v.display}
                  </text>
                </g>
              )
            })}
            <text x={gi * gw + gw / 2} y={bottom + 15} fontSize={fs} fill={M} textAnchor="middle">
              {g.label}
            </text>
          </g>
        )
      })}
      <Better better={c.better} note={c.note} />
    </g>
  )
}

// A line per series across ordered categories, log scale when asked, ticks on the left.
function Lines({ c }: { c: Extract<Chart, { kind: "lines" }> }) {
  const left = 36
  const right = W - 6
  const top = 30
  const bottom = H - 22
  const lo = Math.min(...c.ticks)
  const hi = Math.max(...c.ticks)
  const f = (v: number) => (c.log ? Math.log10(v) : v)
  const y = (v: number) => bottom - ((f(v) - f(lo)) / (f(hi) - f(lo))) * (bottom - top)
  const n = c.series[0]?.values.length ?? 1
  const x = (i: number) => left + (i / (n - 1)) * (right - left)
  return (
    <g>
      <Legend items={c.series.map((s) => ({ name: s.name, color: s.qdrant ? Q : O }))} />
      {c.ticks.map((t) => (
        <g key={t}>
          <line x1={left} x2={right} y1={y(t)} y2={y(t)} stroke={G} />
          <text x={left - 5} y={y(t) + 3} fontSize={fs - 1} fill={M} textAnchor="end" style={mono}>
            {t}
          </text>
        </g>
      ))}
      {[...c.series].sort((a) => (a.qdrant ? 1 : -1)).map((s) => (
        <g key={s.name}>
          <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={s.qdrant ? Q : O} strokeWidth={2} strokeLinejoin="round" />
          {s.values.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r={2.6} fill={s.qdrant ? Q : O} />
          ))}
        </g>
      ))}
      <text x={left} y={H - 4} fontSize={fs - 1} fill={M}>
        {c.xFirst}
      </text>
      <text x={right} y={H - 4} fontSize={fs - 1} fill={M} textAnchor="end">
        {c.xLast}
      </text>
      <text x={0} y={8} fontSize={fs - 1} fill={M} style={mono}>
        {c.unit}
      </text>
    </g>
  )
}

// One line per engine across measured points, on a log x scale when asked; a hollow point is one the engine could not
// hold. Draws the featured benchmark's QPS vs p99 chart at card size (2026-12-15, product marketing lead: the tile matches the featured
// section). Each axis is named beside it: y at the top-left, x at the bottom.
function Curves({ c }: { c: Extract<Chart, { kind: "curves" }> }) {
  const left = 36
  const right = W - 8
  const top = 30
  const bottom = H - 30
  const fx = (v: number) => (c.logX ? Math.log10(v) : v)
  const xlo = fx(Math.min(...c.xTicks))
  const xhi = fx(Math.max(...c.xTicks))
  const ylo = Math.min(...c.yTicks)
  const yhi = Math.max(...c.yTicks)
  const x = (v: number) => left + ((fx(v) - xlo) / (xhi - xlo)) * (right - left)
  const y = (v: number) => bottom - ((v - ylo) / (yhi - ylo)) * (bottom - top)
  const n = (v: number) => v.toLocaleString("en-US")
  return (
    <g>
      <Legend items={c.series.map((s) => ({ name: s.name, color: s.qdrant ? Q : O }))} />
      {c.yTicks.map((t) => (
        <g key={`y${t}`}>
          <line x1={left} x2={right} y1={y(t)} y2={y(t)} stroke={t === ylo ? L : G} />
          <text x={left - 5} y={y(t) + 3} fontSize={fs - 1} fill={M} textAnchor="end" style={mono}>
            {n(t)}
          </text>
        </g>
      ))}
      {c.xTicks.map((t) => (
        <text key={`x${t}`} x={x(t)} y={bottom + 13} fontSize={fs - 1} fill={M} textAnchor="middle" style={mono}>
          {n(t)}
        </text>
      ))}
      {[...c.series].sort((a) => (a.qdrant ? 1 : -1)).map((s) => {
        const col = s.qdrant ? Q : O
        return (
          <g key={s.name}>
            <polyline points={s.points.map((p) => `${x(p.x)},${y(p.y)}`).join(" ")} fill="none" stroke={col} strokeWidth={2} strokeLinejoin="round" />
            {s.points.map((p, i) => (
              <circle key={i} cx={x(p.x)} cy={y(p.y)} r={2.8} fill={p.hollow ? "var(--background)" : col} stroke={col} strokeWidth={1.5} />
            ))}
          </g>
        )
      })}
      <text x={0} y={8} fontSize={fs - 1} fill={M} style={mono}>
        {c.yLabel}
      </text>
      <text x={(left + right) / 2} y={H - 2} fontSize={fs - 1} fill={M} textAnchor="middle" style={mono}>
        {c.xLabel}
      </text>
    </g>
  )
}

// Before and after, joined by a line, on a log scale when asked.
function Slope({ c }: { c: Extract<Chart, { kind: "slope" }> }) {
  const xa = 92
  const xb = 196
  const top = 26
  const bottom = H - 2 - c.items.length * (fs + 2) - 6
  const all = c.items.flatMap((i) => [i.before, i.after])
  const lo = Math.min(...all)
  const hi = Math.max(...all)
  const f = (v: number) => (c.log ? Math.log10(v) : v)
  const y = (v: number) => bottom - ((f(v) - f(lo)) / (f(hi) - f(lo) || 1)) * (bottom - top)
  // Labels on one side keep a line apart.
  const spread = (ys: number[]) => {
    const order = ys.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0])
    const out = [...ys]
    order.forEach(([v, i], k) => {
      const prev = k > 0 ? out[order[k - 1]![1]]! : -Infinity
      out[i] = Math.max(v, prev + fs + 1)
    })
    return out
  }
  const la = spread(c.items.map((i) => y(i.before)))
  const lb = spread(c.items.map((i) => y(i.after)))
  return (
    <g>
      <text x={xa} y={10} fontSize={fs} fill={M} textAnchor="middle">
        {c.before}
      </text>
      <text x={xb} y={10} fontSize={fs} fill={T} textAnchor="middle">
        {c.after}
      </text>
      <line x1={xa} x2={xa} y1={top - 8} y2={bottom + 6} stroke={G} />
      <line x1={xb} x2={xb} y1={top - 8} y2={bottom + 6} stroke={G} />
      {c.items.map((it, i) => {
        const ya = y(it.before)
        const yb = y(it.after)
        return (
          <g key={it.label}>
            <line x1={xa} x2={xb} y1={ya} y2={yb} stroke={i === 0 ? Q : O} strokeWidth={2} />
            <circle cx={xa} cy={ya} r={3.5} fill={O} />
            <circle cx={xb} cy={yb} r={3.5} fill={i === 0 ? Q : O} />
            <text x={xa - 8} y={la[i]! + 4} fontSize={fs} fill={M} textAnchor="end" style={mono}>
              {it.beforeDisplay}
            </text>
            <text x={xb + 8} y={lb[i]! + 4} fontSize={fs} fill={T} style={mono}>
              {it.afterDisplay}
            </text>
          </g>
        )
      })}
      {c.items.map((it, i) => (
        <g key={`k${it.label}`} transform={`translate(0 ${H - 2 - (c.items.length - 1 - i) * (fs + 2)})`}>
          <line x1={0} x2={12} y1={-3} y2={-3} stroke={i === 0 ? Q : O} strokeWidth={2} />
          <text x={17} y={0} fontSize={fs - 1} fill={M}>
            {it.label}
          </text>
        </g>
      ))}
    </g>
  )
}

// Two products, metric by metric, each pair scaled to its own row.
function Pairs({ c }: { c: Extract<Chart, { kind: "pairs" }> }) {
  const x0 = 0
  const x1 = W - 60
  const top = 24
  const rowH = (H - top - 4) / c.rows.length
  return (
    <g>
      <Legend items={[{ name: c.series[0], color: Q }, { name: c.series[1], color: O }]} />
      {c.rows.map((r, i) => {
        const y = top + i * rowH
        const max = Math.max(r.a.value, r.b.value)
        const w = (v: number) => Math.max(3, (v / max) * (x1 - x0))
        return (
          <g key={r.metric}>
            <text x={0} y={y + 10} fontSize={fs} fill={T}>
              {r.metric}
              <tspan fill={M} fontSize={fs - 1}>{`, ${r.better} is better`}</tspan>
            </text>
            <rect x={x0} y={y + 17} width={w(r.a.value)} height={11} rx={2} fill={Q} />
            <text x={w(r.a.value) + 5} y={y + 27} fontSize={fs - 0.5} fill={T} style={mono}>
              {r.a.display}
            </text>
            <rect x={x0} y={y + 32} width={w(r.b.value)} height={11} rx={2} fill={O} />
            <text x={w(r.b.value) + 5} y={y + 42} fontSize={fs - 0.5} fill={M} style={mono}>
              {r.b.display}
            </text>
          </g>
        )
      })}
    </g>
  )
}

// One estimate and its interval against a baseline at zero.
function Interval({ c }: { c: Extract<Chart, { kind: "interval" }> }) {
  const left = 10
  const right = W - 10
  const x = (v: number) => left + ((v - c.min) / (c.max - c.min)) * (right - left)
  const yAxis = 100
  return (
    <g>
      {c.ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={30} y2={yAxis} stroke={G} />
          <text x={x(t)} y={yAxis + 16} fontSize={fs - 1} fill={M} textAnchor="middle" style={mono}>
            {t > 0 ? `+${t}` : t}
          </text>
        </g>
      ))}
      <line x1={left} x2={right} y1={yAxis} y2={yAxis} stroke={L} />
      <line x1={x(0)} x2={x(0)} y1={26} y2={yAxis} stroke={T} strokeDasharray="2 2" />
      <text x={x(0) + 5} y={34} fontSize={fs} fill={M}>
        {c.baseline}
      </text>
      <rect x={x(0)} y={58} width={x(c.value) - x(0)} height={14} rx={2} fill={Q} opacity={0.22} />
      <line x1={x(c.low)} x2={x(c.high)} y1={65} y2={65} stroke={Q} strokeWidth={2} />
      <line x1={x(c.low)} x2={x(c.low)} y1={59} y2={71} stroke={Q} strokeWidth={2} />
      <line x1={x(c.high)} x2={x(c.high)} y1={59} y2={71} stroke={Q} strokeWidth={2} />
      <circle cx={x(c.value)} cy={65} r={5} fill={Q} />
      <text x={x(c.value)} y={50} fontSize={fs + 1} fill={T} textAnchor="middle" style={mono}>
        {c.valueLabel}
      </text>
      <text x={0} y={H - 18} fontSize={fs - 1} fill={M}>
        {c.note}
      </text>
      <text x={0} y={H - 2} fontSize={fs - 1} fill={M}>
        Higher is better
      </text>
    </g>
  )
}

// A grid of equal cells: the highlighted ones against the whole.
function Waffle({ c }: { c: Extract<Chart, { kind: "waffle" }> }) {
  const rows = Math.ceil(c.total / c.columns)
  const gap = 3
  const size = Math.min((W - gap * (c.columns - 1)) / c.columns, (H - 40 - gap * (rows - 1)) / rows)
  const ox = 0
  return (
    <g>
      {Array.from({ length: c.total }, (_, i) => {
        const col = i % c.columns
        const row = Math.floor(i / c.columns)
        const on = i < c.highlight
        return <rect key={i} x={ox + col * (size + gap)} y={row * (size + gap)} width={size} height={size} rx={2} fill={on ? Q : "none"} stroke={on ? Q : L} />
      })}
      <g transform={`translate(0 ${rows * (size + gap) + 10})`}>
        <rect x={0} y={0} width={9} height={9} rx={2} fill={Q} />
        <text x={14} y={9} fontSize={fs} fill={T}>
          {c.highlightLabel}
        </text>
        <rect x={0} y={16} width={9} height={9} rx={2} fill="none" stroke={L} />
        <text x={14} y={25} fontSize={fs} fill={M}>
          {c.restLabel}
        </text>
      </g>
    </g>
  )
}

// Units drawn as squares, one row per option: bits per dimension, say.
function Blocks({ c }: { c: Extract<Chart, { kind: "blocks" }> }) {
  const labelW = 58
  const max = Math.max(...c.rows.map((r) => r.units))
  const gap = 1.5
  const area = W - labelW - 8
  const size = (area - gap * (max - 1)) / max
  const rowH = Math.min(32, (H - 8) / c.rows.length)
  return (
    <g>
      {c.rows.map((r, i) => {
        const y = 4 + i * rowH
        return (
          <g key={r.label}>
            <text x={0} y={y + size / 2 + 4} fontSize={fs} fill={r.qdrant ? T : M}>
              {r.label}
            </text>
            {Array.from({ length: r.units }, (_, u) => (
              <rect key={u} x={labelW + u * (size + gap)} y={y} width={size} height={size} rx={1} fill={r.qdrant ? Q : O} />
            ))}
            <text x={labelW} y={y + size + 12} fontSize={fs - 1.5} fill={r.qdrant ? T : M} style={mono}>
              {r.display}
            </text>
          </g>
        )
      })}
    </g>
  )
}

// Points on two axes, each labeled.
function Scatter({ c }: { c: Extract<Chart, { kind: "scatter" }> }) {
  const left = 36
  const right = W - 14
  const top = 28
  const bottom = H - 32
  const fx = (v: number) => (c.logX ? Math.log2(v) : v)
  const xs = c.xTicks
  const ys = c.yTicks
  const x = (v: number) => left + ((fx(v) - fx(Math.min(...xs))) / (fx(Math.max(...xs)) - fx(Math.min(...xs)))) * (right - left)
  const y = (v: number) => bottom - ((v - Math.min(...ys)) / (Math.max(...ys) - Math.min(...ys))) * (bottom - top)
  return (
    <g>
      {ys.map((t) => (
        <g key={`y${t}`}>
          <line x1={left} x2={right} y1={y(t)} y2={y(t)} stroke={G} />
          <text x={left - 5} y={y(t) + 3} fontSize={fs - 1} fill={M} textAnchor="end" style={mono}>
            {t}
          </text>
        </g>
      ))}
      {xs.map((t) => (
        <text key={`x${t}`} x={x(t)} y={bottom + 14} fontSize={fs - 1} fill={M} textAnchor="middle" style={mono}>
          {`${t}x`}
        </text>
      ))}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={L} />
      {c.points.map((p) => (
        <g key={p.label}>
          <circle cx={x(p.x)} cy={y(p.y)} r={4} fill={p.qdrant ? Q : O} />
          <text
            x={x(p.x) + (p.pos === "left" ? -7 : p.pos === "right" ? 7 : 0)}
            y={y(p.y) + (p.pos === "above" ? -8 : p.pos === "below" ? 16 : 4)}
            fontSize={fs - 1}
            fill={p.qdrant ? T : M}
            textAnchor={p.pos === "left" ? "end" : p.pos === "right" ? "start" : "middle"}
          >
            {p.label}
          </text>
        </g>
      ))}
      <text x={left} y={H - 2} fontSize={fs - 1} fill={M}>
        {c.xLabel}
      </text>
      <text x={0} y={8} fontSize={fs - 1} fill={M}>
        {c.yLabel}
      </text>
    </g>
  )
}

// No result of our own to plot: one fact, set in type.
function Panel({ c }: { c: Extract<Chart, { kind: "panel" }> }) {
  return (
    <g>
      <text x={W / 2} y={H / 2 + 4} fontSize={40} fill={T} textAnchor="middle" className="font-display" style={{ letterSpacing: "-0.02em" }}>
        {c.value}
      </text>
      <text x={W / 2} y={H / 2 + 32} fontSize={fs} fill={M} textAnchor="middle">
        {c.note}
      </text>
    </g>
  )
}
