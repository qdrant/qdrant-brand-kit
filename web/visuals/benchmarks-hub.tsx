import type * as React from "react"

import { type BarPanel, filterRows, trafficRows } from "../content/benchmarks-hub"
import { type EngineValues, type FrontierSeries, singleNodeFrontier } from "../content/single-node-benchmark"

// The benchmarks hub concept's charts (local worktree only, 2026-12-07): plain SVG in the website's variables, sized
// like a diagram (552px, narrower on phones) so a feature row's plate hugs them. No grid of dots behind a chart (the
// design system's research: grids behind charts tip over). In a comparison Qdrant is indigo and the other engine
// neutral (proposal, PMM 2026-12-15: indigo where guidelines.ts says amaranth, for the design lead to decide). Every chart has a legend or direct labels.

const W = 552
const mono = { fontFamily: "var(--font-mono)" }
const axis = "var(--web-line-strong)"
const grid = "var(--web-line)"
const muted = "var(--muted-foreground)"
const text = "var(--foreground)"
const qdrant = "var(--qd-color-indigo-500)"
const other = "var(--muted-foreground)"
const nf = (n: number) => n.toLocaleString("en-US")

// Every chart carries its numbers as a table in the HTML too (proposal, PMM 2026-12-08): hidden on screen, read by
// screen readers and by agents that don't run the chart, the fallback the Head of Growth asked for. In production the charts are
// DevRel's island charts, with their static image fallback.
type ChartTable = { head: string[]; rows: (string | number)[][] }

// Phones get their own drawing (responsiveness check, 2026-12-15: phone layout; labels 8–10px allowed on phones): a
// chart that reflows draws a second SVG, PW wide and stacked in one column, shown under 640px only, while the desktop
// SVG, unchanged, shows from 640px up. PW is about the SVG's width on a 390px phone, so its labels, 10 or more, draw
// near their own size there: about 9.4px on the Benchmarks page and 8.3px in a report's narrower column.
const PW = 300
type PhoneChart = { height: number; children: React.ReactNode }

