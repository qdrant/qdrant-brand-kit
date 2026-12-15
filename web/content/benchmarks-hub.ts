// Proposal (PMM 2026-12-08): content for the benchmarks page draft. One featured benchmark above the fold, the log
// by date under it with a summary that opens on click, datasets and tooling as a plain list, the method in the FAQ,
// and a report page that reads like a paper. Log links with no public URL yet are "#name".

import type { DirectoryItem, FacetGroup, ProseBlock } from "./listings"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const conceptNote = {
  tag: "Concept",
  text: "Benchmarks page concept for the proposal. The OpenSearch and Elasticsearch results are internal and not yet cleared for publication.",
}

export const benchmarksHeader = {
  title: "Vector Search Benchmarks",
}

export const benchmarksAnchors: Link[] = [
  { label: "Featured benchmark", href: "#featured" },
  { label: "Benchmark log", href: "#log" },
  { label: "Datasets and tooling", href: "#datasets" },
  { label: "FAQ", href: "#faq" },
]

export const reportHref = "#report/opensearch"

// Featured: Qdrant vs OpenSearch for product search. One section: the setup, then each headline result as a tab that
// switches the chart beside it.
export const featured = {
  header: {
    title: "Qdrant vs OpenSearch for filtered search",
    description: "Both engines tuned to 95% recall@10, then run one at a time on the same server, December 2 and 3, 2026.",
    action: { label: "Read the report", href: reportHref } as Link,
  },
  facts: [
    { title: "Dataset", text: "10M Amazon products, with real queries from Amazon ESCI" },
    { title: "Server", text: "16 vCPU, 64 GB RAM, NVMe (Hetzner CCX43)" },
    { title: "Qdrant", text: "Version 1.20.3" },
    { title: "OpenSearch", text: "Version 3.10.1" },
  ] as Feature[],
  results: [
    {
      title: "13x lower p99 latency on filtered search",
      text: "17 ms for Qdrant and 225 ms for OpenSearch, at each engine's slowest filter. Unfiltered the gap is about 3x; with selective filters it is 12 to 23x. Qdrant adds HNSW links for each indexed payload value, so the graph stays connected under a filter.",
    },
    {
      title: "1.7x higher QPS with p99 latency under 150 ms",
      text: "1,000 QPS for Qdrant and 600 for OpenSearch, replaying 5,000 ESCI queries, most of them filtered, at rising target QPS. OpenSearch saturates near 770 QPS.",
    },
    {
      title: "40% lower monthly cost per 1,000 QPS",
      text: "€276 for Qdrant and €460 for OpenSearch, at p99 latency under 150 ms, priced on the test server. Under 50 ms, Qdrant costs €460 and OpenSearch can't reach it.",
    },
    {
      title: "6x lower update-to-search latency at 200 updates/s",
      text: "A new price is searchable after 0.4 s on Qdrant and 2.4 s on OpenSearch (p99). At 1,000 updates/s OpenSearch applies every update but its search p99 slows to 2.8 s; Qdrant keeps search at 114 ms but applies only 255 updates/s.",
    },
  ] as Feature[],
}

// The featured charts' data, from the report.
// Filter: [share of catalog kept, Qdrant p99 ms, OpenSearch p99 ms].
export const filterRows = [
  { filter: "No filter", kept: "100%", qdrant: 16.7, opensearch: 48.3 },
  { filter: "In stock", kept: "85%", qdrant: 16.4, opensearch: 25.2 },
  { filter: "Price under median", kept: "50%", qdrant: 17.2, opensearch: 41.8 },
  { filter: "Cheapest 10%", kept: "11%", qdrant: 15.6, opensearch: 53.5 },
  { filter: "Top category", kept: "~7%", qdrant: 13.9, opensearch: 225.4 },
  { filter: "Two broad filters", kept: "~5%", qdrant: 12.2, opensearch: 173.3 },
  { filter: "Subcategory", kept: "~1.4%", qdrant: 10.3, opensearch: 218.4 },
  { filter: "Cheapest 1%", kept: "1%", qdrant: 8.4, opensearch: 194.5 },
  { filter: "Category + stock + price", kept: "~0.4%", qdrant: 16.8, opensearch: 149.6 },
  { filter: "Deeper category", kept: "~0.3%", qdrant: 8.7, opensearch: 166.0 },
  { filter: "Deepest category", kept: "~0.1%", qdrant: 9.2, opensearch: 114.3 },
  { filter: "Brand", kept: "~0.001%", qdrant: 4.8, opensearch: 28.1 },
]

