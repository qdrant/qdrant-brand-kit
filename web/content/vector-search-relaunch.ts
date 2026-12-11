// DRAFT, not site copy: the Vector Search Engine page (/qdrant-vector-database/) for the relaunch, for review only
// (PMM, 2026-12-04). Remocked after the Dec 4 thread (Neil, Daniel, Meina): the first draft repeated the home page,
// so this one goes deeper on features and the single binary and shows the retrieval research Qdrant ships, for an
// innovation-first position. The home page owns the general case (Consideration); this page is for the reader
// checking whether the engine holds up (Evaluation), so the how-it-works cards, Deploy, and Stats are cut. All copy
// here is UNREVIEWED. Facts: docs installation (Rust, a binary executable), the Vector Space Day 2026 recap (one open
// source binary from managed cloud to Qdrant Edge), release notes 1.15 to 1.20.1 with dates from GitHub releases,
// the TurboQuant article, the MMR docs, and the PiPNN blog post (Nov 27, 2026).

import { deployChooser, type Feature } from "./sections"
import type { CaseStudy } from "./conversion"
import type { Link } from "./site"

// A release on the research timeline. main's changelog section is the feed alone (design lead, 2026-12-05), so the
// type lives here and the page shows the timeline as the feature grid's index rows.
type Release = { version: string; date: string; title?: string; changes: { kind: string; text: string }[]; links: Link[] }


// Dec 10 (Meina): Serverless joins the row after Managed Cloud, in the Jan 4 launch terms Daniel set ("Early Access",
// "same Query API"), from the Serverless page's own line (content/serverless.ts). Swap in Daniel's copy when it lands.
const serverlessPoint = {
  label: "Serverless (Early Access):",
  text: "Create a collection, load vectors, and search on the same Query API, while Qdrant plans the capacity and scaling.",
}

export const vectorHero = {
  title: "The Vector Search Engine That Ships Retrieval Research",
  description:
    "Qdrant is one open source engine, written in Rust and compiled to a single binary, that runs from Qdrant Cloud to your own servers to Qdrant Edge. New retrieval methods land in that engine every release.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
  note: { text: "Building now?", link: { label: "Read the Quickstart", href: "/documentation/quickstart/" } },
}

// The hero's visual: the docs' two commands to run the engine (content/platform.ts installCommand).
export const runCommands = "docker pull qdrant/qdrant\ndocker run -p 6333:6333 -p 6334:6334 qdrant/qdrant"

// Research shipped in the engine, newest first. Versions and dates from github.com/qdrant/qdrant/releases.
export const research = {
  title: "Ship New Retrieval Research Into Production",
  description: "Each release brings a method from research into the engine, behind the same API on every deployment.",
  action: { label: "All Releases on GitHub", href: "https://github.com/qdrant/qdrant/releases" },
  items: [
    { version: "v1.20.1", date: "2026-11-13", title: "PiPNN Index Builds (Preview)", changes: [{ kind: "Research", text: "Build the HNSW graph 5 to 8 times faster at equal or slightly higher recall@10, behind a feature flag." }], links: [{ label: "Read the PiPNN Results", href: "/blog/pipnn-faster-index-builds/" }] },
    { version: "v1.20.0", date: "2026-10-22", title: "TurboQuant Datatypes", changes: [{ kind: "Research", text: "Store vectors as `turbo8` or `turbo16` datatypes." }], links: [{ label: "Read the 1.20 Release", href: "/blog/qdrant-1.20.x/" }] },
    { version: "v1.18.0", date: "2026-05-11", title: "TurboQuant", changes: [{ kind: "Research", text: "Compress vectors with a rotation-based method from Google Research, extended to work on real production embeddings." }], links: [{ label: "Read About TurboQuant", href: "/articles/turboquant-quantization/" }] },
    { version: "v1.17.0", date: "2026-02-20", title: "Relevance Feedback Query", changes: [{ kind: "Research", text: "Feed relevance signals back into retrieval with a vector index-native relevance feedback query." }], links: [{ label: "Use Relevance Feedback", href: "/documentation/tutorials-search-engineering/using-relevance-feedback/" }] },
    { version: "v1.16.0", date: "2025-11-17", title: "ACORN", changes: [{ kind: "Research", text: "Keep filtered search accurate when several filters with weak selectivity combine." }], links: [{ label: "Read the 1.16 Release", href: "/blog/qdrant-1.16.x/" }] },
    { version: "v1.15.0", date: "2025-07-18", title: "Maximal Marginal Relevance", changes: [{ kind: "Research", text: "Diversify results with MMR, set by one diversity parameter from relevance (0.0) to diversity (1.0)." }], links: [{ label: "Diversify Results With MMR", href: "/blog/mmr-diversity-aware-reranking/" }] },
  ] as Release[],
}

