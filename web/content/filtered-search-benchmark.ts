// /benchmarks/filtered-search-benchmark/ (read 2026-12-02), word for word. The page's own heading is empty on the site, so
// its title is the benchmarks page's name for it, "Filtered search benchmark". The results are the site's raw data file,
// filter-result-2023-02-03.json, with the fields the chart and its table use; the raw file stays the download.

import type { ProseBlock } from "./listings"
import { benchmark, type BenchmarkData, type BenchmarkEngine } from "./platform"
import type { Link } from "./site"

export const filteredSearchHeader = {
  title: "Filtered search benchmark",
  date: "February 13, 2023",
  breadcrumbs: [{ label: "Home", href: "/" }, { label: "Benchmarks", href: "/benchmarks/" }] as Link[],
}

export const filteredSearchControls = {
  datasetLabel: "Dataset:",
  plotLabel: "Plot values:",
  plots: [
    { id: "regular_search", label: "Regular search" },
    { id: "filter_search", label: "Filter search" },
  ],
  download: { text: "Download raw data:", link: { label: "here", href: "https://qdrant.tech/benchmarks/filter-result-2023-02-03.json" } as Link },
}

// The datasets in the order of the page's Dataset menu, the first one shown (read 2026-12-05).
export const filteredSearchDatasets = [
  "keyword-100",
  "range-100",
  "int-2048",
  "100-kw-small-vocab",
  "keyword-2048",
  "geo-radius-100",
  "range-2048",
  "geo-radius-2048",
  "int-100",
  "h-and-m-2048",
  "arxiv-titles-384",
]

// One row per engine and dataset; a dataset's "-filters" and "-no-filters" runs are the two plot values.
export type FilterResult = { engine: string; dataset: string; rps: number; precision: number; meanTime: number; p95Time: number; p99Time: number }