// Traffic: requests/s sent, served, p99 ms.
export const trafficRows = [
  { engine: "Qdrant", sent: 200, served: 200, p99: 15.7 },
  { engine: "Qdrant", sent: 400, served: 400, p99: 15.8 },
  { engine: "Qdrant", sent: 600, served: 600, p99: 14.3 },
  { engine: "Qdrant", sent: 800, served: 800, p99: 58.2 },
  { engine: "Qdrant", sent: 1000, served: 1000, p99: 96.8 },
  { engine: "Qdrant", sent: 1200, served: 1089, p99: 277.8 },
  { engine: "OpenSearch", sent: 150, served: 150, p99: 117.0 },
  { engine: "OpenSearch", sent: 300, served: 300, p99: 111.5 },
  { engine: "OpenSearch", sent: 450, served: 450, p99: 111.4 },
  { engine: "OpenSearch", sent: 600, served: 600, p99: 130.0 },
  { engine: "OpenSearch", sent: 800, served: 756, p99: 612.1 },
  { engine: "OpenSearch", sent: 1000, served: 772, p99: 880.4 },
  { engine: "OpenSearch", sent: 1200, served: 773, p99: 974.5 },
]

// Bar panels: each panel its own measure and scale; a null value is a target the engine could not reach.
export type BarPanel = { title: string; unit: string; max: number; bars: { engine: "Qdrant" | "OpenSearch"; value: number | null; label: string }[] }

export const costPanels: BarPanel[] = [
  {
    title: "Monthly cost per 1,000 QPS, p99 latency under 150 ms",
    unit: "€",
    max: 500,
    bars: [
      { engine: "Qdrant", value: 276, label: "€276" },
      { engine: "OpenSearch", value: 460, label: "€460" },
    ],
  },
  {
    title: "Monthly cost per 1,000 QPS, p99 latency under 50 ms",
    unit: "€",
    max: 500,
    bars: [
      { engine: "Qdrant", value: 460, label: "€460" },
      { engine: "OpenSearch", value: null, label: "Not reachable" },
    ],
  },
]

export const freshnessPanels: BarPanel[] = [
  {
    title: "Time until a new price is searchable, p99, 200 updates/s",
    unit: "s",
    max: 2.5,
    bars: [
      { engine: "Qdrant", value: 0.4, label: "0.4 s" },
      { engine: "OpenSearch", value: 2.4, label: "2.4 s" },
    ],
  },
  {
    title: "Search p99 latency during 200 updates/s",
    unit: "ms",
    max: 650,
    bars: [
      { engine: "Qdrant", value: 107, label: "107 ms (19 ms before)" },
      { engine: "OpenSearch", value: 608, label: "608 ms (110 ms before)" },
    ],
  },
]

// Benchmark log: by date, newest first, then the ongoing ones. Facet group "industry" is the card's mono tag, so it
// holds the category. Every entry opens the same summary: what it measured, the result, and its source.
export const logGroups: FacetGroup[] = [
  {
    id: "industry",
    label: "Category",
    options: ["Filtered search", "Speed and scale", "Memory and cost", "Search quality", "Indexing and freshness", "Sparse and multi-vector"],
  },
  { id: "comparison", label: "Compared with", options: ["Other engines", "Qdrant only"] },
  { id: "source", label: "Run by", options: ["Qdrant", "Third party"] },
  { id: "format", label: "Format", options: ["Report", "Article", "Code", "Mentioned in"] },
]

const fact = (label: string, value: string) => ({ label, value })