// The stages the home page's rows link to ("on the Engine Page"), one level deeper, plus index builds.
export const engineTabs = {
  title: "Go Deeper on Each Stage of Retrieval",
  description: "Pick a stage, or let the tabs walk you through them. Flip any visual between the concept and results in action.",
  items: [
    // (lint, Dec 10): "weak filters" → the docs' word, strict → /documentation/search-design/vector-search-filtering/
    { title: "One-Stage Filtering Across Any Metadata", text: "Qdrant adds filter-aware edges to the HNSW graph for every indexed payload field, and ACORN keeps results accurate when several strict filters combine.", link: { label: "Learn More About Filtering", href: "/documentation/search/filtering/" } },
    { title: "Combine Keyword and Semantic Search", text: "Score BM25 directly on a full-text index, and fuse sparse and dense results by rank or score.", link: { label: "Learn More About Hybrid Search", href: "/documentation/search/hybrid-queries/" } },
    // (lint, Dec 10): image and text embeddings are named vectors, not multivectors → /documentation/manage-data/vectors/#multivectors
    { title: "Maximize Recall With Multivectors", text: "Store ColBERT token vectors per point, and score each document on its best-matching parts.", link: { label: "Learn More About Multivectors", href: "/documentation/manage-data/vectors/#multivectors" } },
    { title: "Diversify and Rerank Top Results", text: "Set MMR's diversity from 0.0 to 1.0 to trade relevance for variety, and boost scores with formulas over payload fields.", link: { label: "Learn More About Relevance", href: "/documentation/search/search-relevance/" } },
    { title: "Pick the Bit Depth for Each Collection", text: "TurboQuant rotates each vector, then rounds it to the bits you pick, from `bits8` down to `bits1`, with `bits4` by default.", link: { label: "Learn More About Quantization", href: "/documentation/manage-data/quantization/" } },
    { title: "Build Indexes 5 to 8 Times Faster", text: "PiPNN builds the same HNSW graph from small overlapping groups of points, at equal or slightly higher recall@10. Try it in 1.20.1 behind a feature flag.", link: { label: "Learn More About PiPNN", href: "/articles/faster-indexing-at-scale-with-pipnn/" } },
  ] as Feature[],
}

// From the home draft's Builders section (Dec 3: the API tools move to a more fitting page).
export const vectorBuilders = {
  title: "Build With the API and Tools You Know",
  description: "Use REST, gRPC, or the official clients, explore data in the Web UI, and create embeddings in Qdrant Cloud.",
  items: [
    { title: "Use the API in Your Language", text: "Call Qdrant over REST or gRPC, or with an official client such as Python or TypeScript.", link: { label: "Explore the API Docs", href: "https://api.qdrant.tech/api-reference" } },
    { title: "Explore Your Data in the Web UI", text: "Browse collections, run vector and filter queries, and inspect results in a visual interface.", link: { label: "Read the Web UI Docs", href: "/documentation/web-ui/" } },
    { title: "Create Embeddings in Qdrant Cloud", text: "Generate text and image embeddings inside your Qdrant Cloud cluster.", link: { label: "Read About Cloud Inference", href: "/cloud-inference/" } },
  ] as Feature[],
}

export const vectorCta = {
  title: "Run Your First Vector Search",
  description: "Create a free cluster on Qdrant Cloud.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Read the Quickstart", href: "/documentation/cloud-quickstart/" },
}

// Two more versions for the Dec 9 1:1 with Daniel (PMM, 2026-12-09), for search practitioners. All copy UNREVIEWED.
// Pillars: the three messaging pillars, each a section built from the stages above and the Deploy options.
export const pillarsHero = {
  ...vectorHero,
  title: "Fast, Accurate Vector Search on Any Deployment",
  description:
    "Qdrant is an open source vector search engine for teams that tune speed, accuracy, and cost. The same engine, written in Rust, runs on Qdrant Cloud, your own servers, and Qdrant Edge.",
}
export const pillars = {
  speed: { kicker: "Speed", title: "Keep Search and Index Builds Fast as Data Grows", description: "Filter during the search, store vectors at the bit depth you pick, and build indexes 5 to 8 times faster with PiPNN (preview).", stages: [0, 4, 5] },
  accuracy: { kicker: "Accuracy", title: "Tune Relevance at Every Stage of Retrieval", description: "Combine keyword and semantic search, score documents on their best-matching parts, and rerank the top results.", stages: [1, 2, 3] },
  deployment: { kicker: "Deployment Flexibility" },
}

