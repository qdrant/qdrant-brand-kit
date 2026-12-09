import { BenchmarkChart, type BenchmarkChartProps } from "../sections/benchmark-chart"
import { filteredSearchChart, filteredSearchProse } from "../content/filtered-search-benchmark"
import { benchmark } from "../content/platform"
import { defineSection } from "./types"

export const benchmarkChart = defineSection<BenchmarkChartProps>({
  id: "benchmark-chart",
  name: "Benchmark chart",
  category: "developers",
  summary: "An interactive benchmark: dataset tabs, switches, and one bar per engine, or one dot per engine plotting RPS against precision.",
  file: "benchmark-chart",
  component: BenchmarkChart,
  variants: [
    {
      id: "bars",
      name: "Bars",
      description:
        "Qdrant's single node benchmarks (January/June 2024), from the page's raw data at three precision stops, with the method and the data linked.",
      props: {
        layout: "bars",
        header: benchmark.header,
        data: benchmark.data,
        methodology: benchmark.methodology,
        rawData: benchmark.rawData,
        defaultPrecision: "0.95",
      },
    },
    {
      id: "scatter",
      name: "Scatter",
      description:
        "The filtered search benchmark (February 13, 2023), as the site plots it: each engine's RPS against its precision, per dataset, regular or filter search.",
      props: { layout: "scatter", ...filteredSearchChart, notes: filteredSearchProse },
    },
  ],
  docs: {
    use: [
      "On the benchmarks page, or wherever a performance claim needs its numbers beside it.",
      "For a single figure, use Stats instead.",
    ],
    rules: [
      "Only published figures, from the benchmark's own data, with a link to how they were measured.",
      "Compare engines only at the same precision: the precision switch sets the floor every bar meets.",
      "Qdrant's bar is amaranth, the brand's color, and every other bar one neutral that keeps 3:1 on the card, so none reads as disabled (design lead, 2026-12-01 and 2026-12-03). Never a color per engine.",
      "Bars are sorted best first: highest for RPS, lowest for latency and index time. The footer says which.",
      "Scatter (design lead, 2026-12-09): where a benchmark plots speed against accuracy, as the filtered search benchmark does, each engine is one dot, precision across and RPS up, like the site's chart. The RPS axis fits the dataset's highest value in either plot value, so it holds still and the dots move when the switch changes. Every dot is named beside it, so color is never the only cue, each name in the first spot that overlaps nothing; a table gives the values to screen readers.",
      "Many datasets (more than six) take the compact tab: 12px, still 24px tall, with the same contrast and focus ring (design lead, 2026-12-09).",
    ],
    anatomy: [
      { part: "Heading", note: "Kicker, title and a line." },
      { part: "Dataset tabs", note: "One tab per dataset, in mono, the active one marked in indigo." },
      { part: "Facts and switches", note: "The dataset's size, dimensions and distance, when the benchmark gives them; the metric and precision switches." },
      { part: "Bars", note: "One row per engine: rank, name, bar and value with its unit." },
      { part: "Scatter", note: "Instead of the bars: RPS up and precision across, one named dot per engine." },
      { part: "Footer", note: "Which way is better, the search threads when known, the date, and the method and data links." },
      { part: "Notes", note: "Optional: the benchmark's reading of its results, as prose under the chart." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description? }", note: "The heading block. Optional, when the page header already names the benchmark." },
      { name: "data", type: "BenchmarkData", note: "Engines, metrics, precision stops, datasets and results (content/platform.ts)." },
      { name: "highlight", type: "engine id", note: "The engine drawn in amaranth. Qdrant by default." },
      { name: "methodology, rawData", type: "{ label, href }", note: "Links in the footer." },
      { name: "defaultPrecision", type: "string", note: "The precision stop shown first." },
      { name: "switchLabels", type: "{ metric?, precision? }", note: "The switches' labels, Plot values and Precision unless given." },
      { name: "stopLabels", type: "Record<stop, string>", note: "Names for stops that aren't precision thresholds, like the filtered search benchmark's Regular search and Filter search." },
      { name: "notes", type: "ProseBlock[]", note: "The reading of the results, under the chart." },
      { name: "layout", type: '"bars" | "scatter"', note: "Bars by default; scatter has no metric switch and reads rps and precision." },
    ],
  },
  fields: [
    {
      prop: "defaultPrecision",
      label: "Precision",
      kind: "select",
      options: benchmark.data.precisions.map((p) => ({ value: p, label: `${p} or higher` })),
    },
  ],
})
