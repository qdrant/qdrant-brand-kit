import type * as React from "react"

import { type BarPanel, filterRows, trafficRows } from "../content/benchmarks-hub"

// The benchmarks hub concept's charts (local worktree only, 2026-12-07): plain SVG in the website's variables, sized
// like a diagram (552px, narrower on phones) so a feature row's plate hugs them. No grid of dots behind a chart (the
// design system's research: grids behind charts tip over). In a comparison Qdrant is amaranth and the other engine
// neutral (guidelines.ts, "Charts: Qdrant in amaranth"). Every chart has a legend or direct labels.

const W = 552
const mono = { fontFamily: "var(--font-mono)" }
const axis = "var(--web-line-strong)"
const grid = "var(--web-line)"
const muted = "var(--muted-foreground)"
const text = "var(--foreground)"
const qdrant = "var(--qd-color-amaranth-500)"
const other = "var(--muted-foreground)"
const nf = (n: number) => n.toLocaleString("en-US")

// Every chart carries its numbers as a table in the HTML too (proposal, PMM 2026-12-08): hidden on screen, read by
// screen readers and by agents that don't run the chart, the fallback Neil asked for. In production the charts are
// DevRel's island charts, with their static image fallback.
type ChartTable = { head: string[]; rows: (string | number)[][] }

function ChartBox({ height, label, children, legend, table }: { height: number; label: string; children: React.ReactNode; legend?: React.ReactNode; table?: ChartTable }) {
  return (
    <figure className="m-0 flex max-w-full flex-col gap-3 p-6" style={{ width: W }}>
      <svg viewBox={`0 0 ${W - 48} ${height}`} role="img" aria-label={label} className="block h-auto w-full">
        {children}
      </svg>
      {legend && <figcaption className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">{legend}</figcaption>}
      {table && (
        <table className="sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              {table.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  )
}

function Key({ color, label, hollow }: { color: string; label: string; hollow?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="inline-block size-3 rounded-full" style={hollow ? { border: `2px solid ${color}` } : { background: color }} />
      {label}
    </span>
  )
}

// p99 per filter for both engines, a dot each on a log axis, the ratio printed after OpenSearch's dot.
export function FilterChart() {
  const w = W - 48
  const rowH = 26
  const y0 = 26
  const labelW = 150
  const left = labelW + 8
  const right = w - 40
  const lo = Math.log10(3)
  const hi = Math.log10(300)
  const x = (ms: number) => left + ((Math.log10(ms) - lo) / (hi - lo)) * (right - left)
  const h = y0 + filterRows.length * rowH + 30
  return (
    <ChartBox
      height={h}
      label="Dot plot of p99 latency, in milliseconds on a log scale, for 12 filters. Qdrant stays between 4.8 and 17.2 ms; OpenSearch ranges from 25 to 225 ms."
      legend={[<Key key="q" color={qdrant} label="Qdrant" />, <Key key="o" color={other} label="OpenSearch" />, <span key="n">p99 latency at 95% recall@10, lower is better</span>]}
      table={{ head: ["Filter", "Catalog kept", "Qdrant p99, ms", "OpenSearch p99, ms"], rows: filterRows.map((r) => [r.filter, r.kept, r.qdrant, r.opensearch]) }}
    >
      {[5, 10, 20, 50, 100, 200].map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={y0 - 8} y2={h - 26} stroke={grid} />
          <text x={x(t)} y={y0 - 12} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
            {t === 200 ? "200 ms" : t}
          </text>
        </g>
      ))}
      {filterRows.map((r, i) => {
        const yy = y0 + i * rowH + rowH / 2
        return (
          <g key={r.filter}>
            <text x={labelW} y={yy + 4} fill={text} fontSize={11} textAnchor="end">
              {r.filter}
              <tspan fill={muted} fontSize={9}>{` ${r.kept}`}</tspan>
            </text>
            <line x1={x(r.qdrant)} x2={x(r.opensearch)} y1={yy} y2={yy} stroke={axis} strokeWidth={3} strokeLinecap="round" />
            <circle cx={x(r.opensearch)} cy={yy} r={5} fill={other}>
              <title>{`OpenSearch, ${r.filter}: ${r.opensearch} ms`}</title>
            </circle>
            <circle cx={x(r.qdrant)} cy={yy} r={5} fill={qdrant}>
              <title>{`Qdrant, ${r.filter}: ${r.qdrant} ms`}</title>
            </circle>
            <text x={x(r.opensearch) + 9} y={yy + 4} fill={muted} fontSize={10} style={mono}>
              {`${Math.round(r.opensearch / r.qdrant)}x`}
            </text>
          </g>
        )
      })}
      <text x={(left + right) / 2} y={h - 6} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
        P99 LATENCY, MS, LOG SCALE
      </text>
    </ChartBox>
  )
}

// p99 against the request rate sent, both engines; a hollow point where the engine could not keep up.
export function TrafficChart() {
  const w = W - 48
  const h = 290
  const left = 48
  const right = w - 70
  const y0 = 10
  const bottom = h - 44
  const x = (v: number) => left + (v / 1250) * (right - left)
  const y = (ms: number) => y0 + (1 - (Math.log10(ms) - 1) / 2) * (bottom - y0)
  const engines = ["Qdrant", "OpenSearch"]
  const color = (e: string) => (e === "Qdrant" ? qdrant : other)
  return (
    <ChartBox
      height={h}
      label="Line chart of p99 latency against target QPS. Qdrant stays under 20 ms to 600 QPS and under 100 ms at 1,000 QPS; OpenSearch sits at 110 to 130 ms and saturates near 770 QPS."
      legend={[<Key key="q" color={qdrant} label="Qdrant" />, <Key key="o" color={other} label="OpenSearch" />, <Key key="h" color={muted} label="Saturated (served below target QPS)" hollow />]}
      table={{ head: ["Engine", "Target QPS", "QPS served", "p99 latency, ms"], rows: trafficRows.map((r) => [r.engine, r.sent, r.served, r.p99]) }}
    >
      {[10, 20, 50, 100, 200, 500, 1000].map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={v === 10 ? axis : grid} />
          <text x={left - 8} y={y(v) + 4} fill={muted} fontSize={10} textAnchor="end" style={mono}>
            {nf(v)}
          </text>
        </g>
      ))}
      {[0, 400, 800, 1200].map((v) => (
        <text key={v} x={x(v)} y={bottom + 18} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
          {nf(v)}
        </text>
      ))}
      <text x={(left + right) / 2} y={h - 6} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
        TARGET QPS · Y: P99 LATENCY, MS, LOG SCALE
      </text>
      {engines.map((e) => {
        const pts = trafficRows.filter((r) => r.engine === e)
        const last = pts.at(-1)
        return (
          <g key={e}>
            <polyline points={pts.map((p) => `${x(p.sent)},${y(p.p99)}`).join(" ")} fill="none" stroke={color(e)} strokeWidth={2.25} />
            {pts.map((p) => {
              const sat = p.served < p.sent * 0.98
              return (
                <circle key={p.sent} cx={x(p.sent)} cy={y(p.p99)} r={4.5} fill={sat ? "var(--background)" : color(e)} stroke={color(e)} strokeWidth={2}>
                  <title>{`${e}: ${nf(p.sent)} target QPS, ${nf(p.served)} QPS served, p99 latency ${p.p99} ms`}</title>
                </circle>
              )
            })}
            {last && (
              <text x={x(last.sent) + 10} y={y(last.p99) + 4} fill={text} fontSize={11}>
                {e}
              </text>
            )}
          </g>
        )
      })}
    </ChartBox>
  )
}