// Timeline: search teams, agents, agent harnesses (PMM, 2026-12-09, second draft after the pmm-toolkit chain). The
// headlines speak to the reader's team at each stage. Where each stage's need comes from: the FPO customer evidence
// primers for vector-search-engine (teams on keyword search adding vectors to the same pipeline) and agentic-ai
// (each retrieval hop adding latency in an agent loop), as patterns only, no account named. Facts: the docs (BM25 on a
// full-text index, fusion by rank or score, filtering during the search, relevance feedback, MMR), the Bayer case
// study (its deep agents are "far hungrier for search" than its earlier systems), and the agent skills catalog
// (skills.qdrant.tech). The stages carry no years: none is sourced yet.
// Terms (read 2026-12-09): a harness is the runtime around the model, and skills are one of its extension surfaces
// (Barbaste et al., "Harness Engineering", arXiv 2609.00006, July 2026: nine of the eleven coding agents it studies
// support SKILL.md skills).
export const timelineHero = {
  ...vectorHero,
  title: "Vector Search That Keeps Up With Your Team as It Moves From Search to Agents",
  description:
    "Search teams came to Qdrant to add meaning to keyword search. Agent teams came when every retrieval hop started to count. Now coding agents load Qdrant's skills to deploy and tune the engine.",
}
export const eras = {
  title: "Find Your Team on the Path From Search to Agent Harnesses",
  description: "Each stage asks more of retrieval. Start at the stage your team is in.",
  // The body of the timeline version follows the stages: the engine's retrieval tabs grouped under the stage that asks
  // for them (indexes into engineTabs.items). The harness stage has no section of its own yet: the page has no visual
  // of the agent skills.
  sections: [
    { kicker: "Then: Search Teams", title: "Bring Semantic Results Into Your Keyword Search and Filter During the Search", description: "Combine keyword and semantic search, and filter across any metadata during the search.", stages: [1, 0] },
    { kicker: "Now: Agents", title: "Tune Relevance and Memory for the Searches Your Agents Run", description: "Rerank and diversify the top results, score documents on their best-matching parts, and store vectors at the bit depth you pick.", stages: [3, 2, 4] },
  ],
  steps: [
    { label: "Then: Search Teams", icon: "Search", title: "Add Meaning to the Keyword Search You Already Run", text: "Teams running keyword search wanted semantic results in the same pipeline. Score BM25 on a full-text index, fuse it with dense results by rank or score, and filter during the search.", link: { label: "Read the Hybrid Search Docs", href: "/documentation/search/hybrid-queries/" } },
    { label: "Now: Agents", icon: "Bot", title: "Keep Every Retrieval Hop Fast and On Target for Your Agents", text: "An agent searches many times for one task, and each hop adds to the wait. Bayer found its deep agents far hungrier for search than its earlier systems. Steer each call with hybrid queries, relevance feedback, and MMR.", link: { label: "Read the Bayer Story", href: "/blog/case-study-bayer/" } },
    { label: "Next: Agent Harnesses", icon: "SquareTerminal", title: "Let Your Coding Agent Deploy and Tune Qdrant With Agent Skills", text: "A harness is the runtime around the model: its loop, its tools, and its memory. Claude Code and Codex are harnesses, and skills are how you extend one. Load Qdrant's agent skills, and the agent learns to deploy, tune, and scale the engine.", link: { label: "Browse the Agent Skills", href: "https://skills.qdrant.tech/" } },
  ],
}

// Blended, v2 (PMM, 2026-12-10, after the review with Neil and Daniel): an explainer of how the engine works, for
// search practitioners and the generalist leaders above them (a VP of engineering or AI). Order (Daniel, Neil agreed):
// the composable H1, the problem (search comes in every shape and size, and semantic search strains at scale), why
// Qdrant is built this way (from the ground up in Rust, filterable HNSW), how the engine works (HNSW, then filtering),
// each building block one level deeper than the home rows (the second-order question: how it works and what to tune),
// the research Qdrant brings into the engine (innovation-first: each method names where it comes from, no dates, no
// "first" or "only"), results, then deployment near the end. The migration link moves to the site nav (Neil).
// Facts, all from the docs connector (2026-12-10): "developed ground up in Rust" (blog/what-is-vector-similarity);
// "We developed an adaptation of HNSW, filterable HNSW" (articles/dedicated-vector-search); pre-filtering "breaks too
// many links in the HNSW graph" and a filter can match "too few for post-filtering to return anything"
// (documentation/search-patterns/vector-search-filtering, blog/pre-filtering-vs-post-filtering); the query planner
// estimates filter cardinality; RRF combines lists by rank, DBSF by each list's average score and spread
// (articles/how-to-tune-hybrid-search); MaxSim sums each query token's best match (articles/late-interaction-models);
// formulas that boost payload matches, read stored scores, and decay by recency (blog/rethink-reranking); rescoring
// and oversampling (documentation/manage-data/quantization). Bayer from its published case study. UNREVIEWED.
export const blendHero = {
  ...vectorHero,
  title: "The Composable Vector Search Engine",  // Daniel (PR #72, 2026-12-10); Neil: "the message of the whole page"
  // Dec 10, 3pm review (Neil): state the retrieval problem, then composable; "closest meaning to a query" is out.
  // Neil and Daniel: vector-first, for any kind of information. The second sentence stays short ("leave it for now").
  description:
    "Every app and agent has to retrieve the right data for each question it asks. Qdrant is vector-first and composable: combine its building blocks into the retrieval each question needs.",
  note: { text: "New to vector search?", link: { label: "Use Qdrant's Quickstart", href: "/documentation/cloud-quickstart/" } },
}

