// Proposal (PMM 2026-12-15): the ANN benchmarks report, kept and moved to the report style after the Head of Growth's review (Dec 15
// sync: one ANN page that the old single node, 2022 and filtered search pages redirect to). Dense, numbered sections,
// tables with captions, one figure. Figures come from the published results files (landing_page, static/benchmarks/):
// results-1-100-thread-2024-06-15.json, for each precision threshold each engine's best configuration on the measure,
// and filter-result-2023-02-03.json for the filtered search table.

import type { ProseBlock } from "./listings"
import type { Link } from "./site"

export const singleNodeHref = "#report/single-node"

// One engine's best configurations: [precision, requests per second], each faster than any more precise one.
export type FrontierSeries = { engine: string; qdrant: boolean; points: [number, number][] }

export const singleNodeFrontier: Record<string, FrontierSeries[]> = {
  "dbpedia-openai-1M": [
    { engine: "Qdrant", qdrant: true, points: [[0.9666, 1261], [0.9915, 1238], [0.9917, 1222], [0.9957, 1165], [0.9976, 1160], [0.9977, 1090], [0.9987, 798], [0.9989, 784], [0.999, 488], [0.999, 490], [0.9992, 331], [0.9992, 333], [0.9992, 337], [0.9995, 288], [0.9995, 329], [0.9995, 330], [0.9996, 147]] },
    { engine: "Weaviate", qdrant: false, points: [[0.9754, 1142], [0.989, 1058], [0.995, 845], [0.9979, 484], [0.9986, 196], [0.9986, 205], [0.9986, 357], [0.9994, 172]] },
    { engine: "Elasticsearch", qdrant: false, points: [[0.9846, 717], [0.9901, 713], [0.9934, 648], [0.9951, 545], [0.9958, 471], [0.9973, 422], [0.9981, 347], [0.9983, 298], [0.999, 258], [0.9994, 215]] },
    { engine: "Redis", qdrant: false, points: [[0.9445, 951], [0.9645, 709], [0.9752, 625], [0.9793, 579], [0.9815, 504], [0.9862, 434], [0.9885, 364], [0.9916, 337], [0.992, 263], [0.9947, 250], [0.9948, 208], [0.9969, 191], [0.997, 148], [0.9979, 141], [0.9987, 105], [0.9993, 78]] },
    { engine: "Milvus", qdrant: false, points: [[0.9973, 219], [0.9981, 154], [0.9993, 134], [0.9994, 117], [0.9994, 125], [0.9997, 81], [0.9997, 91], [0.9999, 32], [0.9999, 53]] },
  ],
  "deep-image-96": [
    { engine: "Qdrant", qdrant: true, points: [[0.8941, 1614], [0.9245, 1609], [0.9377, 1561], [0.9441, 1545], [0.9504, 1502], [0.9569, 1443], [0.9656, 1414], [0.9749, 1367], [0.9812, 1299], [0.9821, 1268], [0.988, 1169], [0.9881, 1040], [0.9883, 1012], [0.9918, 1010], [0.9947, 969], [0.9948, 840], [0.997, 838], [0.9971, 731], [0.9974, 692], [0.9976, 669], [0.9985, 572], [0.9985, 605], [0.9985, 650], [0.9992, 552], [0.9993, 286], [0.9993, 481], [0.9995, 235]] },
    { engine: "Weaviate", qdrant: false, points: [[0.9198, 2088], [0.9421, 1849], [0.9791, 1079], [0.9933, 820], [0.9968, 557], [0.9975, 348]] },
    { engine: "Elasticsearch", qdrant: false, points: [[0.8905, 1194], [0.9301, 1151], [0.9495, 1095], [0.9699, 895], [0.9807, 827], [0.9881, 641], [0.9935, 575]] },
    { engine: "Redis", qdrant: false, points: [[0.8471, 1217], [0.8796, 1108], [0.9016, 925], [0.9198, 872], [0.9269, 834], [0.9424, 755], [0.9434, 743], [0.9483, 720], [0.9516, 690], [0.9565, 638], [0.9671, 589], [0.9692, 523], [0.9791, 479], [0.9829, 454], [0.9848, 404], [0.9902, 365], [0.9933, 285], [0.9952, 268], [0.9953, 239], [0.9974, 193]] },
    { engine: "Milvus", qdrant: false, points: [[0.9896, 581], [0.9945, 538], [0.9957, 471], [0.9966, 389], [0.9974, 382], [0.9985, 353], [0.9988, 303], [0.999, 299], [0.9994, 238], [0.9996, 217], [0.9997, 182], [0.9997, 185], [0.9998, 144]] },
  ],
  "gist-960": [
    { engine: "Qdrant", qdrant: true, points: [[0.8283, 1212], [0.8641, 1179], [0.8718, 1115], [0.9071, 1034], [0.9144, 831], [0.9382, 828], [0.9427, 825], [0.9448, 763], [0.9654, 710], [0.9678, 631], [0.9775, 562], [0.9782, 546], [0.979, 534], [0.9797, 480], [0.989, 443], [0.9898, 404], [0.9928, 360], [0.9935, 353], [0.9967, 281], [0.9969, 252]] },
    { engine: "Weaviate", qdrant: false, points: [[0.8044, 1319], [0.8447, 1124], [0.927, 792], [0.97, 496], [0.9831, 349], [0.9883, 157]] },
    { engine: "Elasticsearch", qdrant: false, points: [[0.8034, 621], [0.851, 606], [0.8811, 562], [0.8918, 440], [0.926, 419], [0.9458, 383], [0.9463, 308], [0.9659, 275], [0.9775, 260], [0.9788, 238]] },
    { engine: "Redis", qdrant: false, points: [[0.8046, 438], [0.8316, 418], [0.8451, 376], [0.871, 348], [0.877, 328], [0.9081, 278], [0.9275, 228], [0.9461, 206], [0.9655, 160], [0.9705, 130], [0.981, 118], [0.9884, 55], [0.9884, 94]] },
    { engine: "Milvus", qdrant: false, points: [[0.9423, 316], [0.9634, 282], [0.9776, 249], [0.9832, 244], [0.9864, 183], [0.9954, 153], [0.9975, 93], [0.9979, 92], [0.9987, 91], [0.999, 76]] },
  ],
  "glove-100": [
    { engine: "Qdrant", qdrant: true, points: [[0.8046, 2264], [0.8119, 2220], [0.8159, 2163], [0.8402, 2000], [0.8499, 1853], [0.8618, 1719], [0.8775, 1639], [0.8915, 1531], [0.9062, 1396], [0.9274, 1148], [0.9317, 1050], [0.9374, 996], [0.945, 967], [0.9529, 873], [0.9557, 830], [0.9561, 731], [0.9672, 705], [0.9682, 699], [0.969, 698], [0.9721, 621], [0.984, 507]] },
    { engine: "Weaviate", qdrant: false, points: [[0.8698, 1053], [0.9253, 653], [0.933, 487], [0.95, 467], [0.9525, 410], [0.9675, 372]] },
    { engine: "Elasticsearch", qdrant: false, points: [[0.8146, 1328], [0.8301, 1276], [0.8477, 1153], [0.8526, 1034], [0.8747, 1015], [0.88, 924], [0.8952, 889], [0.9105, 783], [0.9338, 672], [0.9425, 567], [0.9542, 487], [0.971, 417]] },
    { engine: "Redis", qdrant: false, points: [[0.8041, 912], [0.8114, 885], [0.8299, 766], [0.8398, 741], [0.859, 647], [0.8698, 578], [0.878, 560], [0.906, 449], [0.925, 380], [0.9251, 333], [0.9332, 325], [0.9525, 258], [0.9674, 216]] },
    { engine: "Milvus", qdrant: false, points: [[0.8482, 1640], [0.8543, 1502], [0.9046, 1158], [0.9072, 577], [0.9139, 539], [0.9524, 537], [0.9581, 307], [0.9601, 275], [0.9731, 246], [0.9926, 140]] },
  ],
}