export const filteredSearchResults: FilterResult[] = [
  { engine: "elastic", dataset: "100-kw-small-vocab-filters", rps: 21.16, precision: 0.9966, meanTime: 0.37647, p95Time: 0.81610, p99Time: 0.90682 },
  { engine: "milvus", dataset: "100-kw-small-vocab-filters", rps: 71.34, precision: 0.7594, meanTime: 0.11057, p95Time: 0.14735, p99Time: 0.15624 },
  { engine: "qdrant", dataset: "100-kw-small-vocab-filters", rps: 627.56, precision: 0.5975, meanTime: 0.01259, p95Time: 0.02945, p99Time: 0.03161 },
  { engine: "redis", dataset: "100-kw-small-vocab-filters", rps: 45.89, precision: 0.6482, meanTime: 0.17405, p95Time: 0.29709, p99Time: 0.35322 },
  { engine: "weaviate", dataset: "100-kw-small-vocab-filters", rps: 282.92, precision: 0.5734, meanTime: 0.02808, p95Time: 0.06087, p99Time: 0.14476 },
  { engine: "elastic", dataset: "100-kw-small-vocab-no-filters", rps: 18.18, precision: 0.9102, meanTime: 0.43862, p95Time: 0.56116, p99Time: 0.61638 },
  { engine: "milvus", dataset: "100-kw-small-vocab-no-filters", rps: 406.39, precision: 0.3719, meanTime: 0.01827, p95Time: 0.02964, p99Time: 0.04182 },
  { engine: "qdrant", dataset: "100-kw-small-vocab-no-filters", rps: 2276.17, precision: 0.2951, meanTime: 0.00339, p95Time: 0.00417, p99Time: 0.00523 },
  { engine: "redis", dataset: "100-kw-small-vocab-no-filters", rps: 922.16, precision: 0.1917, meanTime: 0.00853, p95Time: 0.00921, p99Time: 0.00995 },
  { engine: "weaviate", dataset: "100-kw-small-vocab-no-filters", rps: 787.73, precision: 0.1923, meanTime: 0.01003, p95Time: 0.01324, p99Time: 0.01822 },
  { engine: "elastic", dataset: "arxiv-titles-384-filters", rps: 89.70, precision: 0.4425, meanTime: 0.08775, p95Time: 0.21521, p99Time: 0.27444 },
  { engine: "milvus", dataset: "arxiv-titles-384-filters", rps: 11.87, precision: 0.9977, meanTime: 0.67232, p95Time: 1.12183, p99Time: 1.32262 },
  { engine: "qdrant", dataset: "arxiv-titles-384-filters", rps: 1199.59, precision: 0.9124, meanTime: 0.00652, p95Time: 0.00845, p99Time: 0.00965 },
  { engine: "redis", dataset: "arxiv-titles-384-filters", rps: 209.12, precision: 0.4971, meanTime: 0.03802, p95Time: 0.14094, p99Time: 0.31815 },
  { engine: "weaviate", dataset: "arxiv-titles-384-filters", rps: 6.09, precision: 0.9956, meanTime: 1.31362, p95Time: 2.93525, p99Time: 3.25689 },
  { engine: "elastic", dataset: "arxiv-titles-384-no-filters", rps: 74.74, precision: 0.6257, meanTime: 0.10558, p95Time: 0.13871, p99Time: 0.16233 },
  { engine: "milvus", dataset: "arxiv-titles-384-no-filters", rps: 312.54, precision: 0.9937, meanTime: 0.02411, p95Time: 0.04464, p99Time: 0.06507 },
  { engine: "qdrant", dataset: "arxiv-titles-384-no-filters", rps: 2032.51, precision: 0.9900, meanTime: 0.00380, p95Time: 0.00440, p99Time: 0.00502 },
  { engine: "redis", dataset: "arxiv-titles-384-no-filters", rps: 1412.59, precision: 0.9925, meanTime: 0.00551, p95Time: 0.00632, p99Time: 0.00708 },
  { engine: "weaviate", dataset: "arxiv-titles-384-no-filters", rps: 808.21, precision: 0.9924, meanTime: 0.00977, p95Time: 0.01365, p99Time: 0.02065 },
  { engine: "elastic", dataset: "geo-radius-100-filters", rps: 140.36, precision: 1.0000, meanTime: 0.05553, p95Time: 0.15734, p99Time: 0.23609 },
  { engine: "qdrant", dataset: "geo-radius-100-filters", rps: 179.99, precision: 0.9999, meanTime: 0.04421, p95Time: 0.13211, p99Time: 0.17196 },
  { engine: "redis", dataset: "geo-radius-100-filters", rps: 8.66, precision: 0.8333, meanTime: 0.92365, p95Time: 1.79139, p99Time: 2.24789 },
  { engine: "weaviate", dataset: "geo-radius-100-filters", rps: 172.68, precision: 0.2183, meanTime: 0.04616, p95Time: 0.11495, p99Time: 0.14930 },
  { engine: "elastic", dataset: "geo-radius-100-no-filters", rps: 79.41, precision: 0.9238, meanTime: 0.09933, p95Time: 0.13859, p99Time: 0.17276 },
  { engine: "qdrant", dataset: "geo-radius-100-no-filters", rps: 2928.09, precision: 0.4006, meanTime: 0.00261, p95Time: 0.00295, p99Time: 0.00335 },
  { engine: "redis", dataset: "geo-radius-100-no-filters", rps: 1557.77, precision: 0.3459, meanTime: 0.00500, p95Time: 0.00575, p99Time: 0.00713 },
  { engine: "weaviate", dataset: "geo-radius-100-no-filters", rps: 1062.20, precision: 0.3466, meanTime: 0.00741, p95Time: 0.00962, p99Time: 0.01388 },
  { engine: "qdrant", dataset: "geo-radius-2048-filters", rps: 732.16, precision: 0.9999, meanTime: 0.00811, p95Time: 0.01759, p99Time: 0.02283 },
  { engine: "redis", dataset: "geo-radius-2048-filters", rps: 134.30, precision: 0.9481, meanTime: 0.05922, p95Time: 0.08985, p99Time: 0.10502 },
  { engine: "weaviate", dataset: "geo-radius-2048-filters", rps: 137.67, precision: 0.6745, meanTime: 0.05783, p95Time: 0.11534, p99Time: 0.14974 },
  { engine: "qdrant", dataset: "geo-radius-2048-no-filters", rps: 786.08, precision: 0.4645, meanTime: 0.00480, p95Time: 0.00586, p99Time: 0.00617 },
  { engine: "redis", dataset: "geo-radius-2048-no-filters", rps: 279.57, precision: 0.3941, meanTime: 0.02816, p95Time: 0.02986, p99Time: 0.03068 },
  { engine: "weaviate", dataset: "geo-radius-2048-no-filters", rps: 219.21, precision: 0.3961, meanTime: 0.03626, p95Time: 0.05146, p99Time: 0.06115 },
  { engine: "milvus", dataset: "h-and-m-2048-filters", rps: 66.21, precision: 0.9995, meanTime: 0.11917, p95Time: 0.18039, p99Time: 0.19857 },
  { engine: "qdrant", dataset: "h-and-m-2048-filters", rps: 573.24, precision: 0.8986, meanTime: 0.01176, p95Time: 0.01564, p99Time: 0.01769 },
  { engine: "redis", dataset: "h-and-m-2048-filters", rps: 208.57, precision: 0.4790, meanTime: 0.03641, p95Time: 0.09210, p99Time: 0.12207 },
  { engine: "weaviate", dataset: "h-and-m-2048-filters", rps: 170.91, precision: 0.9546, meanTime: 0.04653, p95Time: 0.08481, p99Time: 0.11865 },
  { engine: "milvus", dataset: "h-and-m-2048-no-filters", rps: 270.00, precision: 0.9994, meanTime: 0.02482, p95Time: 0.04072, p99Time: 0.06324 },
  { engine: "qdrant", dataset: "h-and-m-2048-no-filters", rps: 758.25, precision: 0.9982, meanTime: 0.00323, p95Time: 0.00365, p99Time: 0.00400 },
  { engine: "redis", dataset: "h-and-m-2048-no-filters", rps: 764.75, precision: 0.9987, meanTime: 0.01005, p95Time: 0.01177, p99Time: 0.01264 },
  { engine: "weaviate", dataset: "h-and-m-2048-no-filters", rps: 249.53, precision: 0.9987, meanTime: 0.03183, p95Time: 0.04615, p99Time: 0.05504 },
  { engine: "elastic", dataset: "int-100-filters", rps: 222.54, precision: 1.0000, meanTime: 0.03452, p95Time: 0.07730, p99Time: 0.11192 },
  { engine: "milvus", dataset: "int-100-filters", rps: 25.19, precision: 0.9492, meanTime: 0.31597, p95Time: 0.61344, p99Time: 0.65385 },
  { engine: "qdrant", dataset: "int-100-filters", rps: 1260.08, precision: 1.0000, meanTime: 0.00620, p95Time: 0.00914, p99Time: 0.00977 },
  { engine: "redis", dataset: "int-100-filters", rps: 171.47, precision: 1.0000, meanTime: 0.04646, p95Time: 0.05376, p99Time: 0.05599 },
  { engine: "weaviate", dataset: "int-100-filters", rps: 403.47, precision: 1.0000, meanTime: 0.01968, p95Time: 0.03325, p99Time: 0.04479 },
  { engine: "elastic", dataset: "int-100-no-filters", rps: 78.77, precision: 0.9228, meanTime: 0.10011, p95Time: 0.14466, p99Time: 0.17693 },
  { engine: "milvus", dataset: "int-100-no-filters", rps: 648.67, precision: 0.4975, meanTime: 0.01092, p95Time: 0.01574, p99Time: 0.01900 },
  { engine: "qdrant", dataset: "int-100-no-filters", rps: 2858.27, precision: 0.4143, meanTime: 0.00268, p95Time: 0.00316, p99Time: 0.00362 },
  { engine: "redis", dataset: "int-100-no-filters", rps: 1443.01, precision: 0.3462, meanTime: 0.00539, p95Time: 0.00604, p99Time: 0.00648 },
  { engine: "weaviate", dataset: "int-100-no-filters", rps: 1014.34, precision: 0.3476, meanTime: 0.00777, p95Time: 0.00974, p99Time: 0.01386 },
  { engine: "qdrant", dataset: "int-2048-filters", rps: 795.03, precision: 0.9704, meanTime: 0.00405, p95Time: 0.00561, p99Time: 0.00610 },
  { engine: "redis", dataset: "int-2048-filters", rps: 448.99, precision: 1.0000, meanTime: 0.01745, p95Time: 0.02284, p99Time: 0.02490 },
  { engine: "weaviate", dataset: "int-2048-filters", rps: 251.14, precision: 0.9999, meanTime: 0.03159, p95Time: 0.04713, p99Time: 0.05635 },
  { engine: "qdrant", dataset: "int-2048-no-filters", rps: 797.95, precision: 0.4423, meanTime: 0.00486, p95Time: 0.00592, p99Time: 0.00623 },
  { engine: "redis", dataset: "int-2048-no-filters", rps: 407.39, precision: 0.3872, meanTime: 0.01919, p95Time: 0.02017, p99Time: 0.02061 },
  { engine: "weaviate", dataset: "int-2048-no-filters", rps: 242.01, precision: 0.3856, meanTime: 0.03280, p95Time: 0.04764, p99Time: 0.05722 },
  { engine: "elastic", dataset: "keyword-100-filters", rps: 559.72, precision: 1.0000, meanTime: 0.01291, p95Time: 0.02453, p99Time: 0.04913 },
  { engine: "milvus", dataset: "keyword-100-filters", rps: 20.11, precision: 0.9972, meanTime: 0.39620, p95Time: 0.80638, p99Time: 1.03537 },
  { engine: "qdrant", dataset: "keyword-100-filters", rps: 2286.96, precision: 1.0000, meanTime: 0.00336, p95Time: 0.00441, p99Time: 0.00475 },
  { engine: "redis", dataset: "keyword-100-filters", rps: 10.11, precision: 0.8291, meanTime: 0.79065, p95Time: 1.50753, p99Time: 1.51835 },
  { engine: "weaviate", dataset: "keyword-100-filters", rps: 1135.20, precision: 1.0000, meanTime: 0.00692, p95Time: 0.01176, p99Time: 0.01824 },
  { engine: "elastic", dataset: "keyword-100-no-filters", rps: 81.10, precision: 0.9247, meanTime: 0.09724, p95Time: 0.13324, p99Time: 0.16344 },
  { engine: "milvus", dataset: "keyword-100-no-filters", rps: 774.68, precision: 0.4373, meanTime: 0.00891, p95Time: 0.01288, p99Time: 0.01585 },
  { engine: "qdrant", dataset: "keyword-100-no-filters", rps: 2836.57, precision: 0.4085, meanTime: 0.00270, p95Time: 0.00312, p99Time: 0.00354 },
  { engine: "redis", dataset: "keyword-100-no-filters", rps: 1510.49, precision: 0.3508, meanTime: 0.00516, p95Time: 0.00580, p99Time: 0.00644 },
  { engine: "weaviate", dataset: "keyword-100-no-filters", rps: 1059.74, precision: 0.3458, meanTime: 0.00743, p95Time: 0.00959, p99Time: 0.01507 },
  { engine: "milvus", dataset: "keyword-2048-filters", rps: 46.71, precision: 0.9990, meanTime: 0.16962, p95Time: 0.36311, p99Time: 0.41489 },
  { engine: "qdrant", dataset: "keyword-2048-filters", rps: 790.32, precision: 1.0000, meanTime: 0.00288, p95Time: 0.00375, p99Time: 0.00391 },
  { engine: "redis", dataset: "keyword-2048-filters", rps: 829.88, precision: 1.0000, meanTime: 0.00212, p95Time: 0.00266, p99Time: 0.00288 },
  { engine: "weaviate", dataset: "keyword-2048-filters", rps: 253.70, precision: 1.0000, meanTime: 0.03127, p95Time: 0.04635, p99Time: 0.05396 },
  { engine: "milvus", dataset: "keyword-2048-no-filters", rps: 130.13, precision: 0.7491, meanTime: 0.05867, p95Time: 0.08407, p99Time: 0.09883 },
  { engine: "qdrant", dataset: "keyword-2048-no-filters", rps: 786.79, precision: 0.4401, meanTime: 0.00464, p95Time: 0.00500, p99Time: 0.00546 },
  { engine: "redis", dataset: "keyword-2048-no-filters", rps: 268.76, precision: 0.3778, meanTime: 0.02898, p95Time: 0.03099, p99Time: 0.03198 },
  { engine: "weaviate", dataset: "keyword-2048-no-filters", rps: 221.70, precision: 0.3832, meanTime: 0.03585, p95Time: 0.05072, p99Time: 0.06006 },
  { engine: "elastic", dataset: "range-100-filters", rps: 66.05, precision: 0.3236, meanTime: 0.11974, p95Time: 0.18497, p99Time: 0.29602 },
  { engine: "milvus", dataset: "range-100-filters", rps: 120.78, precision: 0.6044, meanTime: 0.06471, p95Time: 0.12982, p99Time: 0.33030 },
  { engine: "qdrant", dataset: "range-100-filters", rps: 1118.90, precision: 0.4397, meanTime: 0.00700, p95Time: 0.01062, p99Time: 0.02465 },
  { engine: "redis", dataset: "range-100-filters", rps: 5.29, precision: 0.3186, meanTime: 1.51128, p95Time: 2.19069, p99Time: 2.43744 },
  { engine: "elastic", dataset: "range-100-no-filters", rps: 77.22, precision: 0.9212, meanTime: 0.10216, p95Time: 0.14603, p99Time: 0.17570 },
  { engine: "milvus", dataset: "range-100-no-filters", rps: 772.69, precision: 0.4355, meanTime: 0.00893, p95Time: 0.01297, p99Time: 0.01601 },
  { engine: "qdrant", dataset: "range-100-no-filters", rps: 2804.84, precision: 0.3912, meanTime: 0.00273, p95Time: 0.00329, p99Time: 0.00368 },
  { engine: "redis", dataset: "range-100-no-filters", rps: 1386.21, precision: 0.3480, meanTime: 0.00562, p95Time: 0.00626, p99Time: 0.00655 },
  { engine: "milvus", dataset: "range-2048-filters", rps: 88.12, precision: 0.7929, meanTime: 0.08907, p95Time: 0.14211, p99Time: 0.16583 },
  { engine: "qdrant", dataset: "range-2048-filters", rps: 769.12, precision: 0.5479, meanTime: 0.00792, p95Time: 0.00995, p99Time: 0.01073 },
  { engine: "redis", dataset: "range-2048-filters", rps: 16.12, precision: 0.9999, meanTime: 0.49475, p95Time: 0.61290, p99Time: 0.66136 },
  { engine: "milvus", dataset: "range-2048-no-filters", rps: 114.39, precision: 0.7443, meanTime: 0.06785, p95Time: 0.09291, p99Time: 0.11355 },
  { engine: "qdrant", dataset: "range-2048-no-filters", rps: 788.66, precision: 0.4583, meanTime: 0.00464, p95Time: 0.00567, p99Time: 0.00601 },
  { engine: "redis", dataset: "range-2048-no-filters", rps: 270.31, precision: 0.3836, meanTime: 0.02932, p95Time: 0.03088, p99Time: 0.03166 },
]