// Dec 10, 3pm review: Neil's title, word for word. "Each data question has a different need" (users and agents ask
// different questions); less pitch. One viewport: the six shapes on the home page's hexagon, one line each, in turn.
export const searchShapes = {
  tag: "Search Workloads",
  title: "Search Comes in Every Shape and Size",
  description:
    "Users and agents ask their data different kinds of questions, and each kind has a different retrieval need. Qdrant is vector-first because vectors can carry all of them: sparse vectors for keywords, dense vectors for meaning, and multimodal vectors for images and text.",
  // The "why vectors" beat (Neil and Daniel, Dec 10, 3pm: why vector-first, without explaining embedding models).
  link: { label: "Read What a Vector Database Is", href: "/articles/what-is-a-vector-database/" },
  items: [
    // (lint, Dec 10): model id casing "Qdrant/bm25" → "qdrant/bm25", as in the docs' Query API requests → /documentation/inference/inference-bm25/
    { icon: "Type", title: "Keyword Search", text: "Match exact terms, such as product codes, names, and error messages.", query: ['"using": "title-bm25"', '"query": { "text": "ERR-4417", "model": "qdrant/bm25" }'] },
    { icon: "Sparkles", title: "Semantic Search", text: "Match meaning, so a search for running shoes also finds trail sneakers.", query: ['"query": { "text": "running shoes", "model": "mixedbread-ai/mxbai-embed-large-v1" }'] },
    { icon: "Images", title: "Multimodal Search", text: "Search images and text together, so a text description can find a product photo.", query: ['"using": "image"', '"query": { "text": "red leather boots", "model": "qdrant/clip-vit-b-32-text" }'] },
    { icon: "Filter", title: "Filtered Search", text: "Narrow results by price, date, location, tenant, or any other metadata.", query: ['"filter": { "must": [{ "key": "price", "range": { "lte": 100 } }] }'] },
    // (lint, Dec 10): "mmr" alone is not a valid query; it sits beside "nearest" → /documentation/search/search-relevance/
    { icon: "ArrowDownWideNarrow", title: "Reranked Search", text: "Order the top results by business rules, freshness, or variety.", query: ['"query": { "nearest": [0.2, 0.1, 0.9],', '"mmr": { "diversity": 0.5, "candidates_limit": 100 } }'] },
    { icon: "Bot", title: "Agentic Search", text: "Run many searches for one task, each shaped by the step before it.", query: ['POST /collections/{name}/points/query/batch'] },
  ] as (Feature & { query: string[] })[],
}

// (proposal, Meina, Dec 10): the home hero's hexagon, axes = search types, presets = Vector Space Day keynote use cases
// (the "same primitive, pushed further" slide; its fourth, retrieval at the edge, is where it runs, not a search mix).
// Each value is how much the use case leans on that search type, in the order of searchShapes.items.
// ponytail: values are illustrative emphasis, not measured; the config lines are real Query API lines from the docs:
// agentic memory, a tenant filter (manage-data/multitenancy) and the batch query API (search/search); retrieval that
// learns, the relevance feedback query (search/search-relevance); truly multimodal, a text query against the image
// vector through Cloud Inference (embeddings/qdrant-cloud-inference).
export const searchShapeUseCases = {
  axes: searchShapes.items.map((s) => s.title.split(" ")[0]!),
  presets: [
    { name: "Agentic Memory", values: [0.5, 0.9, 0.3, 0.92, 0.4, 0.96], config: ['"filter": { "must": [{ "key": "group_id", "match": { "value": "user_1" } }] }', "POST /collections/{name}/points/query/batch"] },
    { name: "Retrieval That Learns", values: [0.4, 0.86, 0.32, 0.45, 0.96, 0.6], config: ['"relevance_feedback": { "target": [0.1, 0.9, 0.23, ...] }', '"feedback": [{ "example": 111, "score": 0.68 }]'] },
    { name: "Truly Multimodal", values: [0.3, 0.8, 0.96, 0.5, 0.55, 0.4], config: ['"using": "image"', '"query": { "text": "red leather boots",', '"model": "qdrant/clip-vit-b-32-text" }'] },
  ],
}