export const benchmarkLog = {
  header: {
    title: "Benchmark Log",
  },
  items: [
    {
      name: "Qdrant vs OpenSearch",
      hero: { stat: "13x", label: "lower p99 latency than OpenSearch at the slowest of 12 filters", caption: "p99 latency by filter, log", chart: { kind: "lines", log: true, unit: "ms", xFirst: "No filter", xLast: "Narrowest filter", ticks: [3, 10, 30, 100, 300], series: [{ name: "Qdrant", qdrant: true, values: filterRows.map((r) => r.qdrant) }, { name: "OpenSearch", values: filterRows.map((r) => r.opensearch) }] } },
      title: "Filtered product search on 10M products: p99 latency 13x lower at the slowest filter, 1.7x the QPS under 150 ms",
      meta: "Report · 12/26",
      href: reportHref,
      facets: { industry: ["Filtered search"], comparison: ["Other engines"], source: ["Qdrant"], format: ["Report"] },
      detail: {
        summary: "Qdrant and OpenSearch on product search with real shopping queries, both tuned to 95% recall@10 and run one at a time on the same server. Covers filtered latency, throughput, cost, freshness under price updates, hybrid search quality and indexing, including where OpenSearch comes out ahead.",
        facts: [
          fact("Result", "p99 4.8 to 17 ms vs 25 to 225 ms across 12 filters; 1,000 vs 600 QPS under 150 ms p99"),
          fact("Compared with", "OpenSearch 3.10.1"),
          fact("Dataset", "10M Amazon products, Amazon ESCI queries"),
          fact("Setup", "Qdrant 1.20.3, Hetzner CCX43 (16 vCPU, 64 GB RAM)"),
          fact("Run by", "Qdrant"),
          fact("Date", "December 2 and 3, 2026"),
        ],
        source: { label: "Read the report", href: reportHref },
        note: "Internal, not yet cleared for publication.",
      },
    },
    {
      name: "Sparse query cutting",
      hero: { stat: "1.5 to 2.6x", label: "faster p99 sparse search, with recall@10 at 95% or more", caption: "p99 speedup, recall@10", chart: { kind: "hbars", better: "higher", marker: { value: 1, label: "full query" }, bars: [{ label: "Granite-30M", value: 2.6, display: "2.6x · 96.0%", qdrant: true }, { label: "SparseUp v1", value: 2.5, display: "2.5x · 95.2%", qdrant: true }, { label: "SlideOn", value: 1.7, display: "1.7x · 96.2%", qdrant: true }, { label: "SPLADE", value: 1.5, display: "1.5x · 98.6%", qdrant: true }] } },
      title: "Faster sparse search by cutting low-weight query dimensions, at little cost to relevance",
      meta: "Article · 12/26",
      href: "https://qdrant.tech/articles/sparse-query-cutting/",
      facets: { industry: ["Sparse and multi-vector"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Article"] },
      detail: {
        summary: "How much sparse search speeds up when the lowest-weight dimensions of a query are dropped, and what that costs in recall, across four sparse models and in hybrid search.",
        facts: [
          fact("Result", "Slow queries 1.4 to 2.6x faster at p95/p99 with recall@10 at 95% or more"),
          fact("Compared with", "Exact sparse search, no cut"),
          fact("Dataset", "Natural Questions, 2M sparse embeddings from four models: SPLADE, Granite-30M, SlideOn, SparseUp v1"),
          fact("Setup", "max_sparse_dims, coming in Qdrant 1.21 and available now in the qdrant/qdrant:dev image; MacBook Pro, M4 Max, 14 CPU cores, 48 GB"),
          fact("Run by", "Qdrant"),
          fact("Date", "December 2, 2026"),
        ],
        source: { label: "Read the article", href: "https://qdrant.tech/articles/sparse-query-cutting/" },
      },
    },
    {
      name: "E-commerce search vs Elasticsearch",
      hero: { stat: "33x", label: "lower p99 latency than Elasticsearch, with higher recall@10", caption: "1.8M products, defaults", chart: { kind: "pairs", series: ["Qdrant", "Elasticsearch"], rows: [{ metric: "p99 latency", better: "lower", a: { value: 3.5, display: "3.5 ms" }, b: { value: 117, display: "117 ms" } }, { metric: "Recall@10", better: "higher", a: { value: 94, display: "94%" }, b: { value: 78, display: "78%" } }] } },
      title: "1.8M Amazon products: p99 latency 3.5 ms vs 117 ms, and recall@10 94% vs 78% with default settings",
      meta: "Report · 11/26",
      href: "#esci-benchmark",
      facets: { industry: ["Filtered search"], comparison: ["Other engines"], source: ["Qdrant"], format: ["Report"] },
      detail: {
        summary: "Qdrant and Elasticsearch on e-commerce search over Amazon products with ESCI queries: latency, filtered search, recall with default settings, and memory.",
        facts: [
          fact("Result", "p99 3.5 vs 117 ms; filtered search up to 6x faster; recall@10 94% vs 78% by default; 10 GB vs 16 to 24 GB memory"),
          fact("Compared with", "Elasticsearch"),
          fact("Dataset", "1.8M Amazon products, Amazon ESCI queries"),
          fact("Setup", "In the report"),
          fact("Run by", "Qdrant"),
          fact("Date", "November 2026"),
        ],
        note: "Internal, not yet cleared for publication. A public release is planned after reruns.",
      },
    },
    {
      name: "Hybrid vs dense vs keyword",
      hero: { stat: "+3.1", label: "nDCG@10 for hybrid over dense search, with no filter", caption: "nDCG@10 gain over dense", chart: { kind: "interval", value: 3.1, low: 2.9, high: 3.3, min: -0.5, max: 4, ticks: [0, 1, 2, 3, 4], valueLabel: "+3.1", baseline: "Dense search", note: "Confidence interval 2.9 to 3.3" } },
      title: "On the same Amazon catalog, hybrid search adds 3.1 nDCG@10 over dense with no filter",
      meta: "Report · 11/26",
      href: "#hybrid-esci",
      facets: { industry: ["Search quality"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Report"] },
      detail: {
        summary: "Result quality of hybrid, dense and BM25 keyword search on the same Amazon product catalog.",
        facts: [
          fact("Result", "Hybrid +3.1 nDCG@10 over dense (CI 2.9 to 3.3)"),
          fact("Compared with", "Qdrant only"),
          fact("Dataset", "Amazon products, Amazon ESCI queries"),
          fact("Setup", "In the report"),
          fact("Run by", "Qdrant"),
          fact("Date", "November 2026"),
        ],
        note: "Internal, not yet published.",
      },
    },
    {
      name: "arXiv 2611.09501",
      hero: { caption: "GPU hours, 10B vectors, log", chart: { kind: "hbars", log: true, note: "Their DINO10B run, Table 7", bars: [{ label: "e-means", value: 9.01, display: "9.01", qdrant: true }, { label: "Lloyd, IVF", value: 122.76, display: "122.76" }, { label: "Lloyd, exact", value: 6784, display: "6,784" }] } },
      title: "Research on e-means clustering at 10B vectors that cites Qdrant-FineWeb-10B as a first open dataset at that scale",
      meta: "Mentioned in · 11/26 · Third party",
      href: "https://arxiv.org/abs/2611.09501",
      facets: { source: ["Third party"], format: ["Mentioned in"] },
      detail: {
        summary: "A paper from Meta FAIR, École des Ponts and INRIA on e-means, a k-means variant, run on the authors' own 10B-vector dataset, DINO10B. It cites Qdrant-FineWeb-10B as a first step toward clean, open datasets at the 10B scale. The chart shows the paper's numbers, not Qdrant's.",
        facts: [
          fact("Result", "On all 10B vectors, e-means beat exact k-means' test loss in 9.01 GPU hours on one machine, against 6,784 GPU hours on 64 machines (Table 7)"),
          fact("Compared with", "Lloyd's k-means, exact and with IVF"),
          fact("Dataset", "DINO10B, the authors' own; Qdrant-FineWeb-10B is cited, not evaluated"),
          fact("Setup", "The authors', in the paper"),
          fact("Run by", "Third party: Meta FAIR, École des Ponts, INRIA"),
          fact("Date", "November 2026"),
        ],
        source: { label: "Read the paper on arXiv", href: "https://arxiv.org/abs/2611.09501" },
      },
    },
    {
      name: "Keyword search with narrow filters",
      hero: { stat: "33x", label: "faster BM25 query with a narrow brand filter (p50), in an open pull request", caption: "Narrow-filter latency, log", chart: { kind: "slope", log: true, before: "Today", after: "With the change", items: [{ label: "p50, brand with 5 products", before: 10.96, after: 0.33, beforeDisplay: "10.96 ms", afterDisplay: "0.33 ms" }, { label: "p99, 1,000 brand-filtered queries", before: 8.42, after: 0.92, beforeDisplay: "8.42 ms", afterDisplay: "0.92 ms" }] } },
      title: "A proposed change to how BM25 applies filters cuts narrow-filter queries from 10.96 ms to 0.33 ms in testing",
      meta: "Code · 11/26",
      href: "https://github.com/qdrant/qdrant/pull/11615",
      facets: { industry: ["Filtered search"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Code"] },
      detail: {
        summary: "An open pull request that changes how BM25 keyword search handles narrow filters, measured before and after on Amazon products.",
        facts: [
          fact("Result", "Brand filter with 5 products: 10.96 ms to 0.33 ms (p50); 1,000 brand-filtered queries: p99 8.42 ms to 0.92 ms"),
          fact("Compared with", "Qdrant without the change"),
          fact("Dataset", "1.81M Amazon ESCI products"),
          fact("Setup", "Default collection config, 8 segments; server time, p50 of 20 runs; hardware not stated"),
          fact("Run by", "Qdrant"),
          fact("Date", "November 18, 2026"),
        ],
        source: { label: "Open the pull request", href: "https://github.com/qdrant/qdrant/pull/11615" },
        note: "Not merged or released yet.",
      },
    },
    {
      name: "PiPNN",
      hero: { stat: "5 to 8x", label: "faster HNSW builds on three 1M datasets, with recall@10 slightly higher and search as fast or slightly faster", caption: "Build time, seconds", chart: { kind: "vbars", better: "lower", note: "Ryzen 9 5900XT", series: [{ name: "PiPNN", qdrant: true }, { name: "Default builder" }], groups: [{ label: "glove-100", values: [{ value: 9.9, display: "9.9" }, { value: 63.3, display: "63.3" }] }, { label: "sift-128", values: [{ value: 7.6, display: "7.6" }, { value: 45.9, display: "45.9" }] }, { label: "cohere-wiki-1M", values: [{ value: 26.5, display: "26.5" }, { value: 210.6, display: "210.6" }] }] } },
      title: "Build the same HNSW graph 5 to 8x faster on datasets of about 1M vectors",
      meta: "Article · 11/26",
      href: "https://qdrant.tech/articles/faster-indexing-at-scale-with-pipnn/",
      facets: { industry: ["Indexing and freshness"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Article"] },
      detail: {
        summary: "Index build time and search quality with PiPNN, an experimental graph builder behind a feature flag, against Qdrant's default HNSW builder.",
        facts: [
          fact("Result", "Builds 5 to 8x faster (cohere-wiki-1M: 26.5 s vs 210.6 s); recall@10 0.3 to 0.7 points higher; search as fast or slightly faster"),
          fact("Compared with", "Qdrant's default HNSW builder"),
          fact("Dataset", "glove-100, sift-128, cohere-wiki-1M (about 1M vectors each)"),
          fact("Setup", "Qdrant 1.20.1; Ryzen 5 9600X and Ryzen 9 5900XT; m=16, ef_construct=100"),
          fact("Run by", "Qdrant"),
          fact("Date", "November 25, 2026"),
        ],
        source: { label: "Read the article", href: "https://qdrant.tech/articles/faster-indexing-at-scale-with-pipnn/" },
        note: "Experimental, behind a feature flag.",
      },
    },
    {
      name: "Vector quantization guide",
      hero: { stat: "4 to 32x", label: "smaller searched copy; TurboQuant keeps float32 recall to 16x (Quora, Cohere)", caption: "Recall@10 vs compression", chart: { kind: "scatter", logX: true, xLabel: "Compression, log scale", yLabel: "Recall@10", xTicks: [1, 4, 8, 16, 32], yTicks: [0.94, 0.97, 1], points: [{ label: "float32", x: 1, y: 0.994, pos: "below" }, { label: "Scalar", x: 4, y: 0.993, pos: "below" }, { label: "TQ 4-bit", x: 8, y: 0.994, qdrant: true, pos: "above" }, { label: "TQ 2-bit", x: 16, y: 0.994, qdrant: true, pos: "above" }, { label: "TQ 1-bit", x: 32, y: 0.98, qdrant: true, pos: "left" }, { label: "Binary", x: 32, y: 0.943, pos: "left" }] } },
      title: "Which quantization method to use, and what you trade in memory, speed and recall",
      meta: "Article · 11/26",
      href: "https://qdrant.tech/articles/vector-quantization-guide/",
      facets: { industry: ["Memory and cost"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Article"] },
      detail: {
        summary: "Scalar, binary, product and TurboQuant quantization compared on memory, speed and recall, and when to use each.",
        facts: [
          fact("Result", "The searched copy 4 to 64x smaller; the best methods keep rescored recall within 0.01 of float32"),
          fact("Compared with", "float32 HNSW"),
          fact("Dataset", "Four BEIR sets (SciFact, NFCorpus, FiQA, Quora); Cohere embed-english-v3.0 and BGE-small embeddings"),
          fact("Setup", "Qdrant 1.20.0 in Docker, 8 vCPU, 32 GiB VM; m=16, ef_construct=100"),
          fact("Run by", "Qdrant"),
          fact("Date", "November 4, 2026"),
        ],
        source: { label: "Read the article", href: "https://qdrant.tech/articles/vector-quantization-guide/" },
      },
    },
    {
      name: "Quantization explorer",
      hero: { stat: "8x", label: "smaller vectors with TurboQuant 4-bit at float32's recall@10 on a FineWeb-10B sample", caption: "Recall@10, FineWeb-10B sample", chart: { kind: "hbars", better: "higher", note: "float32 0.983 · rescore, 2x", bars: [{ label: "Scalar", value: 0.985, display: "0.985 · 4x" }, { label: "TQ 4-bit", value: 0.983, display: "0.983 · 8x", qdrant: true }, { label: "TQ 2-bit", value: 0.967, display: "0.967 · 16x" }, { label: "TQ 1-bit", value: 0.855, display: "0.855 · 32x" }, { label: "Binary", value: 0.575, display: "0.575 · 32x" }] } },
      title: "Scalar, binary, product and TurboQuant quantization on real data, explorable by dataset",
      meta: "Code · 10/26",
      href: "https://qdrant-labs.github.io/modern-quantization-bench",
      facets: { industry: ["Memory and cost"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Code"] },
      detail: {
        summary: "An explorer for quantization runs on real datasets: scalar, binary, product and TurboQuant, with the code to rerun them.",
        facts: [
          fact("Result", "Results by method and dataset"),
          fact("Compared with", "Qdrant only"),
          fact("Dataset", "Several, small scale so far"),
          fact("Setup", "In the repository"),
          fact("Run by", "Qdrant"),
          fact("Date", "October 2026"),
        ],
        source: { label: "Open the explorer", href: "https://qdrant-labs.github.io/modern-quantization-bench" },
      },
    },
    {
      name: "Embedding Gemma 2",
      hero: { stat: "77x", label: "less vector RAM at 256 dimensions, keeping 94.5% of nDCG@10", caption: "Vector RAM, one cell each", chart: { kind: "waffle", total: 77, columns: 11, highlight: 1, highlightLabel: "1-bit, 256 dims, rescored", restLabel: "float32, full size: all 77" } },
      title: "Fit into 77x less vector RAM with 1-bit vectors and rescoring",
      meta: "Article · 10/26",
      href: "https://qdrant.tech/blog/embeddinggemma-2/",
      facets: { industry: ["Memory and cost"], comparison: ["Qdrant only"], source: ["Qdrant"], format: ["Article"] },
      detail: {
        summary: "Vector memory and retrieval quality for Embedding Gemma 2 in Qdrant with 1-bit TurboQuant, at full and reduced dimensions.",
        facts: [
          fact("Result", "256 dimensions with rescoring: 77x less vector RAM, 94.5% of nDCG@10 kept; 768 dimensions: 30x less, 99.0% kept"),
          fact("Compared with", "Exact search over full-size float32 vectors"),
          fact("Dataset", "BEIR SciFact, NFCorpus, ArguAna, SCIDOCS and FiQA, averaged"),
          fact("Setup", "Not stated"),
          fact("Run by", "Qdrant"),
          fact("Date", "October 6, 2026"),
        ],
        source: { label: "Read the post", href: "https://qdrant.tech/blog/embeddinggemma-2/" },
      },
    },
    {
      name: "Single node benchmarks",
      hero: { stat: "1.1 to 1.6x", label: "the requests per second of the next engine, at 0.95 precision (2024 versions)", caption: "RPS at 0.95 precision", chart: { kind: "hbars", better: "higher", note: "dbpedia-openai-1M", bars: [{ label: "Qdrant", value: 1261, display: "1,261", qdrant: true }, { label: "Weaviate", value: 1142, display: "1,142" }, { label: "Elasticsearch", value: 717, display: "717" }, { label: "Redis", value: 709, display: "709" }, { label: "Milvus", value: 219, display: "219" }] } },
      title: "At 0.95 precision on one node, Qdrant served 1.1 to 1.6x the requests per second of the next engine on four datasets (2024 engine versions)",
      meta: "Report · 6/24",
      href: "https://qdrant.tech/benchmarks/single-node-speed-benchmark/",
      facets: { industry: ["Speed and scale"], comparison: ["Other engines"], source: ["Qdrant"], format: ["Report"] },
      detail: {
        summary: "Qdrant, Elasticsearch, Milvus, Redis and Weaviate on the same single server, each at its best setting for a given precision: requests per second with 100 parallel clients, latency with one client, and indexing time. Redis had the lower single-client latency on two of the four datasets.",
        facts: [
          fact("Result", "At precision 0.95: 710 to 1,502 RPS, 1.1 to 1.6x the next engine; lowest single-client p95 latency on 2 of 4 datasets"),
          fact("Compared with", "Elasticsearch, Milvus, Redis, Weaviate (2024 versions)"),
          fact("Dataset", "dbpedia-openai-1M (1,536 dims), deep-image-96 (10M), gist-960 (1M), glove-100 (1.2M)"),
          fact("Setup", "Azure D8s v3 server (8 vCPU, 32 GiB), D8ls v5 client; engines in Docker capped at 25 GB; best of several HNSW settings per engine"),
          fact("Run by", "Qdrant"),
          fact("Date", "June 15, 2024 (first published August 23, 2022)"),
        ],
        source: { label: "Read the report", href: "https://qdrant.tech/benchmarks/single-node-speed-benchmark/" },
        note: "Engine versions from 2024. Figures from the published results file.",
      },
    },
  ] as DirectoryItem[],
}

// Open datasets and tooling, as a plain list (Neil, 2026-12-08: factual, like a Hugging Face listing, no strip of
// figures), datasets and tooling in two columns (Daniel, 2026-12-08). Each row links to its source, named last.
export const datasets = {
  header: {
    title: "Datasets and Tooling",
    description: "Open datasets with exact ground truth, and the harnesses behind the results on this page.",
  },
  items: [
    { tag: "Datasets", title: "Qdrant/FineWeb-10B", icon: "Database", href: "https://huggingface.co/datasets/Qdrant/FineWeb-10B", points: [{ text: "Text" }, { text: "10.07B dense + 10.07B sparse" }, { text: "gte-multilingual-base" }, { text: "Ground truth: dense, sparse, filtered" }, { text: "Hugging Face" }] },
    { tag: "Datasets", title: "Qdrant/PubMed-MV", icon: "BookOpen", href: "https://huggingface.co/datasets/Qdrant/PubMed-MV", points: [{ text: "Text" }, { text: "23.9M dense + sparse, 8.37B multi-vector tokens" }, { text: "BGE-M3" }, { text: "Ground truth: dense, sparse, multi-vector" }, { text: "Hugging Face" }] },
    { tag: "Datasets", title: "Coyo-Vector-Embeddings", icon: "Images", href: "https://huggingface.co/blog/Qdrant/fineweb-10b-release", points: [{ text: "Image and text" }, { text: "15.4M dense, 2048 dimensions" }, { text: "Qwen3-VL-Embedding-2B" }, { text: "Ground truth: dense" }, { text: "Release post" }] },
    { tag: "Tooling", title: "qdrant-labs/supernova", icon: "Orbit", href: "https://github.com/qdrant-labs/supernova", points: [{ text: "Embedding, brute-force ground truth, loading, load generation" }, { text: "Distributed runs at billion scale" }, { text: "GitHub" }] },
    { tag: "Tooling", title: "qdrant/vector-db-benchmark", icon: "Gauge", href: "https://github.com/qdrant/vector-db-benchmark", points: [{ text: "Load harness for approximate nearest neighbor runs" }, { text: "Every engine's configuration" }, { text: "GitHub" }] },
    { tag: "Tooling", title: "qdrant-labs/modern-quantization-bench", icon: "Layers", href: "https://github.com/qdrant-labs/modern-quantization-bench", points: [{ text: "Quantization runs on real datasets" }, { text: "CLI and explorer" }, { text: "GitHub" }] },
  ] as Feature[],
}

// The method lives in the FAQ (Neil and Daniel, 2026-12-08): there for readers who check, and for LLMs. Titled just
// "FAQ", and no section on the page has a kicker (Daniel, 2026-12-08).
export const benchmarksFaq = {
  header: { title: "FAQ" },
  items: [
    {
      question: "How are these benchmarks run?",
      answer:
        "On public datasets with real user queries, scored against human labels or exact ground truth; anything generated, like a price field, is stated. Speed is reported at a stated recall, the same for every engine. Each engine is tuned from its own documentation, and the configurations are published.",
    },
    {
      question: "What does every entry state?",
      answer:
        "The engine versions, the hardware, the dataset and the date. Where a result has limits, or another engine comes out ahead, the entry says so next to the result. A second engineer checks the configuration and every number before an entry is published.",
    },
    {
      question: "Are these benchmarks biased?",
      answer:
        "Probably, yes. We did our best to be objective, and we publish everything needed to check us: harness, configurations, raw results. If you find a flaw, open an issue and we will address it.",
    },
    {
      question: "How do I report a mistake?",
      answer:
        "Open an issue on the vector-db-benchmark repository with the result, what you think is wrong, and how you checked. We rerun it and publish the correction.",
    },
    {
      question: "Can I benchmark Qdrant on my own data?",
      answer:
        "Yes. The datasets and harnesses above are open: Supernova covers ground truth, loading and load generation, and vector-db-benchmark runs the searches. A step-by-step guide to benchmarking on your own data is in the works.",
    },
    {
      question: "Can I benchmark Qdrant myself and publish the results?",
      answer:
        "Yes. Qdrant is Apache 2.0 licensed with no benchmark restriction clause. You do not need our permission. If you publish a serious independent evaluation, tell us and we will consider adding it to the log.",
    },
    {
      question: "How do entries get on this page?",
      answer:
        "Any Qdrant team can submit an entry. It needs the version, hardware, dataset, a command to reproduce, raw data, and its limits. A second engineer reviews it before it is published. Third-party results are added with a link to the authors' own report.",
    },
  ],
}

export const closingCta = {
  title: "Benchmark Qdrant on your own data",
  description:
    "Every dataset and harness on this page is open. Start free on Qdrant Cloud and run your own queries, or download a dataset to test against.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } as Link,
  secondary: { label: "Download the datasets", href: "https://huggingface.co/datasets/Qdrant/FineWeb-10B" } as Link,
}

// ---------------------------------------------------------------------------------------------------------------
// The featured benchmark's report, as a page that reads like a paper (Neil, 2026-12-08): dense, text and tables
// first, small headline numbers, every result with its setup. Figures with an id get their chart from the page.

const fmt = (n: number) => n.toLocaleString("en-US")

export const report = {
  back: { label: "All benchmarks", href: "#featured" } as Link,
  title: "Filtered Vector Search on 10M Products: Qdrant 1.20.3 vs OpenSearch 3.10.1",
  authors: "Qdrant",
  date: "Run December 2 and 3, 2026 · Draft, internal",
  toc: [
    { id: "abstract", label: "Abstract" },
    { id: "results", label: "Headline results" },
    { id: "setup", label: "1. Setup" },
    { id: "filtered", label: "2. Filtered search" },
    { id: "throughput", label: "3. Throughput" },
    { id: "cost", label: "4. Cost and memory" },
    { id: "updates", label: "5. Price and stock updates" },
    { id: "quality", label: "6. Result quality" },
    { id: "indexing", label: "7. Indexing" },
    { id: "limits", label: "8. Limits" },
    { id: "reproduce", label: "9. Reproduce" },
  ],
  blocks: [
    { type: "h2", id: "abstract", text: "Abstract" },
    {
      type: "p",
      text: "We compare Qdrant 1.20.3 and OpenSearch 3.10.1 on product search over 10M Amazon products, with real shopping queries from Amazon ESCI. Both engines were tuned to 95% recall@10 against exact ground truth and run one at a time on the same 16 vCPU server. Across twelve filters, Qdrant's p99 latency stays between 4.8 and 17.2 ms, against 25 to 225 ms for OpenSearch. Qdrant serves 1,000 QPS with p99 latency under 150 ms, against 600 for OpenSearch, at 40% lower cost per 1,000 QPS. Hybrid search quality is a tie. OpenSearch's default index builds faster but tops out at 85% recall, and at 1,000 updates/s OpenSearch applies every update while Qdrant falls behind.",
    },
    { type: "h2", id: "results", text: "Headline results" },
    {
      type: "table",
      caption: "Table 1. Headline results at 95% recall@10.",
      head: ["Measure", "Qdrant 1.20.3", "OpenSearch 3.10.1"],
      rows: [
        ["p99 latency, slowest filter", "17.2 ms", "225.4 ms"],
        ["QPS with p99 latency under 150 ms", "1,000", "600"],
        ["Monthly cost per 1,000 QPS, p99 under 150 ms", "€276", "€460"],
        ["Time until a new price is searchable, p99, 200 updates/s", "0.4 s", "2.4 s"],
        ["RAM per million products", "4.2 GB", "5.4 GB"],
        ["Hybrid search nDCG@10, Amazon ESCI", "0.443", "0.441"],
      ],
    },
    { type: "h2", id: "setup", text: "1. Setup" },
    {
      type: "list",
      items: [
        "**Products:** 10M from Amazon Reviews 2023, with titles, brands, categories and prices.",
        "**Queries:** real US shopping queries from Amazon ESCI.",
        "**Embeddings:** bge-base-en-v1.5, 768 dimensions.",
        "**Server:** Hetzner CCX43, 16 dedicated vCPU, 64 GB RAM, NVMe, €276 a month. One engine at a time.",
        "**Index:** HNSW, one shard, full precision. Each engine tuned from its own documentation. Qdrant's speed tests use its throughput layout, one line of configuration; the update test uses its default layout.",
        "**Accuracy:** every query checked against exact brute-force results.",
      ],
    },
    { type: "h2", id: "filtered", text: "2. Filtered search" },
    {
      type: "p",
      text: "Twelve filters, from none to one that keeps about 0.001% of the catalog. Unfiltered, Qdrant's p99 latency is about 3x lower. With selective filters (deep categories, narrow price ranges) the gap grows to 12 to 23x. Qdrant adds HNSW links for each indexed payload value, so the graph stays connected under a filter; OpenSearch skips points that fail the filter and traverses further as selectivity rises.",
    },
    { type: "figure", id: "filter-chart", label: "p99 latency by filter", caption: "Figure 1. p99 latency by filter, log scale. Lower is better." },
    {
      type: "table",
      caption: "Table 2. p99 latency by filter, in ms.",
      head: ["Filter", "Catalog kept", "Qdrant", "OpenSearch"],
      rows: filterRows.map((r) => [r.filter, r.kept, String(r.qdrant), String(r.opensearch)]),
    },
    { type: "h2", id: "throughput", text: "3. Throughput" },
    {
      type: "p",
      text: "5,000 ESCI queries, most of them filtered, replayed at increasing target QPS. Qdrant holds p99 latency under 20 ms up to 600 QPS and under 100 ms at 1,000 QPS. OpenSearch starts at 110 to 130 ms p99 and saturates near 770 QPS.",
    },
    { type: "figure", id: "traffic-chart", label: "QPS vs p99 latency", caption: "Figure 2. p99 latency against target QPS, log scale. Hollow points: the engine served less than the target." },
    {
      type: "table",
      caption: "Table 3. Target QPS, QPS served, and p99 latency in ms.",
      head: ["Engine", "Target QPS", "QPS served", "p99 latency"],
      rows: trafficRows.map((r) => [r.engine, fmt(r.sent), fmt(r.served), String(r.p99)]),
    },
    { type: "h2", id: "cost", text: "4. Cost and memory" },
    {
      type: "table",
      caption: "Table 4. Cost on the test server's monthly price, and memory.",
      head: ["Measure", "Qdrant", "OpenSearch"],
      rows: [
        ["Monthly cost per 1,000 QPS, p99 under 150 ms", "€276", "€460"],
        ["Monthly cost per 1,000 QPS, p99 under 50 ms", "€460", "Not reachable"],
        ["RAM per million products", "4.2 GB", "5.4 GB"],
      ],
    },
    { type: "h2", id: "updates", text: "5. Price and stock updates" },
    {
      type: "table",
      caption: "Table 5. Search and freshness while prices and stock change.",
      head: ["Measure", "Qdrant", "OpenSearch"],
      rows: [
        ["p99 latency at 200 updates/s, before and during", "19 ms, then 107 ms", "110 ms, then 608 ms"],
        ["Time until a new price is searchable, p99, 200 updates/s", "0.4 s", "2.4 s"],
        ["At 1,000 updates/s", "Search stays at 114 ms p99, but only 255 of 1,000 updates/s are applied; some prices take minutes", "All updates applied; search slows to 2.8 s p99"],
      ],
    },
    { type: "h2", id: "quality", text: "6. Result quality" },
    { type: "p", text: "Hybrid search (dense plus keyword) on two labeled product search sets. The engines tie." },
    {
      type: "table",
      caption: "Table 6. Hybrid search nDCG@10.",
      head: ["Dataset", "Qdrant", "OpenSearch"],
      rows: [
        ["Wayfair WANDS", "0.765", "0.767"],
        ["Amazon ESCI", "0.443", "0.441"],
      ],
    },
    { type: "h2", id: "indexing", text: "7. Indexing" },
    {
      type: "table",
      caption: "Table 7. Index build and default settings.",
      head: ["Measure", "Qdrant", "OpenSearch"],
      rows: [
        ["Time to load and index 10M products at 95% recall", "1 h 42 min", "3 h 56 min (default: 1 h 14 min, but 85% recall at most)"],
        ["Unfiltered search with default settings", "About 55 ms", "25 to 50 ms"],
      ],
    },
    { type: "p", text: "With default settings, OpenSearch's unfiltered search is faster than Qdrant's default layout; the speed results above use Qdrant's throughput layout." },
    { type: "h2", id: "limits", text: "8. Limits" },
    {
      type: "list",
      items: [
        "One server and one shard; clusters and quantized indexes weren't tested.",
        "75% of prices and all stock levels were generated, so filters keep realistic shares of the catalog.",
        "OpenSearch's filter tests used 300 queries instead of 1,000, because its slow cases took too long.",
        "The speed tests use Qdrant's throughput layout; the update test uses its default layout.",
      ],
    },
    { type: "h2", id: "reproduce", text: "9. Reproduce" },
    { type: "p", text: "The harness, both engines' configurations and the raw results will be published with the report." },
  ] as ProseBlock[],
}