// Paired bars in panels, each panel its own measure on its own scale, named in its title; a target an engine can't
// reach is labeled where its bar would be (the featured benchmark's cost and freshness results).
export function BarPanels({ panels, label }: { panels: BarPanel[]; label: string }) {
  const w = W - 48
  const labelW = 92
  const left = labelW + 8
  const right = w - 150
  const barH = 18
  const panelH = 26 + 2 * (barH + 10) + 14
  const h = panels.length * panelH
  return (
    <ChartBox
      height={h}
      label={label}
      legend={[<Key key="q" color={qdrant} label="Qdrant" />, <Key key="o" color={other} label="OpenSearch" />, <span key="n">Lower is better</span>]}
      table={{ head: ["Measure", "Qdrant", "OpenSearch"], rows: panels.map((p) => [p.title, p.bars[0]?.label ?? "", p.bars[1]?.label ?? ""]) }}
    >
      {panels.map((p, i) => {
        const y0 = i * panelH
        const x = (v: number) => left + (v / p.max) * (right - left)
        return (
          <g key={p.title}>
            <text x={0} y={y0 + 14} fill={text} fontSize={12}>
              {p.title}
            </text>
            {p.bars.map((b, j) => {
              const yy = y0 + 26 + j * (barH + 10)
              return (
                <g key={b.engine}>
                  <text x={labelW} y={yy + 13} fill={muted} fontSize={11} textAnchor="end">
                    {b.engine}
                  </text>
                  {b.value !== null ? (
                    <>
                      <rect x={left} y={yy} width={Math.max(2, x(b.value) - left)} height={barH} rx={2} fill={b.engine === "Qdrant" ? qdrant : other}>
                        <title>{`${b.engine}: ${b.label}`}</title>
                      </rect>
                      <text x={x(b.value) + 6} y={yy + 13} fill={text} fontSize={11} style={mono}>
                        {b.label}
                      </text>
                    </>
                  ) : (
                    <>
                      <rect x={left} y={yy} width={right - left} height={barH} rx={2} fill="none" stroke={axis} strokeDasharray="4 4" />
                      <text x={left + 8} y={yy + 13} fill={muted} fontSize={11} style={mono}>
                        {b.label}
                      </text>
                    </>
                  )}
                </g>
              )
            })}
          </g>
        )
      })}
    </ChartBox>
  )
}