// Dec 10, 3pm review (Neil): "from scratch at every layer", "we built Qdrant the hard way because it matters", its own
// storage layer (RocksDB, then Gridstore); HNSW as "a graph index", the visual carries how it works. Facts: the Vector
// Space Day 2026 recap (Rust core, in-house storage layer), the Gridstore article and the 1.13 release (RocksDB first,
// Gridstore for payloads and sparse vectors since 1.13), manage-data/indexing. The storage row's visual is the layer stack
// from the Vector Space Day keynote (proposal). Dec 10 docs recheck (GTM toolsuite, ask_docs_facts): filterable HNSW is
// Qdrant's own adaptation of HNSW (articles/dedicated-vector-search); GPU indexing is "built entirely in-house" and runs
// through Vulkan on NVIDIA, AMD or Intel GPUs when self-hosted, and on AWS only in Managed Cloud (1.13 release;
// ops-configuration/running-with-gpu; cloud/create-cluster). TurboQuant (1.18, datatypes in 1.20) is a Google Research
// algorithm Qdrant ships with its own extensions (articles/turboquant-quantization); PiPNN (1.20.1) is shown in the research
// section below. Headings lead with a noun, not an action verb (Neil, Dec 10; overrides the house imperative rule on this page).
export const engineCore = {
  title: "Qdrant Is Built From Scratch at Every Layer",
  description:
    "Qdrant builds each layer of its engine itself, from the Query API at the top to the Rust core at the bottom. Pick a layer to see what it does and where to read more.",
}

// (Meina, Dec 10): one viewport per layer like the cloud page's stack; Neil Dec 10 3pm: from scratch at every layer.
// Tabs follow LAYERS in visuals/home-relaunch.tsx, top to bottom; `title` must match a layer's name (it lights the stack).
// Facts: search/hybrid-queries (prefetch, RRF and DBSF fusion, formulas), search/search-relevance (MMR); search/search
// "Query Planning" and search-design/vector-search-filtering (cardinality from payload indexes, per segment);
// manage-data/indexing, articles/dedicated-vector-search, ops-configuration/running-with-gpu, cloud/create-cluster
// ("AWS only"); articles/gridstore-key-value-storage (RocksDB compaction caused random latency spikes, Gridstore since
// 1.13), articles/turboquant-quantization, ops-configuration/memory-tiers; installation ("written in Rust and can be
// compiled into a binary executable"), articles/why-rust (now blog/why-rust: no garbage collector), the Qdrant Edge launch
// post (the same engine as an embedded, in-process library), blog/vector-space-day-2026-recap.
export const engineLayers = [
  { title: "Query", heading: "Queries built in stages.", text: "A Query API call nests prefetches, each with its own vector and filter, then fuses their results with RRF or DBSF, rescores them with a formula, or diversifies them with MMR. The search features further down all run through it.", link: { label: "Learn More About the Query API", href: "/documentation/search/hybrid-queries/" }, links: [{ label: "Read the Universal Query Release Notes", href: "/blog/qdrant-1.10.x/" }] },
  { title: "Execution", heading: "A search plan for every segment.", text: "For a filtered query, the query planner estimates from the payload indexes how many points match, segment by segment. When few match, it scores them straight from the payload index; when many match, it walks the filterable HNSW graph and skips points that fail the filter.", link: { label: "Learn More About Query Planning", href: "/documentation/search/search/#query-planning" }, links: [{ label: "Read the Filtering Guide", href: "/documentation/search-design/vector-search-filtering/" }] },
  { title: "Indexes", heading: "Filterable HNSW, built on CPUs or GPUs.", text: "Dense vectors are indexed with HNSW, a graph in layers that keeps search fast as the data grows, which Qdrant adapts to filters; sparse vectors get an exact index of their own, similar to an inverted index. Qdrant's own GPU indexing builds the HNSW graph through Vulkan on NVIDIA, AMD or Intel GPUs when you self-host; on Qdrant Cloud, GPU indexing runs on AWS.", link: { label: "Learn More About Indexing", href: "/documentation/manage-data/indexing/" }, links: [{ label: "Learn More About GPU Indexing", href: "/documentation/ops-configuration/running-with-gpu/" }, { label: "Read the Filterable HNSW Article", href: "/articles/filtrable-hnsw/" }] },
  { title: "Storage", heading: "Gridstore, TurboQuant and memory tiers.", text: "Since 1.13, payloads and sparse vectors live in Gridstore, Qdrant's own key-value store, in place of RocksDB, whose compaction caused random latency spikes. TurboQuant compresses vectors, and memory tiers set what stays in RAM, such as quantized vectors pinned in RAM with the originals cold on disk.", link: { label: "Learn More About Memory Tiers", href: "/documentation/ops-configuration/memory-tiers/" }, links: [{ label: "Read the Gridstore Article", href: "/articles/gridstore-key-value-storage/" }, { label: "Read the TurboQuant Article", href: "/articles/turboquant-quantization/" }] },
  { title: "Rust Core", heading: "An engine written in Rust.", text: "Rust gives memory safety and control without a garbage collector. The same Qdrant engine compiles into a server binary and, as Qdrant Edge, into a library that runs inside your application.", link: { label: "Learn More About Qdrant Edge", href: "/documentation/edge/" }, links: [{ label: "Read Why Qdrant Chose Rust", href: "/blog/why-rust/" }, { label: "Read the Vector Space Day 2026 Recap", href: "/blog/vector-space-day-2026-recap/" }] },
]