// The featured section's bar charts (proposal, PMM 2026-12-15): Tables 3 and 5 of the report, per dataset, in the
// report's engine order. Mean latency in ms with one client, and upload and indexing time in minutes, each at the best
// configuration that reaches precision 0.95.
export type EngineValues = { engine: string; value: number }[]
const engines = ["Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"]
const row = (values: number[]): EngineValues => values.map((value, i) => ({ engine: engines[i] ?? "", value }))

export const singleNodeLatency: Record<string, EngineValues> = {
  "dbpedia-openai-1M": row([1.64, 6.2, 9.27, 1.93, 13.84]),
  "deep-image-96": row([3.12, 9.79, 8.33, 2.57, 7.47]),
  "gist-960": row([5.36, 21.51, 20.63, 7.48, 8.78]),
  "glove-100": row([7.12, 16.2, 15.07, 5.18, 10.82]),
}

export const singleNodeIndexing: Record<string, EngineValues> = {
  "dbpedia-openai-1M": row([7.5, 13.9, 73.1, 36.5, 1.2]),
  "deep-image-96": row([11.0, 13.9, 308.4, 106.3, 15.1]),
  "gist-960": row([6.3, 13.9, 122.8, 101.9, 7.9]),
  "glove-100": row([9.5, 13.9, 96.5, 61.9, 3.7]),
}