export const filteredSearchProse: ProseBlock[] = [
  { type: "h2", id: "filtered-results", text: "Filtered Results" },
  { type: "p", text: "As you can see from the charts, there are three main patterns:" },
  {
    type: "list",
    items: [
      "**Speed boost** - for some engines/queries, the filtered search is faster than the unfiltered one. It might happen if the filter is restrictive enough, to completely avoid the usage of the vector index.",
      "**Speed downturn** - some engines struggle to keep high RPS, it might be related to the requirement of building a filtering mask for the dataset, as described above.",
      "**Accuracy collapse** - some engines are losing accuracy dramatically under some filters. It is related to the fact that the HNSW graph becomes disconnected, and the search becomes unreliable.",
    ],
  },
  { type: "p", text: "Qdrant avoids all these problems and also benefits from the speed boost, as it implements an advanced [query planning strategy](/documentation/search/#query-planning)." },
  { type: "note", text: "The Filtering Benchmark is all about changes in performance between filter and un-filtered queries. Please refer to the search benchmark for absolute speed comparison." },
]

// ---------------------------------------------------------------------------------------------------------------
// The chart, as the site draws it: one scatter per dataset and plot value, each engine's RPS against its precision
// (the site's benchmarks_filtered_search.js, read 2026-12-09), on the raw data above.