// Dec 10, 3pm review (Neil): hybrid, filtered search, score boosting and MMR are built on the HNSW core; the longest
// section, as tabs in one viewport (the cloud page's tab pattern). Multivectors stay as the last tab. The customer
// line left this section: proof sits toward the bottom (Neil, Dec 10). Facts as in the header note above, plus
// documentation/search/search-relevance (formulas, decay) and the 1.15 release (MMR).
export const buildingBlocks = {
  title: "Search Features Built on the Graph Index",
  description:
    "The Query API mixes these features from one query to the next, so an agent can recompose its search at every step.",
  // (lint, Dec 10): "each feature works on the same index" was wrong for hybrid: sparse vectors and BM25 use their own index → /documentation/manage-data/indexing/
  items: [
    { id: "hybrid-search", tag: "Hybrid Search", title: "Meaning Added to Keyword Search", text: "Keyword search matches words. Dense vector search matches meaning. Hybrid search runs both: a keyword search, with sparse vectors or BM25, beside a dense vector search, and Qdrant fuses the results into one ranking.", link: { label: "Learn More About Hybrid Search", href: "/documentation/search/hybrid-queries/" }, links: [{ label: "Read the Hybrid Search Guide", href: "/documentation/search-tuning/hybrid-search/" }] },
    // (lint, Dec 10): hybrid tab, "Vector search" → "Dense vector search" (keyword search runs on sparse vectors too); /articles/hybrid-search/ redirects → /documentation/search-tuning/hybrid-search/
    { id: "filtering", tag: "Filtered Search", title: "Filters Inside the Graph Walk", text: "Qdrant's filterable HNSW adds links between points that share a metadata value, so a filtered search still has a connected graph to walk to its nearest matches.", link: { label: "Learn More About Filtering", href: "/documentation/search/filtering/" }, links: [{ label: "Read the Filtering Guide", href: "/documentation/search-design/vector-search-filtering/" }] },
    // (lint, Dec 10): /articles/vector-search-filtering/ redirects → /documentation/search-design/vector-search-filtering/
    { id: "score-boosting", tag: "Score Boosting", title: "Business Rules in the Score", text: "Write a formula into the query that boosts payload matches, reads stored scores such as ratings, and decays by recency.", link: { label: "Learn More About Score Boosting", href: "/documentation/search/search-relevance/" }, links: [{ label: "Read Rethink Reranking", href: "/blog/rethink-reranking/" }] },
    { id: "mmr", tag: "MMR", title: "Variety in the Top Results", text: "Maximal Marginal Relevance trades some relevance for variety, so the top results show more than one kind of match.", link: { label: "Learn More About MMR", href: "/documentation/search/search-relevance/" }, links: [{ label: "Read the MMR Release Notes", href: "/blog/qdrant-1.15.x/" }] },
    { id: "multivectors", tag: "Multivectors", title: "Documents Scored on Their Best-Matching Parts", text: "Store several same-shaped vectors per point, such as the token vectors a ColBERT model outputs for one text. Qdrant then scores each document on the parts that match the query best.", link: { label: "Learn More About Multivectors", href: "/documentation/manage-data/vectors/#multivectors" }, links: [{ label: "Read the Late Interaction Article", href: "/articles/late-interaction-models/" }] },
    // (lint, Dec 10): multivectors tab, image and text embeddings are named vectors; multivectors are same-shaped (late interaction) → /documentation/manage-data/vectors/#multivectors
  ] as Feature[],
}

// Dec 10, 3pm review (Neil): deployment back as its own section, for platform engineers (sharding, multi-AZ,
// multitenancy; Serverless as early access). Reverses the 11am fold into the engine section. Daniel's title and the
// chooser's approved copy, word for word (content/sections.ts, deployChooser); Open Source stays off the page (Neil,
// Dec 10). Facts: scaling/distributed_deployment (shards, replicas, Cloud rebalancing), cloud-premium (multi-AZ),
// deploy-and-scale/multitenant-search (payload partitioning in one collection).
export const blendDeploy = {
  title: "Built for Platform Engineers",
  description:
    "Qdrant shards and replicates each collection across nodes, and many tenants can share one collection, partitioned by payload. On the Premium tier, a multi-AZ cluster stays available if a zone goes down.",
  rows: [
    { id: "deploy", tag: "Where It Runs", title: deployChooser.title, text: deployChooser.description, points: deployChooser.items.filter((d) => d.title !== "Open Source Engine").flatMap((d) => [{ label: `${d.title}:`, text: d.text }, ...(d.title.includes("Managed") ? [serverlessPoint] : [])]), link: { label: "Learn More About Deployment Options", href: "/documentation/deploy-intro/" }, links: [{ label: "Read the Multitenancy Guide", href: "/documentation/deploy-and-scale/multitenant-search/" }, { label: "Learn More About Multi-AZ Clusters", href: "/documentation/cloud-premium/#multi-az-clusters" }] },
    // (lint, Dec 10): /articles/multitenancy/ redirects → /documentation/deploy-and-scale/multitenant-search/; the Premium multi-AZ line had no source on the linked pages → /documentation/cloud-premium/#multi-az-clusters
  ] as Feature[],
}