function ChartBox({ height, label, children, legend, table, phone }: { height: number; label: string; children: React.ReactNode; legend?: React.ReactNode; table?: ChartTable; phone?: PhoneChart }) {
  return (
    <figure className="m-0 flex max-w-full flex-col gap-3 p-6" style={{ width: W }}>
      <svg viewBox={`0 0 ${W - 48} ${height}`} role="img" aria-label={label} className={phone ? "block h-auto w-full max-sm:hidden" : "block h-auto w-full"}>
        {children}
      </svg>
      {phone && (
        <svg viewBox={`0 0 ${PW} ${phone.height}`} role="img" aria-label={label} className="block h-auto w-full sm:hidden">
          {phone.children}
        </svg>
      )}
      {legend && <figcaption className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">{legend}</figcaption>}
      {/* sr-only goes on a wrapper, not the table: Firefox draws a table's caption outside the table's own box, so
          clipping the table alone leaves the caption showing over the chart. */}
      {table && (
        <div className="sr-only">
          <table>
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
        </div>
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
// QPS served against p99 latency (flipped 2026-12-15 after a benchmark engineer's review: QPS up the side so Qdrant's curve sits on
// top, the way a throughput chart reads at a glance). Each point is one target QPS step; hollow means saturated.
export function TrafficChart() {
  const w = W - 48
  const h = 290
  const left = 66
  const right = w - 78
  const y0 = 14
  const bottom = h - 44
  const x = (ms: number) => left + ((Math.log10(ms) - 1) / 2) * (right - left)
  const y = (qps: number) => bottom - (qps / 1200) * (bottom - y0)
  const engines = ["Qdrant", "OpenSearch"]
  const color = (e: string) => (e === "Qdrant" ? qdrant : other)
  return (
    <ChartBox
      height={h}
      label="Line chart of QPS served against p99 latency. Qdrant serves 600 QPS at 14 ms p99 and 1,000 QPS at 97 ms; OpenSearch serves 600 QPS at 130 ms and saturates near 770 QPS, where its p99 passes 600 ms."
      legend={[<Key key="q" color={qdrant} label="Qdrant" />, <Key key="o" color={other} label="OpenSearch" />, <Key key="h" color={muted} label="Saturated (served below target QPS)" hollow />, <span key="n">Up and left is better</span>]}
      table={{ head: ["Engine", "Target QPS", "QPS served", "p99 latency, ms"], rows: trafficRows.map((r) => [r.engine, r.sent, r.served, r.p99]) }}
    >
      {[0, 300, 600, 900, 1200].map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={v === 0 ? axis : grid} />
          <text x={left - 8} y={y(v) + 4} fill={muted} fontSize={10} textAnchor="end" style={mono}>
            {nf(v)}
          </text>
        </g>
      ))}
      {[10, 20, 50, 100, 200, 500, 1000].map((v) => (
        <text key={v} x={x(v)} y={bottom + 18} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
          {nf(v)}
        </text>
      ))}
      {/* Each axis named beside it (2026-12-15, the product marketing lead). */}
      <text x={(left + right) / 2} y={h - 6} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
        P99 LATENCY, MS, LOG SCALE
      </text>
      <text transform={`translate(10 ${(y0 + bottom) / 2}) rotate(-90)`} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
        QPS SERVED
      </text>
      {engines.map((e) => {
        const pts = trafficRows.filter((r) => r.engine === e)
        const last = pts.at(-1)
        return (
          <g key={e}>
            <polyline points={pts.map((p) => `${x(p.p99)},${y(p.served)}`).join(" ")} fill="none" stroke={color(e)} strokeWidth={2.25} />
            {pts.map((p) => {
              const sat = p.served < p.sent * 0.98
              return (
                <circle key={p.sent} cx={x(p.p99)} cy={y(p.served)} r={4.5} fill={sat ? "var(--background)" : color(e)} stroke={color(e)} strokeWidth={2}>
                  <title>{`${e}: ${nf(p.sent)} target QPS, ${nf(p.served)} QPS served, p99 latency ${p.p99} ms`}</title>
                </circle>
              )
            })}
            {last && (
              <text x={x(last.p99) + 10} y={y(last.served) + 4} fill={text} fontSize={11}>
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

// The ANN report's Figure 1 (proposal, PMM 2026-12-15): requests per second against precision, one panel per dataset,
// each engine's best configurations joined by a line. Qdrant in the accent, drawn last so it sits on top; the other
// engines neutral, told apart by dash pattern and named in the legend.
const dashes: Record<string, string | undefined> = { Weaviate: undefined, Elasticsearch: "6 3", Redis: "2 3", Milvus: "8 3 2 3" }

function LineKey({ color, label, dash, thick }: { color: string; label: string; dash?: string; thick?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-hidden width={24} height={8} className="shrink-0">
        <line x1={0} x2={24} y1={4} y2={4} stroke={color} strokeWidth={thick ? 2.5 : 1.5} strokeDasharray={dash} />
      </svg>
      {label}
    </span>
  )
}

// The defaults are the desktop panel's; the phone panel passes larger type, a wider left margin and its own PRECISION
// line under each panel, since its four panels stack (responsiveness check, 2026-12-15: phone layout; labels 8–10px allowed on phones).
function FrontierPanel({ title, series, ox, oy, pw, ph, fs = 9, titleFs = 11, padL = 52, xLabel = false }: { title: string; series: FrontierSeries[]; ox: number; oy: number; pw: number; ph: number; fs?: number; titleFs?: number; padL?: number; xLabel?: boolean }) {
  const all = series.flatMap((s) => s.points)
  const xMin = Math.floor(Math.min(...all.map((p) => p[0])) * 50) / 50
  const yMax = Math.ceil(Math.max(...all.map((p) => p[1])) / 500) * 500
  const left = ox + padL
  const right = ox + pw - 6
  const top = oy + 22
  const bottom = oy + ph - 22 - (xLabel ? 16 : 0)
  const x = (v: number) => left + ((v - xMin) / (1 - xMin)) * (right - left)
  const y = (v: number) => bottom - (v / yMax) * (bottom - top)
  const yTicks = Array.from({ length: yMax / 500 + 1 }, (_, i) => i * 500).filter((v, _, a) => a.length <= 6 || v % 1000 === 0)
  const xTicks = [xMin, (xMin + 1) / 2, 1]
  const ordered = [...series].sort((a) => (a.qdrant ? 1 : -1))
  return (
    <g>
      <text x={ox} y={oy + 10} fill={text} fontSize={titleFs} style={mono}>
        {title}
      </text>
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={v === 0 ? axis : grid} />
          <text x={left - 6} y={y(v) + fs / 3} fill={muted} fontSize={fs} textAnchor="end" style={mono}>
            {nf(v)}
          </text>
        </g>
      ))}
      <text transform={`translate(${ox + 8} ${(top + bottom) / 2}) rotate(-90)`} fill={muted} fontSize={fs} textAnchor="middle" style={mono}>
        REQUESTS/S
      </text>
      {xTicks.map((v) => (
        <text key={v} x={x(v)} y={bottom + fs + 5} fill={muted} fontSize={fs} textAnchor={v === 1 ? "end" : v === xMin ? "start" : "middle"} style={mono}>
          {v.toFixed(2)}
        </text>
      ))}
      {xLabel && (
        <text x={(left + right) / 2} y={bottom + 2 * fs + 12} fill={muted} fontSize={fs} textAnchor="middle" style={mono}>
          PRECISION
        </text>
      )}
      {ordered.map((s) => {
        const color = s.qdrant ? qdrant : other
        return (
          <g key={s.engine}>
            <polyline points={s.points.map((p) => `${x(p[0])},${y(p[1])}`).join(" ")} fill="none" stroke={color} strokeWidth={s.qdrant ? 2.5 : 1.5} strokeDasharray={s.qdrant ? undefined : dashes[s.engine]} strokeLinejoin="round" />
            {s.qdrant &&
              s.points.map((p, i) => (
                <circle key={i} cx={x(p[0])} cy={y(p[1])} r={2.4} fill={color}>
                  <title>{`${s.engine}: ${nf(p[1])} requests/s at precision ${p[0]}`}</title>
                </circle>
              ))}
          </g>
        )
      })}
    </g>
  )
}

export function FrontierChart() {
  const w = W - 48
  const gap = 24
  const pw = (w - gap) / 2
  const ph = 190
  const h = ph * 2 + 30
  const names = Object.keys(singleNodeFrontier)
  const at95 = (s: FrontierSeries) => Math.max(0, ...s.points.filter((p) => p[0] >= 0.95).map((p) => p[1]))
  // Phones: the four panels in one column, each the full width, with its own PRECISION line (responsiveness check,
  // 2026-12-15: phone layout; labels 8–10px allowed on phones).
  const phH = 196
  const phGap = 18
  const phone = {
    height: names.length * (phH + phGap) - phGap,
    children: names.map((n, i) => <FrontierPanel key={n} title={n} series={singleNodeFrontier[n] ?? []} ox={0} oy={i * (phH + phGap)} pw={PW} ph={phH} fs={10} titleFs={12} padL={56} xLabel />),
  }
  return (
    <ChartBox
      height={h}
      phone={phone}
      label="Four line charts, one per dataset, of requests per second against precision with 100 parallel clients. At precision 0.95 Qdrant serves the most requests per second on every dataset: 1,261 on dbpedia-openai-1M, 1,502 on deep-image-96, 710 on gist-960, and 873 on glove-100."
      legend={[
        <LineKey key="q" color={qdrant} label="Qdrant" thick />,
        ...Object.keys(dashes).map((e) => <LineKey key={e} color={other} label={e} dash={dashes[e]} />),
        <span key="n">Up and right is better</span>,
      ]}
      table={{ head: ["Dataset", "Engine", "Best requests/s at precision 0.95 or higher"], rows: names.flatMap((n) => (singleNodeFrontier[n] ?? []).map((s) => [n, s.engine, nf(at95(s))])) }}
    >
      {names.map((n, i) => (
        <FrontierPanel key={n} title={n} series={singleNodeFrontier[n] ?? []} ox={(i % 2) * (pw + gap)} oy={Math.floor(i / 2) * (ph + 10)} pw={pw} ph={ph} />
      ))}
      <text x={w / 2} y={h - 4} fill={muted} fontSize={10} textAnchor="middle" style={mono}>
        PRECISION
      </text>
    </ChartBox>
  )
}

// The ANN featured section's latency and indexing charts (proposal, PMM 2026-12-15): one small panel per dataset, a bar
// per engine in the report's order, each panel on its own scale with the value beside each bar. Qdrant in the accent.
// `flag` marks an engine whose values are doubtful, with the reason in the legend.
export function DatasetBars({ data, unit, decimals, label, flag }: { data: Record<string, EngineValues>; unit: string; decimals: number; label: string; flag?: { engine: string; note: string } }) {
  const w = W - 48
  const gap = 24
  const pw = (w - gap) / 2
  const labelW = 76
  const barH = 12
  const step = 19
  const names = Object.keys(data)
  const rows = Math.max(...names.map((n) => data[n]?.length ?? 0))
  const ph = 22 + rows * step
  const h = Math.ceil(names.length / 2) * (ph + 14) - 14
  const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  const engineNames = data[names[0] ?? ""]?.map((e) => e.engine) ?? []
  const panel = (n: string, ox: number, oy: number, width: number) => {
    const values = data[n] ?? []
    const max = Math.max(...values.map((e) => e.value))
    const left = ox + labelW + 6
    const right = ox + width - 46
    return (
      <g key={n}>
        <text x={ox} y={oy + 10} fill={text} fontSize={11} style={mono}>
          {n}
        </text>
        {values.map((e, j) => {
          const y = oy + 22 + j * step
          const isQ = e.engine === "Qdrant"
          const bw = Math.max(2, (e.value / max) * (right - left))
          const flagged = flag?.engine === e.engine
          return (
            <g key={e.engine}>
              <text x={ox + labelW} y={y + 10} fill={isQ ? text : muted} fontSize={10} textAnchor="end">
                {e.engine}
              </text>
              <rect x={left} y={y} width={bw} height={barH} rx={2} fill={isQ ? qdrant : other} opacity={isQ ? 1 : 0.55}>
                <title>{`${e.engine}: ${fmt(e.value)} ${unit}`}</title>
              </rect>
              <text x={left + bw + 5} y={y + 10} fill={text} fontSize={10} style={mono}>
                {fmt(e.value) + (flagged ? "*" : "")}
              </text>
            </g>
          )
        })}
      </g>
    )
  }
  // Phones: the four panels in one column, each the full width (responsiveness check, 2026-12-15: phone layout; labels
  // 8–10px allowed on phones).
  const phone = { height: names.length * (ph + 14) - 14, children: names.map((n, i) => panel(n, 0, i * (ph + 14), PW)) }
  return (
    <ChartBox
      height={h}
      phone={phone}
      label={label}
      legend={[
        <Key key="q" color={qdrant} label="Qdrant" />,
        <Key key="o" color={other} label="Other engines" />,
        <span key="n">{`${unit}, lower is better`}</span>,
        ...(flag ? [<span key="f">{`* ${flag.note}`}</span>] : []),
      ]}
      table={{ head: ["Dataset", ...engineNames], rows: names.map((n) => [n, ...(data[n] ?? []).map((e) => fmt(e.value))]) }}
    >
      {names.map((n, i) => panel(n, (i % 2) * (pw + gap), Math.floor(i / 2) * (ph + 14), pw))}
    </ChartBox>
  )
}