export const singleNodeReport = {
  back: { label: "All benchmarks", href: "#log" } as Link,
  title: "ANN Benchmarks: Single Node Speed and Filtered Search",
  authors: "Qdrant",
  date: "Single node run June 15, 2024 · Filtered search run February 13, 2023 · First published August 23, 2022",
  toc: [
    { id: "abstract", label: "Abstract" },
    { id: "results", label: "Headline results" },
    { id: "setup", label: "1. Setup" },
    { id: "datasets", label: "2. Datasets" },
    { id: "throughput", label: "3. Throughput" },
    { id: "latency", label: "4. Latency" },
    { id: "indexing", label: "5. Indexing" },
    { id: "limits", label: "6. Limits" },
    { id: "filtered", label: "7. Filtered search, 2023" },
    { id: "earlier", label: "8. Earlier runs" },
    { id: "reproduce", label: "9. Reproduce" },
  ],
  blocks: [
    { type: "h2", id: "abstract", text: "Abstract" },
    { type: "p", text: "We compare five search engines, Qdrant, Elasticsearch, Milvus, Redis, and Weaviate, on approximate nearest neighbor search on one server. Each engine ran several configurations on four datasets, and for each precision we report the best configuration: requests per second with 100 parallel clients, latency with one client, and the time to upload and index the data. At a precision of 0.95, Qdrant served the most requests per second on all four datasets, 1.1 to 1.6x the next engine. Redis had the lowest single-client latency on two of the four datasets, and Milvus indexed fastest on two. The runs used engine versions from June 2024, and every engine has shipped releases since. Section 7 adds our 2023 filtered search run on 11 datasets." },
    { type: "h2", id: "results", text: "Headline results" },
    { type: "table", caption: "Table 1. Requests per second at precision 0.95 or higher, 100 parallel clients, best configuration per engine.", head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"], rows: [["dbpedia-openai-1M", "1,261", "1,142", "717", "709", "219"], ["deep-image-96", "1,502", "1,079", "895", "690", "581"], ["gist-960", "710", "496", "275", "160", "282"], ["glove-100", "873", "467", "487", "258", "537"]] },
    { type: "h2", id: "setup", text: "1. Setup" },
    { type: "list", items: ["Server: 8 vCPU, 32 GiB memory, 64 GiB storage (Azure Standard D8s v3).", "Client: 8 vCPU, 16 GiB memory, 64 GiB storage (Azure Standard D8ls v5), on a separate machine.", "Each engine ran in Docker with memory capped at 25 GB, about three times what the largest dataset needs for vectors and index (1M x 1,536 dimensions x 4 bytes x 1.5 is about 8.6 GB).", "The Python client uploads the data, waits for indexing to finish, then searches with 1 or 100 parallel clients.", "Each engine ran several index and search configurations, such as HNSW m, ef_construct, and search ef. For each precision threshold we keep the configuration that does best on the measure.", "Engine versions were current as of June 15, 2024. Every configuration is in the benchmark repository."] },
    { type: "h2", id: "datasets", text: "2. Datasets" },
    { type: "table", caption: "Table 2. Datasets.", head: ["Dataset", "Vectors", "Dimensions", "Distance"], rows: [["dbpedia-openai-1M", "1M", "1,536", "Cosine"], ["deep-image-96", "10M", "96", "Cosine"], ["gist-960", "1M", "960", "Euclidean"], ["glove-100", "1.2M", "100", "Cosine"]] },
    { type: "p", text: "Only dbpedia-openai-1M uses embeddings from a neural text embedding model (OpenAI text-embedding-ada-002). The other three are older, low-dimensional sets from image descriptors and word vectors; we keep them because most published benchmarks use them, so results can be compared." },
    { type: "h2", id: "throughput", text: "3. Throughput" },
    { type: "p", text: "ANN search trades precision for speed, so two results can only be compared at similar precision. Figure 1 plots, for each engine, the best requests per second it reached at each precision, with 100 parallel clients. Up and to the right is better." },
    { type: "figure", id: "frontier-chart", label: "Figure 1", caption: "Figure 1. Requests per second against precision, 100 parallel clients. Each line joins an engine's best configurations: no other configuration of that engine is both faster and more precise.", alt: "Four line charts, one per dataset, of requests per second against precision for five engines." },
    { type: "p", text: "At precision 0.95, Qdrant's line is the highest on every dataset. Above it Qdrant mostly stays highest, though the order near precision 1.0 varies, and on glove-100 only Milvus passes 0.99. Below 0.95 the order changes on some datasets: on deep-image-96 Weaviate reaches 2,088 requests per second at precision 0.92, and on glove-100 Milvus passes Elasticsearch and Weaviate. Above 0.99, most engines' configurations don't reach the threshold on gist-960 and glove-100, or crashed under the 25 GB limit." },
    { type: "h2", id: "latency", text: "4. Latency" },
    { type: "p", text: "With one client, latency measures how fast a single request returns, which matters more than throughput for real-time applications." },
    { type: "table", caption: "Table 3. Mean latency in ms at precision 0.95 or higher, one client, best configuration per engine.", head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"], rows: [["dbpedia-openai-1M", "1.64", "6.20", "9.27", "1.93", "13.84"], ["deep-image-96", "3.12", "9.79", "8.33", "2.57", "7.47"], ["gist-960", "5.36", "21.51", "20.63", "7.48", "8.78"], ["glove-100", "7.12", "16.20", "15.07", "5.18", "10.82"]] },
    { type: "table", caption: "Table 4. p95 latency in ms at precision 0.95 or higher, one client, best configuration per engine.", head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"], rows: [["dbpedia-openai-1M", "1.86", "8.52", "10.52", "2.51", "20.29"], ["deep-image-96", "3.77", "12.15", "10.22", "3.17", "9.25"], ["gist-960", "6.81", "29.73", "26.27", "9.80", "11.03"], ["glove-100", "9.26", "21.48", "20.00", "6.62", "15.95"]] },
    { type: "p", text: "Qdrant had the lowest latency on dbpedia-openai-1M and gist-960, and Redis on deep-image-96 and glove-100. Redis's latency rises quickly as parallel requests grow, and part of its single-client speed comes from its own protocol." },
    { type: "h2", id: "indexing", text: "5. Indexing" },
    { type: "table", caption: "Table 5. Upload and indexing time in minutes, the fastest configuration that reaches precision 0.95.", head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"], rows: [["dbpedia-openai-1M", "7.5", "13.9*", "73.1", "36.5", "1.2"], ["deep-image-96", "11.0", "13.9*", "308.4", "106.3", "15.1"], ["gist-960", "6.3", "13.9*", "122.8", "101.9", "7.9"], ["glove-100", "9.5", "13.9*", "96.5", "61.9", "3.7"]] },
    { type: "p", text: "Milvus indexed fastest on dbpedia-openai-1M and glove-100, and Qdrant on deep-image-96 and gist-960. Elasticsearch was the slowest on every dataset: 5.1 hours for the 10M vectors of deep-image-96, against 11 minutes for Qdrant." },
    { type: "note", text: "* The results file records the same 837 seconds for Weaviate on all four datasets, for several configurations, which looks like a recording error. Read Weaviate's indexing times with caution." },
    { type: "h2", id: "limits", text: "6. Limits" },
    { type: "list", items: ["Engine versions are from June 2024. All five engines have shipped releases since, so the numbers describe that point in time.", "Three of the four datasets use old, low-dimensional vectors that few applications use today.", "One server size and a 25 GB memory cap. Some configurations crashed under the cap, which is why some engines have fewer points at high precision.", "Search in sections 1 to 5 is unfiltered. Filtered search behaves differently; see section 7.", "Each engine ran several configurations, but its own team may know settings that do better."] },
    { type: "h2", id: "filtered", text: "7. Filtered search, 2023" },
    { type: "p", text: "In February 2023 we ran the same five engines on filtered search: each query comes with a condition on the payload, such as a keyword, a number range, or a geo radius, and only matching points count as results. The 11 datasets come from the Filtered ANN Benchmark Datasets, built like the ann-benchmarks sets but with payloads and filters. Engine versions are from February 2023, and each engine ran one configuration per dataset." },
    { type: "table", caption: "Table 6. Filtered search, 2023: precision and requests per second for each engine's run with the filter applied (precision · RPS).", head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"], rows: [["keyword-100", "1.00 · 2,287", "1.00 · 1,135", "1.00 · 560", "0.83 · 10", "1.00 · 20"], ["keyword-2048", "1.00 · 790", "1.00 · 254", "Not run", "1.00 · 830", "1.00 · 47"], ["int-100", "1.00 · 1,260", "1.00 · 403", "1.00 · 223", "1.00 · 171", "0.95 · 25"], ["int-2048", "0.97 · 795", "1.00 · 251", "Not run", "1.00 · 449", "Not run"], ["range-100", "0.44 · 1,119", "Not run", "0.32 · 66", "0.32 · 5", "0.60 · 121"], ["range-2048", "0.55 · 769", "Not run", "Not run", "1.00 · 16", "0.79 · 88"], ["geo-radius-100", "1.00 · 180", "0.22 · 173", "1.00 · 140", "0.83 · 9", "Not run"], ["geo-radius-2048", "1.00 · 732", "0.67 · 138", "Not run", "0.95 · 134", "Not run"], ["100-kw-small-vocab", "0.60 · 628", "0.57 · 283", "1.00 · 21", "0.65 · 46", "0.76 · 71"], ["h-and-m-2048", "0.90 · 573", "0.95 · 171", "Not run", "0.48 · 209", "1.00 · 66"], ["arxiv-titles-384", "0.91 · 1,200", "1.00 · 6", "0.44 · 90", "0.50 · 209", "1.00 · 12"]] },
    { type: "p", text: "Compare cells at similar precision: a fast result at low precision means the engine missed many of the filter's matches. In this run Qdrant's precision was low on range-100 (0.44), range-2048 (0.55), and 100-kw-small-vocab (0.60)." },
    { type: "h2", id: "earlier", text: "8. Earlier runs" },
    { type: "p", text: "The first single node run, from August 2022, used the same harness on older engine versions. Its raw results stay available in result-2022-08-10.json; the 2024 run in sections 1 to 5 replaces it." },
    { type: "h2", id: "reproduce", text: "9. Reproduce" },
    { type: "p", text: "The harness, every engine's configuration, and the scripts are in github.com/qdrant/vector-db-benchmark, and the filtered datasets are in github.com/qdrant/ann-filtering-benchmark-datasets. The raw results behind every table and figure are in the published results files: results-1-100-thread-2024-06-15.json for the single node run and filter-result-2023-02-03.json for filtered search. If you find a mistake or a better configuration, open an issue or a pull request on the repository." },
  ] as ProseBlock[],
}