// The request and its scoring formula for the score-boosting tab: the shape from documentation/search/search-relevance.
export const boostCode = `{
  "prefetch": { "query": [0.2, 0.8, 0.1, 0.4], "limit": 50 },
  "query": {
    "formula": {
      "sum": [
        "$score",
        { "max": [0.0, { "min": [1.0, "rating"] }] }
      ]
    }
  }
}`

// Results (Daniel, Dec 10: "why us"): the Hybrid Cloud cards, each with a published case study (content/hybrid-cloud.ts).
// Results for a generalist VP (PMM, 2026-12-10): one business outcome per card (revenue, productivity, cost), verbatim
// from each case study. Customer proof gate, 2026-12-10: Tripadvisor (paid, contract, 5 live clusters, queried
// 2026-12-09; SFDC Customer, green), Bayer (paid, contract, 12 live clusters, Hybrid Cloud so no query time; SFDC
// Customer, yellow, renewal in Ops Review), Lyzr (paid, 3 live clusters, paid and queried 2026-12-09/10; SFDC Partner).
// FAZ passed the gate too but its case study has no business outcome, only scale and latency, so it left the cards.
export const blendResults = {
  title: "Results From Teams Running Qdrant",  // evidence, not a pitch (Neil, Dec 10: "marketed to")
  items: [
    { company: "Tripadvisor", logo: "tripadvisor", metric: "2-3x", metricLabel: "Revenue From Travelers Who Plan With AI", text: "Tripadvisor's AI trip planning runs on Qdrant over billions of reviews and images. Travelers who use it bring 2 to 3 times the revenue of travelers on the classic interface.", category: "Travel Planning", link: { label: "Read the Tripadvisor Case Study", href: "/blog/case-study-tripadvisor/" } },
    { company: "Bayer", logo: "bayer", metric: "20%", metricLabel: "Efficiency Gain Across 116,000 Employees", text: "Bayer's AI platform grounds its answers in Qdrant hybrid search. Bayer's surveys credit a large part of the gain to those grounded answers.", category: "Employee AI Platform", link: { label: "Read the Bayer Case Study", href: "/blog/case-study-bayer/" } },
    { company: "Lyzr", logo: "lyzr", metric: "30%", metricLabel: "Lower Infrastructure Cost", text: "Lyzr moved its agent platform to Qdrant and lowered infrastructure costs by about 30%, with queries more than 90% faster for over 100 concurrent agents.", category: "AI Agent Platform", link: { label: "Read the Lyzr Case Study", href: "/blog/case-study-lyzr/" } },
  ] as CaseStudy[],
}

// The request behind each Blended tab, first face of its visual (PMM, 2026-12-10): the page shows the Query API, so it
// stops repeating the home page's concept diagrams. Shapes from the docs (hybrid-queries, vectors, the 1.15 MMR
// release, quantization), shortened vectors.
export const queryCode = {
  hybrid: `{
  "prefetch": [
    { "query": { "indices": [1, 42], "values": [0.22, 0.8] },
      "using": "sparse", "limit": 20 },
    { "query": [0.01, 0.45, 0.67, 0.12],
      "using": "dense", "limit": 20 }
  ],
  "query": { "fusion": "rrf" },
  "limit": 10
}`,
  multivector: `{
  "query": [
    [0.1, 0.2, 0.3],
    [0.2, 0.1, 0.4],
    [0.8, 0.9, 0.1]
  ],
  "using": "colbert",
  "limit": 10
}`,
  mmr: `{
  "query": {
    "nearest": [0.01, 0.45, 0.67, 0.12],
    "mmr": { "diversity": 0.5, "candidates_limit": 100 }
  },
  "limit": 10
}`,
  turbo: `{
  "vectors": { "size": 768, "distance": "Cosine" },
  "quantization_config": {
    "turbo": { "bits": "bits4", "memory": "pinned" }
  }
}`,
}