// The raw file's engine names, as the chart's.
const engines: Record<string, BenchmarkEngine> = {
  elastic: "elasticsearch",
  milvus: "milvus",
  qdrant: "qdrant",
  redis: "redis",
  weaviate: "weaviate",
}

const [regular, filtered] = filteredSearchControls.plots
const runs = { "no-filters": regular!.id, filters: filtered!.id }
const rps = benchmark.data.metrics.find((m) => m.id === "rps")!

const data: BenchmarkData = {
  updated: filteredSearchHeader.date,
  engines: benchmark.data.engines,
  // The site's axis titles: Precision and RPS.
  metrics: [
    { ...rps, threads: undefined },
    { id: "precision", label: "Precision", unit: "", lowerIsBetter: false },
  ],
  precisions: [regular!.id, filtered!.id],
  datasets: filteredSearchDatasets.map((id) => ({ id })),
  results: {},
}
for (const r of filteredSearchResults) {
  const run = r.dataset.endsWith("-no-filters") ? "no-filters" : "filters"
  const dataset = r.dataset.slice(0, -`-${run}`.length)
  const engine = engines[r.engine]!
  const at = ((data.results[dataset] ??= {})[runs[run]] ??= {})
  ;(at.rps ??= {})[engine] = r.rps
  ;(at.precision ??= {})[engine] = r.precision
}

// The chart's props: its data, the Plot values switch with the site's labels, and the raw data link.
export const filteredSearchChart = {
  data,
  switchLabels: { precision: filteredSearchControls.plotLabel.replace(/:$/, "") },
  stopLabels: { [regular!.id]: regular!.label, [filtered!.id]: filtered!.label },
  rawData: { label: filteredSearchControls.download.text.replace(/:$/, ""), href: filteredSearchControls.download.link.href } as Link,
}