// Research forward, then customers, then get started (Neil, Dec 10, 3pm). Each figure is verbatim from the linked
// Qdrant page, with its conditions; none is rounded. Neil's list also named Gridstore (in the engine section above)
// and "query cutting" (not yet identified). ACORN is a published method Qdrant ships, not Qdrant's own research.
export const blendResearch = {
  title: "Research Shipped Into the Engine",
  description: "Qdrant brings methods from research into the engine and publishes the benchmark or article behind each one.",
  action: { label: "All Releases on GitHub", href: "https://github.com/qdrant/qdrant/releases" },
  rows: [
    { id: "quantization", tag: "Compression", title: "TurboQuant Compression up to 32x", text: "Qdrant's TurboQuant extends a rotation-based method from Google Research to production embeddings: it rotates each vector, then rounds it to the bits you pick. At 4 bits it compresses vectors 8x at recall and speed similar to scalar quantization, and at 32x on the Quora dataset with Cohere embeddings, rescored 1-bit TurboQuant reaches 0.98 recall, against 0.94 for binary quantization.", link: { label: "Read the TurboQuant Article", href: "/articles/turboquant-quantization/" }, links: [{ label: "Learn More About Quantization", href: "/documentation/manage-data/quantization/" }, { label: "Read the Vector Quantization Article", href: "/articles/vector-quantization-guide/" }] },
    // (lint, Dec 10): 0.98 vs 0.94 had no conditions and no link; it is the guide's Quora/Cohere rescored run (Recall@10, v1.20.0) → /articles/vector-quantization-guide/
    { id: "index-building", tag: "Index Building", title: "Faster Index Builds With PiPNN", text: "PiPNN builds the same HNSW graph from small overlapping groups of points. On a Ryzen 5 9600X, it built an index segment of about 1 million vectors in 16.2 s, against 84.0 s for the default HNSW builder, at equal or slightly higher recall@10. PiPNN is experimental, behind a feature flag in Qdrant 1.20.1.", link: { label: "Read the PiPNN Article", href: "/articles/faster-indexing-at-scale-with-pipnn/" } },
    // (lint, Dec 10): "in preview" → experimental, behind a feature flag; machine added; link was the blog post → /articles/faster-indexing-at-scale-with-pipnn/
    // More research (Neil, Dec 10: point to the technical articles). Facts: the 1.17 release and relevance feedback
    // tutorial, the miniCOIL docs, documentation/search-patterns/vector-search-filtering (ACORN).
    // (PMM, Dec 10): research items as rows like Compression and PiPNN, each with its own visual; code in researchCode.
    { id: "relevance-feedback", tag: "Relevance Feedback", title: "Relevance Feedback Query", text: "A vector index-native way to fold feedback on the first results back into retrieval, so the next results come back more relevant (Qdrant 1.17).", link: { label: "Read the Article", href: "/articles/relevance-feedback/" } },
    { id: "minicoil", tag: "Sparse Retrieval", title: "miniCOIL", text: "An open-source sparse neural retrieval model that ranks keyword matches by what the keywords mean in context.", link: { label: "Read the Article", href: "/articles/minicoil/" } },
    { id: "acorn", tag: "Filtering", title: "ACORN", text: "When a filter removes a node's neighbors, the search also checks the neighbors' neighbors, which lifts quality when two or more strict filters combine (Qdrant 1.16).", link: { label: "Read the Article", href: "/articles/filtered-vector-search-acorn/" } },
    // (lint, Dec 10): "weak filters" → the docs' word, strict → /documentation/search-design/vector-search-filtering/
  ] as Feature[],
}

// The Code face of each research row added Dec 10 (PMM: research items as rows like Compression and PiPNN).
// relevanceFeedback: documentation/search/search-relevance/ (Relevance Feedback), shortened target vector.
// minicoil: documentation/fastembed/fastembed-minicoil/ (Retrieve with miniCOIL), the docs' own query; miniCOIL runs
// through FastEmbed, so the docs show it in Python, not as a REST request (the docs' `query` variable inlined).
// acorn: documentation/search-design/vector-search-filtering/ (the ACORN request on online_store), verbatim.
export const researchCode = {
  relevanceFeedback: `{
  "query": {
    "relevance_feedback": {
      "target": [0.1, 0.9, 0.23, 0.5],
      "feedback": [
        { "example": 111, "score": 0.68 },
        { "example": 222, "score": 0.72 },
        { "example": 333, "score": 0.61 }
      ],
      "strategy": {
        "naive": { "a": 0.12, "b": 0.43, "c": 0.03 }
      }
    }
  }
}`,
  minicoil: `client.query_points(
    collection_name="{minicoil_collection_name}",
    query=models.Document(
        text="Vectors in Medicine",
        model="Qdrant/minicoil-v1"
    ),
    using="minicoil",
    limit=1
)`,
  acorn: `{
  "query": [0.2, 0.1, 0.9, 0.7],
  "filter": {
    "must": [
      { "key": "category", "match": { "value": "laptop" } },
      { "key": "price", "range": { "lte": 1000 } }
    ]
  },
  "params": {
    "acorn": { "enable": true, "max_selectivity": 0.4 }
  },
  "limit": 3
}`,
}

// Security and governance came off this page (Neil, Dec 10, 3pm: "maybe don't need security and governance on here").

// Headings without a leading verb on the blended version (Neil, Dec 10, 3pm); the other versions keep theirs.
export const blendBuilderTitles = ["The API in Your Language", "Your Data in the Web UI", "Embeddings Created in Qdrant Cloud"]
export const blendCta = { ...vectorCta, title: "A Free Cluster for Your First Vector Search" }

export const blendBuilders = {
  title: "Qdrant Works With the API, the Tools, and the Coding Agent You Know",  // no leading verb (Neil, Dec 10)
  description: "In Claude Code or Codex, load Qdrant's agent skills so your agent can deploy, tune, and scale the engine.",
  action: { label: "Browse the Agent Skills", href: "https://skills.qdrant.tech/" },
}
