// DRAFT, not site copy: the Vector Search Engine page (/qdrant-vector-database/) for the relaunch, for review only
// (PMM, 2026-12-04). Remocked after the Dec 4 thread (Neil, Daniel, Meina): the first draft repeated the home page,
// so this one goes deeper on features and the single binary and shows the retrieval research Qdrant ships, for an
// innovation-first position. The home page owns the general case (Consideration); this page is for the reader
// checking whether the engine holds up (Evaluation), so the how-it-works cards, Deploy, and Stats are cut. All copy
// here is UNREVIEWED. Facts: docs installation (Rust, a binary executable), the Vector Space Day 2026 recap (one open
// source binary from managed cloud to Qdrant Edge), release notes 1.15 to 1.20.1 with dates from GitHub releases,
// the TurboQuant article, the MMR docs, and the PiPNN blog post (Nov 27, 2026).

import type { Feature } from "./sections"
import type { CaseStudy } from "./conversion"
import type { Link } from "./site"
import { relaunchHero } from "./home-relaunch"

// A release on the research timeline. main's changelog section is the feed alone (design lead, 2026-12-05), so the
// type lives here and the page shows the timeline as the feature grid's index rows.
type Release = { version: string; date: string; title?: string; changes: { kind: string; text: string }[]; links: Link[] }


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
    "Applications and agents must retrieve the right data.\nQdrant is vector-first and composable: combine its building blocks into the retrieval each question needs.",
  // (Neil, Dec 11): "apps" reads as consumer apps ("it sounds like consumer apps"), so "applications"; the quickstart note under Start Free comes out
  // ("we could take this out"), so the hero keeps one link. Meina keeps the hero CTA.
  // (Daniel, Dec 11): the problem on its own line, the answer on the next; "for each question" said once (line-edits 6).
  // (copy pass, Dec 10): Talk to Our Team dropped, one CTA in the hero (sellucation rule 2, Neil's "one quiet CTA");
  // note label to the standard quickstart shape (sellucation rule 11, Daniel: standard labels).
  secondary: undefined,
  note: undefined,  // (Neil, Dec 11, 00:00:00): "applications", not "apps"; the quickstart note out ("we could take this out")
}

// Dec 10, 3pm review: Neil's title, word for word. "Each data question has a different need" (users and agents ask
// different questions); less pitch. One viewport: the workload radial (searchShapeUseCases below). The items' text and
// query lines aren't shown on this page.
export const searchShapes = {
  tag: "Search Workloads",
  title: "Search Comes in Every Shape and Size",
  description:
    "Users and agents ask their data different kinds of questions. Each kind needs its own retrieval. Qdrant is vector-first because vectors cover every kind: sparse vectors for keywords, dense vectors for meaning, and multimodal vectors for images and text.",
  // The "why vectors" beat (Neil and Daniel, Dec 10, 3pm: why vector-first, without explaining embedding models).
  // (copy pass, Dec 10): label to the Article shape (gaps review; sellucation rule 11).
  link: { label: "Read the Vector Database Article", href: "/articles/what-is-a-vector-database/" },
  items: [
    // (lint, Dec 10): model id casing "Qdrant/bm25" → "qdrant/bm25", as in the docs' Query API requests → /documentation/inference/inference-bm25/
    { icon: "Type", title: "Keyword Search", text: "Match exact terms, such as product codes, names, and error messages.", query: ['"using": "title-bm25"', '"query": { "text": "ERR-4417", "model": "qdrant/bm25" }'] },
    { icon: "Sparkles", title: "Semantic Search", text: "Match meaning, so a search for running shoes also finds trail sneakers.", query: ['"query": { "text": "running shoes", "model": "mixedbread-ai/mxbai-embed-large-v1" }'] },
    { icon: "Images", title: "Multimodal Search", text: "Search images and text together, so a text description can find a product photo.", query: ['"using": "image"', '"query": { "text": "red leather boots", "model": "qdrant/clip-vit-b-32-text" }'] },
    { icon: "Filter", title: "Filtered Search", text: "Narrow results by price, date, location, tenant, or any other metadata.", query: ['"filter": { "must": [{ "key": "price", "range": { "lte": 100 } }] }'] },
    // (lint, Dec 10): "mmr" alone is not a valid query; it sits beside "nearest" → /documentation/search/search-relevance/
    { icon: "ArrowDownWideNarrow", title: "Reranked Search", text: "Order the top results by business rules, freshness, or variety.", query: ['"query": { "nearest": [0.2, 0.1, 0.9],', '"mmr": { "diversity": 0.5, "candidates_limit": 100 } }'] },
    // (Meina, Dec 10): batch query swapped for relevance feedback, the one request feature Qdrant ties to agent retrieval
    // (blog/2025-recap, "Advanced Agent Retrieval"): "Use any feedback model to assign a relevance score to the top X search
    // results" and it "distills signals from current search results into the next retrieval iteration" → /documentation/search/search-relevance/
    { icon: "Bot", title: "Agentic Search", text: "Score the top results with any model, and feed those scores into the next search.", query: ['"query": { "relevance_feedback": { "target": [0.1, …],', '"feedback": [{ "example": 111, "score": 0.68 }, …] } }'] },
  ] as (Feature & { query: string[] })[],
}

// (Meina, Dec 10): the home hero's hexagon, on its axes (Accuracy, Latency, Throughput, Cost, Footprint, Freshness, as in
// the Vector Space Day 2026 keynote's "Every Workload Wants Something Different"), with the keynote's six workloads as the
// "Tune for" presets, names verbatim and in the slide's reading order. Values: read off the slide's radar charts,
// rounded to .35 / .75 / 1 and put in the home axis order. Illustrative, not measured; no caption (Meina, Dec 10). A measured
// version is parked for Neil and Daniel. Config: the features each workload's Query API request uses, from the docs
// (checked Dec 10): bm25 prefetch → /documentation/inference/inference-bm25/; rrf, multi-stage and full-vector rescoring
// → /documentation/search/hybrid-queries/; filter → /documentation/search/filtering/; recommend →
// /documentation/search/explore/; relevance_feedback → /documentation/search/search-relevance/#relevance-feedback (tied
// to agents by blog/2025-recap, "Advanced Agent Retrieval"); CLIP text into the image vector →
// /documentation/embeddings/qdrant-cloud-inference/.
export const searchShapeUseCases = {
  axes: ["Accuracy", "Latency", "Throughput", "Cost", "Footprint", "Freshness"],
  presets: [
    { name: "RAG & Assistants", values: [1, 0.75, 0.35, 0.35, 0.35, 0.75], config: ['"prefetch": [{ "using": "bm25", … }, { "using": "text", … }]', '"query": [[0.1, 0.2, …], [0.2, 0.1, …]],', '"using": "colbert"'] },
    { name: "Product Search", values: [0.75, 1, 1, 0.75, 0.35, 0.75], config: ['"prefetch": [{ "using": "bm25", … }, { "using": "text", … }]', '"query": { "rrf": {} },', '"filter": { "must": { "key": "brand", "match": … } }'] },
    { name: "Recommendations", values: [0.75, 0.75, 1, 0.75, 0.75, 1], config: ['"query": { "recommend": {', '"positive": [100, 231], "negative": [718] } },', '"filter": { "must": { "key": "city", "match": … } }'] },
    // (copy pass, Dec 10, gaps review): Agent Memory swapped from relevance feedback to the docs' memory pattern:
    // articles/agentic-rag ("apply a recency boost at query time with decay functions"; store a tenant field, index it,
    // filter on it), formula shape from search/search-relevance (exp_decay on a datetime_key). Values unchanged.
    { name: "Agent Memory", values: [0.75, 1, 0.75, 0.35, 0.35, 1], config: ['"query": { "formula": { "sum": ["$score", { "exp_decay": {', '"x": { "datetime_key": "update_time" }, … } }] } },', '"filter": { "must": { "key": "user_id", "match": … } }'] },
    { name: "Multimodal Similarity", values: [1, 0.75, 0.75, 0.75, 1, 0.35], config: ['"query": { "text": "red leather boots",', '"model": "qdrant/clip-vit-b-32-text" },', '"using": "image"'] },
    { name: "Large-scale Archive", values: [0.75, 0.35, 1, 1, 1, 0.35], config: ['"prefetch": { "using": "mrl_byte", "limit": 1000, … },', '"query": [0.01, 0.299, 0.45, …],', '"using": "full"'] },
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
// (full copy pass, Dec 10, pmm-toolkit "Page that teaches and sells"): description's "Pick a layer…" sentence cut (review-lens 1).
// (Meina, Dec 11, linear-flow on the headings, audited with pmm-toolkit): Neil's "built from scratch" heading kept
// (headings-and-tables 6); the subline links back to the shapes section (linear-flow 15).
export const engineCore = {
  // (Neil, Dec 11): the heading picks up from the shapes section, built for search; one link per layer, to its guide.
  // (Neil, Dec 11 Slack): "Replace 'Qdrant is built for Search…' with 'We build search…' (it flows better)": heading
  // now "We Build Search From the Ground Up". Subline "builds" → "writes" so "build" is said once (line-edits 7);
  // "developed ground up in Rust" (blog/what-is-vector-similarity).
  title: "We Build Search From the Ground Up",
  description:
    "To serve every shape of search, Qdrant writes each layer of its engine itself, from the Query API at the top to the Rust core at the bottom.",
  // (Neil, Dec 11 Slack): "show an arrow up (or down) with something that explains the layers are not just a list, but
  // increasing abstraction": the stack's axis label, an indigo arrow from Rust Core up to Query (feature-tabs `axis`, proposal).
  axis: "More Abstraction",
}

// The engine's layers, top to bottom: each one's Lucide icon, name and detail line. Here, not in the client module
// that draws them (visuals/home-relaunch.tsx, EngineLayers), so the section registry can read them on the server.
export const LAYERS = [
  { icon: "Braces", name: "Query", detail: "Query API: prefetch, fusion, formulas, MMR" },
  { icon: "Workflow", name: "Execution", detail: "Planner picks the search path by filter cardinality" },
  { icon: "Network", name: "Indexes", detail: "Filterable HNSW, GPU indexing, sparse vectors, multivectors" },
  { icon: "HardDrive", name: "Storage", detail: "TurboQuant, Gridstore, memory tiers" },
  { icon: "Cpu", name: "Rust Core", detail: "The engine, written in Rust" },
]

// (Meina, Dec 10): one viewport per layer like the cloud page's stack; Neil Dec 10 3pm: from scratch at every layer.
// Rows of FeatureTabs' "stack" layout, top to bottom as LAYERS; `title` must match a layer's name (its icon and detail line).
// Facts: search/hybrid-queries (prefetch, RRF and DBSF fusion, formulas), search/search-relevance (MMR); search/search
// "Query Planning" and search-design/vector-search-filtering (cardinality from payload indexes, per segment);
// manage-data/indexing, articles/dedicated-vector-search, ops-configuration/running-with-gpu, cloud/create-cluster
// ("AWS only"); articles/gridstore-key-value-storage (RocksDB compaction caused random latency spikes, Gridstore since
// 1.13), articles/turboquant-quantization, ops-configuration/memory-tiers; installation ("written in Rust and can be
// compiled into a binary executable"), articles/why-rust (now blog/why-rust: no garbage collector), the Qdrant Edge launch
// post (the same engine as an embedded, in-process library), blog/vector-space-day-2026-recap.
// (copy pass, Dec 10): Query layer was too dense for Neil's newcomer reader; prefetch defined in a clause ("a prefetch
// runs a search and passes its candidates to the main query", search-tuning/hybrid-search) and fusion said as what it
// does, by rank or by normalized score (DBSF "normalizes scores based on their statistical distribution",
// faq/qdrant-fundamentals); the RRF and DBSF names live in the Hybrid tab. Execution's second link relabeled, since the
// Filtered Search tab carries "Read the Filtering Guide" (sellucation rule 11). Layer headings to Title Case, no
// periods (house rule). Indexes: active voice, and the HNSW explanation left to the HNSW tab (one home per idea); the
// layer now says what Qdrant adds, filterable HNSW's extra links (articles/dedicated-vector-search, blog/filtered-vector-search-acorn).
// Rust Core: "without a garbage collector" → "full control over memory, which keeps Qdrant's memory use low"
// (additive-framing; articles/why-rust: "complete control over stack and heap", "keep memory profile low").
// Storage first sentence split, Execution verb and object brought together, Oxford comma (CLARITY chain).
// (full copy pass, Dec 10): Query, Execution, Indexes, Storage, Rust Core to imperative or Qdrant as subject (imperative-voice);
// Execution "skips points that fail" → "keeps only the points that pass" (additive-framing), payload defined once (write-clearly);
// Storage heading "Gridstore, TurboQuant, and Memory Tiers" → noun-led gain (headings-and-tables 1, 8; tag and detail line keep the names);
// Indexes' extra-links mechanism left to the Filtered Search tab (linear-flow 4); "pinned/cold" said plainly (write-clearly).
// (Meina, Dec 10, approved): Storage heading names Gridstore, after Neil's Gridstore slide.
// (follow-up copy pass, Dec 10): Storage heading "Gridstore Storage Sized…" → "Storage Built on Gridstore and Sized…"
// (headings-and-tables 4: one parse, Gridstore kept per Meina's ask; drops the doubled "Storage").
// (Meina, Dec 11, line-edits 1.0.0): Storage in the order TurboQuant, Gridstore, memory tiers (Meina, Dec 11), in the
// stack's detail line too; Gridstore and RocksDB as one causal sentence (articles/gridstore-key-value-storage: "Its architecture required compaction
// (uses LSMT), which caused random latency spikes"); "Since 1.13" cut (no release dating); MMR and HNSW defined at first
// use; the Vector Space Day recap link cut from Rust Core (evergreen, sellucation 13). Layer headings to feature plus
// gain, the HNSW tabs' shape (line-edits 4, headings-and-tables 1, sellucation 8); tags stay the LAYERS names; Storage keeps
// "Gridstore" (Meina, Dec 10) with the gain first; Execution after Daniel's "autotune" idea (Meina, Dec 11): "autotune" is
// out (the planner routes, it tunes no settings); "best" from course/essentials/day-2/filterable-hnsw ("automatically selects
// the optimal strategy based on filter selectivity, available indexes, and segment characteristics"), best of its four paths; Rust Core gain from articles/why-rust ("keep memory profile low").
// (Neil, Dec 11 review, applied): Query goes a notch higher, MMR left to its tab, REST and gRPC out, the closing line
// cut; Execution leads with the planner; Indexes says "on GPUs" without vendors, sparse keeps its own index (docs: sparse
// search "does not use the HNSW graph"; multivectors left out: the docs say MaxSim "cannot directly use HNSW"); Storage
// names no method ("TurboQuant supports 4x to 32x compression", manage-data/quantization) and drops the RocksDB clause,
// which moves to the Gridstore research row. One link per layer (Neil: "stick with guides").
// (Neil, Dec 11, 00:11:54): "target three to four lines" per layer; each text trimmed to about 45 words.
export const engineLayers = [
  // (Neil, Dec 11, 00:03:23): Query layer has "too much detail"; MMR waits for its tab; "several prefetched searches"
  { title: "Query", heading: "The Query API Shapes Retrieval to Each Question", text: "Start a Query API call with several prefetched searches, each with its own vector and filter. Then fuse their results, rescore them with a formula, or add variety to the top results. Official clients cover Python, TypeScript, Rust, Go, .NET, and Java.", link: { label: "Learn More About the Query API", href: "/documentation/search/hybrid-queries/" } },
  // (Neil, Dec 11, 00:04:51): "a notch higher" on detail; no REST or gRPC; name the clients; one link, not several
  { title: "Execution", heading: "Query Planning Picks the Best Search Strategy for Each Filter", text: "Qdrant plans each search segment by segment. For a filtered query, it reads the payload indexes to estimate how many points match. When few match, it scores them straight from the payload index. When many match, it walks the filterable Hierarchical Navigable Small World (HNSW) graph.", link: { label: "Read the Filtered Search Guide", href: "/documentation/search-design/vector-search-filtering/" } },
  // (Neil, Dec 11, 00:06:41): Indexes say "on GPUs", no vendor list; about how it was built; Gridstore goes to research
  { title: "Indexes", heading: "Filterable HNSW Indexes With GPU-Accelerated Builds", text: "Qdrant indexes dense vectors with filterable HNSW, its own version of HNSW for filtered search. Sparse vectors get an index of their own, similar to an inverted index. Qdrant can build the graph on GPUs, self-hosted or on Qdrant Cloud clusters on AWS.", link: { label: "Learn More About Indexing", href: "/documentation/manage-data/indexing/" } },
  // (Neil, Dec 11, 00:09:24): no TurboQuant name here, readers meet it later; no "replaced RocksDB", that is history
  { title: "Storage", heading: "Storage Sized to Your Memory Budget",  /* (Meina and Daniel, Dec 11 Slack, post-merge): Gridstore is named in the text */ text: "Store vectors compressed up to 32x, in a fraction of the RAM float32 vectors take. Qdrant keeps payloads and sparse vectors in Gridstore, its own custom key-value store. Choose where each part lives with memory tiers: compressed vectors in RAM, originals on disk.", link: { label: "Learn More About Memory Tiers", href: "/documentation/ops-configuration/memory-tiers/" } },
  // (Neil, Dec 11, 00:10:38): "store vectors compressed to 32x"; payloads and sparse vectors in Gridstore, our own store
  { title: "Rust Core", heading: "Built in Rust for a Small Memory Footprint",  /* (Meina, Dec 14; Neil and Daniel asked for a change post-merge): noun-led, avoids "keeps" */ text: "Qdrant uses Rust for memory safety and full control over the stack and heap. The same Qdrant engine compiles into a server binary and, as Qdrant Edge, into a library that runs inside your application.", link: { label: "Read Why Qdrant Chose Rust", href: "/blog/why-rust/" } },
  // (Neil, Dec 11 Slack): "Storage layer should say 'its own *custom* key-value store'": added "custom"
  // (articles/qdrant-internals: "Introducing Gridstore: Qdrant's Custom Key-Value Store").
  // (Neil, Dec 11 Slack): "Can we point to something else besides 'Qdrant Edge' for Rust Core? Okay if not": link
  // "Learn More About Qdrant Edge" → "Read Why Qdrant Chose Rust" (/blog/why-rust/, the Rust post, as on the About page;
  // a /blog/ label names the post, sellucation 11). (Neil, Dec 11 Slack): "Execution layer feels thin on description but
  // maybe okay": left as is; it is ~47 words, at the 45-word target, and the docs' next fact (ACORN and full scan as two
  // more planner paths, articles/filtered-vector-search-acorn) would push it to five lines.
  // (Neil, Dec 11, 00:11:54): "you should target three to four lines" per layer; Execution is about the query planner
]

// Dec 10, 3pm review (Neil): hybrid, filtered search, score boosting and MMR are built on the HNSW core; the longest
// section, as tabs in one viewport (the cloud page's tab pattern). Multivectors stay as the last tab. The customer
// line left this section: proof sits toward the bottom (Neil, Dec 10). Facts as in the header note above, plus
// documentation/search/search-relevance (formulas, decay) and the 1.15 release (MMR).
// (copy pass, Dec 10, gaps review): HNSW tab "On that walk" → "On that graph": when few points match, the planner
// scores them from the payload index and skips the walk (search-design/vector-search-filtering). Hybrid tab names its
// fusion options, RRF and DBSF (search/hybrid-queries). Filtered tab names nested, geo and facet filtering (Neil's
// outline) as the docs state them: nested object filters check conditions per array element
// (search-design/vector-search-filtering); geo radius, bounding box and polygon (search/filtering); facets count the
// points per payload value (the 1.12 and 1.19 releases). Hybrid's long sentence split, "beside" → "alongside"
// (CLARITY chain); "Read Rethink Reranking" → "Read the Rethink Reranking Post" (review-lens 5, standard labels).
// (full copy pass, Dec 10): description and MMR to the imperative (imperative-voice); Hybrid opens on a picturable
// example, "such as a product code" (meina-voice move 3). Filtered tab untouched (Neil 00:19:01).
// (Meina, Dec 10, approved): each tab's tag names what the reader gets (4 words or fewer, sellucation; headings-and-tables 9),
// and the feature name moves into the title, as on the research tabs. Sources: manage-data/indexing#vector-index (HNSW),
// search/hybrid-queries (keyword and dense results fused), search-design/vector-search-filtering (filtering during the walk
// reaches the nearest matches), search/search-relevance (score formula; MMR), manage-data/vectors#multivectors and
// articles/late-interaction-models (each query token keeps its best match). Tab row about 1,140px at 1440, on one line.
// (Filtered title pass, Dec 10): "Filtered Search Inside the Graph Walk" → "Filtered Search That Reaches the Nearest Matches"
// (headings-and-tables 1, gain over mechanism; search-design/vector-search-filtering: Qdrant "searches the HNSW graph while
// skipping points that fail the filter", filterable HNSW keeps "that graph walk from getting stuck"). Rejected: "…Returns All the
// Results You Ask For" (docs say "fewer results than you asked for" only of post-filtering; strict combined filters drop recall).
// (Neil, Dec 11): HNSW gets its own section before the tabs, its stage opening on the HNSW frame ("you could just start
// here on this", 00:14:09, about the graphic); the tabs become the features built on it.
// No autoplay; a Next control under each tab (proposal). Boost and MMR tabs grown toward the tabs' median length,
// on the short side (Meina, Dec 11). MMR's name from blog/mmr-diversity-aware-reranking ("Maximum Marginal Relevance").
// Score boosting from search/search-relevance: formulas over payload values, conditions and prefetch scores; "Available
// decay functions are linear, exponential, and gaussian"; geo distance is "Haversine distance between two geographic points".
export const blendHnsw = {
  tag: "The Graph Index",
  // (Neil, Dec 11 Slack): "change 'HNSW Keeps Search Fast…' with 'Qdrant Keeps Search Fast…' now that we are not using it above": subject swapped, rest of the title kept.
  title: "Qdrant Keeps Search Fast as Data Grows",
  text: "Qdrant indexes dense vectors with HNSW, a graph in layers. It walks the graph from the sparse top layer down to the dense bottom layer, where the nearest neighbors are. Filtered search, score boosting, result diversity, and the dense half of hybrid search all run on that graph.",
  link: { label: "Learn More About the HNSW Index", href: "/documentation/manage-data/indexing/#vector-index" },
}

export const buildingBlocks = {
  // (Neil, Dec 11 Slack, last round): "doesn't flow; read the whole page from H2 level only and it should tell a story".
  // The chain is now engine → graph → what you compose on it; "Compose" picks up the hero's "Composable" and the
  // subline says "Mix", so no word repeats (line-edits 7). Was "Search Features Built on the HNSW Graph".
  // (Neil, Dec 11 Slack, polish): "could be 'Search Composed for Each Query's Need'": noun-led like the other H2s on
  // this page type; "'s Need" dropped (5 words, same claim).
  title: "Search Composed for Each Query",  // (Neil, Dec 11, 00:12:59): no autoplay, "maybe even add a next"; HNSW "needs to be its own component"
  description:  // (Neil, Dec 11, 00:14:09): "HNSW needs to stand on its own" as the foundation; "you could just start here on this"
    "Mix these features in the Query API from one query to the next, so an agent can recompose its search at every step.",
  // (lint, Dec 10): "each feature works on the same index" was wrong for hybrid: sparse vectors and BM25 use their own index → /documentation/manage-data/indexing/
  items: [
    // The home tab (Meina, Dec 10): the plain HNSW walk every tab after it builds on. From the engine row (engineLayers,
    // Indexes: "Dense vectors are indexed with HNSW, a graph in layers") and documentation/manage-data/indexing#vector-index
    // ("Qdrant currently only uses HNSW as a dense vector index"; upper layers sparse, search starts at the top).
    { id: "hybrid-search", tag: "Exact Words and Meaning", title: "Hybrid Search Adds Meaning to Keyword Search", text: "Keyword search matches exact words, such as a product code. Dense vector search matches meaning. Hybrid search runs both in the same request, with sparse vectors or BM25, a keyword-ranking formula, for the keyword half. Qdrant then fuses the results into one ranking with Reciprocal Rank Fusion (RRF) or Distribution-Based Score Fusion (DBSF).", link: { label: "Read the Hybrid Search Guide", href: "/documentation/search-tuning/hybrid-search/" } },
    // (lint, Dec 10): hybrid tab, "Vector search" → "Dense vector search" (keyword search runs on sparse vectors too); /articles/hybrid-search/ redirects → /documentation/search-tuning/hybrid-search/
    { id: "filtering", tag: "Accurate Filtered Results", title: "Filtered Search That Reaches the Nearest Matches", text: "Post-filtering drops results after the search, so you can get fewer than you asked for. Pre-filtering scores every match, which takes time when many points match. Qdrant does neither. It filters during the graph walk and adds links between points that share a metadata value, so a filtered search still reaches its nearest matches.", link: { label: "Learn More About Filtering", href: "/documentation/search/filtering/" }, },
    // (Neil, Dec 11 Slack): "After pre-filtering sentence, state plainly: 'Qdrant does neither'": added as its own sentence.
    // additive-framing override: the reviewer asked for this negation in body copy. Source: documentation/overview ("a
    // single-pass graph traversal, rather than pre- or post-filtering"), search-design/vector-search-filtering ("Qdrant
    // filters during the search, so you do not have to choose").
    // (Neil, Dec 11 Slack): "Last two sentences are maybe too much detail / length": nested/geo and facets sentences cut (72 → 54 words).
    // (page review, Dec 10, Neil 11:00 00:19:01): why pre- and post-filtering fail, from
    // documentation/search-design/vector-search-filtering, "Filter During the Search, Not Before or After".
    // (lint, Dec 10): /articles/vector-search-filtering/ redirects → /documentation/search-design/vector-search-filtering/
    // (Neil, Dec 11 Slack): Business Rules card "Change name to 'Boost Results'": tab tag renamed. "last sentence not needed;
    // too much detail / length": the any-filter condition sentence cut (52 → 37 words).
    { id: "score-boosting", tag: "Boosted Results", title: "Score Boosting Writes Business Rules Into the Score", text: "Boosting adds business rules to each result's score. Write a formula that raises payload matches, reads stored scores such as ratings, and decays the score by recency or geo distance, on an exponential, linear, or Gaussian curve.", link: { label: "Learn More About Score Boosting", href: "/documentation/search/search-relevance/" } },  // (Neil, Dec 11, 00:18:21): geo radius, bounding box and polygon need what boosting means first
    { id: "mmr", tag: "Varied Top Results", title: "MMR Adds Variety to the Top Results", text: "Maximum Marginal Relevance (MMR) trades some relevance for variety, so the top results show more than one kind of match. It helps a shopper see more than one style of dress, and gives an agent context from several sources.", link: { label: "Learn More About MMR", href: "/documentation/search/search-relevance/" } },  // (Neil, Dec 11, 00:17:30): "maximum marginal relevance", written out; "I might add one sentence"
    { id: "multivectors", tag: "Part-by-Part Matching", title: "Multivectors Score Documents on Their Best-Matching Parts", text: "Store several same-shaped vectors per point, such as the token vectors that ColBERT, a late-interaction model, outputs for one text. Qdrant then scores each document on the parts that match the query best.", link: { label: "Learn More About Multivectors", href: "/documentation/manage-data/vectors/#multivectors" } },  // (Neil, Dec 11, 00:16:22): "I do like symmetry" in tab length
    // (lint, Dec 10): multivectors tab, image and text embeddings are named vectors; multivectors are same-shaped (late interaction) → /documentation/manage-data/vectors/#multivectors
  ] as Feature[],
}

// Deployment, one viewport for the platform team (rebuilt Dec 10, evening, from the transcripts):
// Asked:
// - Neil, Dec 10 3pm (00:21:54): deployment back as its own section, "the platform engineer side": deployment
//   flexibility, sharding, multi-AZ, multitenancy. Reverses the 11am call (Meina: "still feels kind of separate", wanted it
//   folded in) and Dec 9 (search practitioners over infra engineers; a summary-only 1:1).
// - Neil's outline doc (Dec 10), section 4 "How do I deploy it": same binary (here Cloud-first: all three models use the same
//   Qdrant Operator), scalable clusters with sharding and replication,
//   multi-AZ and multitenancy. Meina's comment: tier caveats stay named (multi-AZ is Premium).
// - Neil, Dec 10 11am (00:16:40): "we're trying to get people on cloud": Qdrant Cloud leads; Open Source stays off.
// - Neil, Dec 10 3pm: viewport by viewport; no action verb leading a heading; no security and governance here.
// - Meina, Dec 10 evening: a second-order version of the Resilience and Observability pages: a short summary one level
//   up that points down to them (/resilience/, /observability/), with no new claims. Points from content/resilience.ts,
//   the live qdrant.tech/observability/ page and cloud.ts's Monitoring and Observability Toolkit; the docs win where they differ.
// Layout: one FeatureRows row with no header, so the row is the section (tag as kicker, title as h2), beside
// RunAnywhereDiagram (control plane and data plane per model), the platform team's decision. Each point ends on its own
// link down (FeaturePoints with Inline, proposal). About 660px of content at 1440.
// Parked: Serverless (Neil asked to "find a way to talk about it"; Daniel, same call 00:28:30, "we're delaying
// serverless", and no docs page yet; its line lives in content/serverless.ts). Edge (not in the Dec 10 notes; the engine's
// Rust Core layer names it). Backups and audit logs (on both source pages; cut for the viewport, one click down on
// /resilience/ and /observability/). Terraform (/documentation/cloud-automation/terraform/; cut for the viewport).
// Not ours: the Kubernetes best-practices guide (Daniel, Dec 3; paused Dec 9).
// Sources: /documentation/shared-responsibility/ (data plane and control plane per model; AWS, GCP, Azure; "In all three
// models, the Qdrant Kubernetes Operator applies your cluster changes"), /documentation/private-cloud/ ("the same Qdrant
// Operator that powers Qdrant Managed Cloud and Qdrant Hybrid Cloud"), /documentation/hybrid-cloud/ (databases in your
// Kubernetes). Replication: /documentation/scaling/distributed_deployment/ ("You choose the number of nodes, and Qdrant
// Cloud rebalances shards across them and replicates shards to match your replication factor"), /documentation/cloud-premium/
// ("run at least 3 nodes with a replication factor of 2 or more" to stay available through node restarts, upgrades, and
// failures), /documentation/cloud/cluster-upgrades/ (rolling, zero-downtime at a factor of 2 or more). Multi-AZ:
// /documentation/cloud-premium/#multi-az-clusters (Premium; replicas in different zones; 99.95% for multi-AZ clusters).
// Multitenancy: /documentation/manage-data/multitenancy/ (partition by payload; tiered multitenancy promotes a tenant to a
// dedicated shard). Metrics and alerts: /documentation/cloud/cluster-monitoring-prometheus/ (OpenMetrics endpoints),
// /documentation/ops-monitoring/hybrid-cloud-datadog/, /documentation/cloud/cluster-alerts/ (email to the account owner when
// memory or disk stays above 80%), /documentation/shared-responsibility/ (the same alerts on Managed and Hybrid Cloud).
// Heading noun-led (Neil, Dec 10; overrides imperative-voice for headings on this page).
// As vertical tabs that rotate (Meina, Dec 10 follow-up) beside one deploy stage that adds a layer per tab
// (visuals/diagrams/deploy-stage.tsx, its docs sources in its header). Each tab is marked by a concept icon.
// (full copy pass, Dec 10): "Multi-AZ on Premium" → "Multi-AZ Clusters", Premium named in the body (sellucation 6; Meina's tier caveat
// kept), "each shard has a replica in another availability zone" (cloud/create-cluster); sharding split and imperative;
// metrics: "Scrape the OpenMetrics endpoints with…" (garner-usage 2), alert recipient named (cluster-alerts).
// (follow-up copy pass, Dec 10): intro "it runs in your own Kubernetes" → "the cluster runs…" (write-clearly, pronoun).
export const blendDeploy = {
  header: {
    kicker: "Platform Engineering",
    // (Neil, Dec 11, via Meina): the old heading "Qdrant Cloud Runs on Qdrant's Infrastructure or Yours" was "too loaded";
    // "Our" matches the engine heading's "We". The subline says "lives" so "runs" isn't repeated (line-edits 7).
    // (Neil, Dec 11 Slack, last round): first "Cloud" removed, so the heading covers Serverless and says "Cloud" once.
    // (Daniel, Dec 11 Slack, post-merge; Neil and Meina agreed): "Operates" leads into the four subheaders, which are about operations.
    // The subline now says "runs" so "operates" isn't repeated (line-edits 7).
    title: "Qdrant Operates in Our Cloud or Yours",
    description: "On Managed Cloud, Qdrant runs your cluster on AWS, GCP, or Azure. On Hybrid Cloud and Private Cloud, the cluster lives in your own Kubernetes. All three use the same Qdrant Operator.",
    action: { label: "Learn More About Deployment Models", href: "/documentation/shared-responsibility/" },
  },
  items: [
    {
      id: "sharding",
      icon: "Split",  // (Neil, Dec 11, 00:19:22): "use red sparingly"; teal or purple on the deployment diagram
      title: "Sharding and Replication",
      // (Neil, Dec 11): no numbers in the copy; the stage keeps the replication factor.
      text: "Add nodes and Qdrant Cloud rebalances the shards. Replicate each shard across nodes, and the cluster keeps serving through node failures and rolling upgrades.",
      link: { label: "Explore Qdrant Cloud Resilience", href: "/resilience/" },
    },
    {
      id: "multi-az",
      icon: "Earth",
      title: "Clusters Across Availability Zones",  // (Meina, Dec 11): AZ defined at first use (line-edits 1); the docs name stays in the link
      text: "On the Premium tier, Qdrant Cloud places each shard's replicas in different availability zones (AZs) of one region. If one zone goes down, the replicas in the other zones keep serving.",
      link: { label: "Learn More About Multi-AZ Clusters", href: "/documentation/cloud-premium/#multi-az-clusters" },
    },
    {
      id: "multitenancy",
      icon: "Users",  // (Neil, Dec 11, 00:20:26): "this teal will look better" on the multitenancy part too
      title: "Multitenancy",
      text: "Partition tenants by a payload field, and promote a growing tenant to its own shard.",
      link: { label: "Read the Multitenancy Guide", href: "/documentation/deploy-and-scale/multitenant-search/" },
    },
    {
      id: "metrics",
      icon: "ChartLine",
      title: "Metrics and Alerts",
      text: "Scrape the OpenMetrics endpoints with Prometheus or Datadog. On Managed and Hybrid Cloud, the account owner also gets email alerts.",
      link: { label: "Explore Qdrant Cloud Observability", href: "/observability/" },
    },
  ] as Feature[],
}

// Results (Daniel, Dec 10: "why us"): the Hybrid Cloud cards, each with a published case study (content/hybrid-cloud.ts).
// Results for a generalist VP (PMM, 2026-12-10): one business outcome per card (revenue, productivity, cost), verbatim
// from each case study. Customer proof gate, 2026-12-10: Tripadvisor (paid, contract, 5 live clusters, queried
// 2026-12-09; SFDC Customer, green), Bayer (paid, contract, 12 live clusters, Hybrid Cloud so no query time; SFDC
// Customer, yellow, renewal in Ops Review), Lyzr (paid, 3 live clusters, paid and queried 2026-12-09/10; SFDC Partner).
// FAZ passed the gate too but its case study has no business outcome, only scale and latency, so it left the cards.
// (copy pass, Dec 10): Lyzr's "Lower Infrastructure Cost" had no baseline (sellucation rule 5). The heading renders
// metric + label, so the case study's "approximately 30%" qualifier moves into the metric ("About 30%"), the baseline
// is the move to Qdrant, and the latency line gets "than before" (case study: a >90% improvement over its earlier stack).
export const blendResults = {
  // (Neil, Dec 11): the love moves here from the CTA, so love sits right above the try-it close ("the cleanest").
  // (Neil, Dec 11 Slack): "Change to 'Why Customers Love Qdrant' not 'Engineers' because the content of the card is more
  // business than technical": Engineers → Customers. Earlier (Neil, Dec 11, 00:25:06): "teams who love running Qdrant", not "results".
  title: "Why Customers Love Qdrant",
  // (Neil, Dec 11 Slack): "maybe point to 'Read all case studies' at the bottom". Meina: a case study link, to the right
  // of the headline (house pattern, header action, "action-top"), secondary, so the page keeps one Start Free. /customers/
  // is the site's case study directory (content/listings.ts, customers.ts); label per sellucation 11, verb + subject.
  action: { label: "Read All Case Studies", href: "/customers/" },
  layout: "action-top" as const,
  items: [
    { company: "Tripadvisor", logo: "tripadvisor", metric: "2-3x", metricLabel: "Revenue From Travelers Who Plan With AI", text: "Tripadvisor's AI trip planning runs on Qdrant over billions of reviews and images. Travelers who use it bring 2 to 3 times the revenue of travelers on the classic interface.", category: "Travel Planning", link: { label: "Read the Tripadvisor Case Study", href: "/blog/case-study-tripadvisor/" } },
    { company: "Bayer", logo: "bayer", metric: "20%", metricLabel: "Efficiency Gain Across 116,000 Employees", text: "Bayer's AI platform grounds its answers in Qdrant hybrid search. Its surveys credit a large part of the gain to those grounded answers.", category: "Employee AI Platform", link: { label: "Read the Bayer Case Study", href: "/blog/case-study-bayer/" } },
    { company: "Lyzr", logo: "lyzr", metric: "About 30%", metricLabel: "Cut in Infrastructure Cost After Moving to Qdrant", text: "Lyzr moved its agent platform to Qdrant and lowered infrastructure costs by about 30%. Its queries run more than 90% faster than before, for over 100 concurrent agents.", category: "AI Agent Platform", link: { label: "Read the Lyzr Case Study", href: "/blog/case-study-lyzr/" } },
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
// (full copy pass, Dec 10): tags "4x to 32x Compression" (manage-data/quantization: "TurboQuant supports 4x to 32x
// compression") and "5x the Default Build Speed" (blog/pipnn-faster-index-builds: 5.0x to 5.6x on the Ryzen 5 9600X) for a
// baseline (sellucation 5), kept short for the tab row (review-lens 4); TurboQuant sentence split; ACORN leads with the gain
// (additive-framing, sellucation 3); Relevance Feedback title unstacked (sense-of-style 4, 5), version moved forward (williams-style).
// (Meina, Dec 10, approved): PiPNN tag "5x the Default Build Speed" → "5x Faster Index Builds"; the title names the default builder as the baseline.
// (Meina, Dec 11, linear-flow on the headings): Neil's outline words "Research-forward innovation" kept, where it lands
// added (headings-and-tables 1, 6); "engine" said once.
// (Neil, Dec 11 review, applied): six rows, filterable HNSW and Gridstore added, miniCOIL and ACORN cut, query cutting in
// ACORN's place, relevance feedback last. Not every method started at Qdrant (TurboQuant is Google Research's, PiPNN a
// published method), so the description says so. Gridstore leads (Neil), since HNSW sits two sections up. Still open,
// unsourced in the docs: "TurboQuant in under six weeks" and "filterable HNSW replicated by others"; both left out.
// (Neil, Dec 11 Slack): TurboQuant pace now in, as "within seven weeks", derived from two dated pages (see the TurboQuant row).
// Sources: articles/gridstore-key-value-storage (the Mask Layer handles "updates and deletions without the need for
// expensive data compaction"; compaction "caused random latency spikes"; "smoother throughput"). (Meina, Dec 11): no
// other store named on the page, and the graphic shows how the spikes are avoided; blog/pre-filtering-vs-post-filtering ("Filterable HNSW
// (2019): adds extra edges ... between points that share a value in an indexed payload field"); articles/sparse-query-cutting
// (2M SPLADE, Granite-30M, SlideOn, SparseUP embeddings, Natural Questions; "retains 95% recall@10"; "the slow end of the
// distribution gets 1.4x to 2.6x faster"; in dev preview, max_sparse_dims planned for 1.21.0).
export const blendResearch = {
  // (Neil, Dec 11 Slack): "H2 doesn't flow well; should be more about 'Why choose us' not what's in the engine; Why choose
  // us is fast-paced R&D". "Inside the Engine" → "on a Fast Path to Production": the pace as the reason to choose, his
  // approved "Research-Forward Innovation" kept (headings-and-tables 6), ends on a noun (sense-of-style 5), no word shared
  // with the subline's "moves" (line-edits 7). Was "Research-Forward Innovation Inside the Engine".
  // (Neil, Dec 11 Slack, last round): "too long". Cut to the approved phrase plus the pace. Was "... on a Fast Path to Production".
  title: "Research-Forward Innovation Ships Fast",
  // (Neil, Dec 11, 00:20:26): "our speed of innovation", research in the engine fast. His "less than six weeks" has no
  // docs source, so the subline carries the pace as "release by release"; the version sentence was cut (Meina, Dec 11).
  // (Meina, Dec 11): the pace line gets its proof, generalized: "within weeks" rests on TurboQuant, Google Research blog Mar 24, 2026 to blog/qdrant-1.18.x May 11, 2026 (48 days); "can" because it is one case. The card line was cut so the claim lives here once.
  description: "Qdrant moves new search research into the engine release by release, its own methods and published ones alike. A published method can reach Qdrant within weeks of its announcement.",
  action: { label: "Read the Technical Articles", href: "/articles/" },
  rows: [
    // (Neil, Dec 11, 00:20:26): "careful what we're saying", TurboQuant and PiPNN are not our inventions; Gridstore in, miniCOIL out
    // (Meina, Dec 11, later): filterable HNSW first, before Gridstore; it carries the 3D walk. Reverses Neil's "start with Gridstore" (00:23:18).
    // (Meina, Dec 11, later): origin line. "We developed an adaptation of HNSW" (articles/dedicated-vector-search); the linked
    // article is dated November 24, 2019; "The ACORN paper (Patel et al., SIGMOD 2024)" (articles/filtered-vector-search-acorn).
    // (Neil, Dec 11 Slack): "Filterable HNSW Keeps Filtered Search Connected" is loaded too; heading cut (Meina picked).
    { id: "filterable-hnsw", tag: "Qdrant's Own HNSW", title: "A Graph Built for Filtered Search", text: "Qdrant developed filterable HNSW, its own adaptation of the HNSW graph, and published it in 2019, five years before the ACORN paper on filtered graph search. At index time, it adds extra links between points that share a value in an indexed payload field, so a filtered query keeps a connected path to its nearest matches.", link: { label: "Read the Filterable HNSW Article", href: "/articles/filterable-hnsw/" } },
    // (Neil, Dec 11 Slack): "Gridstore Reuses Freed Blocks..." too long; heading cut (Meina picked).
    { id: "gridstore", tag: "Custom Key-Value Store", title: "Gridstore Keeps Writes Fast as Data Changes", text: "Qdrant built Gridstore, its own key-value store, for its internal IDs, which are always sequential integers. Gridstore keeps values in fixed-size blocks and tracks the free ones with a bitmask, so an update or delete frees a block for the next value. Payloads and sparse vectors take updates with no compaction pass to wait on.", link: { label: "Read the Gridstore Article", href: "/articles/gridstore-key-value-storage/" } },
    // (Neil, Dec 11, 00:22:08): "query cut can be added on here"; take miniCOIL out, "the weakest one"
    // (Neil, Dec 11 Slack): "TurboQuant card doesn't mention how fast we went from research publication to GA. Perhaps can
    // cut detail in last sentence to add this." Added "Qdrant shipped TurboQuant within seven weeks of Google Research's
    // announcement." (Meina, Dec 11): derived from dates. Google Research's blog post "TurboQuant: Redefining AI Efficiency
    // with Extreme Compression" (linked as Background from articles/turboquant-quantization) is dated March 24, 2026;
    // blog/qdrant-1.18.x ("Version 1.18 introduces support for TurboQuant") is dated May 11, 2026: 48 days, under seven
    // weeks. Measured from Google's announcement, not the arXiv paper (2504.19874, April 2025). No Qdrant page states the
    // gap itself. Last sentence cut "the Quora dataset" → "Quora"; its conditions stay (sellucation 4).
    // (Neil, Dec 11 Slack, last change): the pace line is back on the card (he looked for it here), in place of the
    // Quora recall sentence; the subline keeps the general "within weeks".
    { id: "quantization", tag: "4x to 32x Compression", title: "TurboQuant Compresses float32 Vectors up to 32x", text: "Qdrant's TurboQuant extends a rotation-based method from Google Research to production embeddings: it rotates each vector, then rounds it to the bits you pick. At 4 bits it compresses vectors 8x, at recall and speed similar to scalar quantization. Qdrant shipped TurboQuant within seven weeks of Google Research's announcement.", link: { label: "Read the TurboQuant Article", href: "/articles/turboquant-quantization/" } },
    // (Neil, Dec 11 Slack): "PiPNN will be non-experimental in 1.21 to be released next week. Let's just go out assuming
    // that's released." Cut "PiPNN is experimental, behind a feature flag in Qdrant 1.20.1." No version or date in copy (evergreen).
    // (Neil, Dec 11 Slack): comparing to the "Default Builder" is meaningless; heading cut (Meina picked).
    { id: "index-building", tag: "5x Faster Index Builds", title: "PiPNN Builds the Same HNSW Index in 1/5 the Time", text: "PiPNN, an index-building method, builds the same HNSW graph from small overlapping groups of points. On a Ryzen 5 9600X, it built an index segment of about 1 million vectors in 16.2 s, against 84.0 s for a standard HNSW build, at equal or slightly higher recall@10.", link: { label: "Read the PiPNN Article", href: "/articles/faster-indexing-at-scale-with-pipnn/" } },
    // (Neil, Dec 11, 00:23:18): "swap Acorn for query cut"; start with Gridstore, not TurboQuant or PiPNN
    // (Neil, Dec 11 Slack): "Same for Query Cutting". Cut "It is in dev preview, planned for Qdrant 1.21."
    { id: "query-cut", tag: "Faster Sparse Search", title: "Query Cutting Speeds Up the Slowest Sparse Searches", text: "Query cutting keeps only a sparse query's strongest dimensions, so the search walks fewer posting lists. On 2 million embeddings from four sparse models, a cut kept 95% recall@10 or more, and the slowest searches ran 1.4x to 2.6x faster than exact search.", link: { label: "Read the Query Cutting Article", href: "/articles/sparse-query-cutting/" } },
    // (Neil, Dec 11, 00:24:03): six rows is okay; relevance feedback ranks lowest; "not the best graphic", use the diagrams in the relevance feedback article; "no one's going to click through all this", "too detailed"
    { id: "relevance-feedback", tag: "Results Tuned by Feedback", title: "Relevance Feedback Carries Your Ratings Into the Next Search", text: "Rate the first results, by hand or with a model. Qdrant folds those ratings into the next retrieval to surface more of the relevant documents.", link: { label: "Read the Relevance Feedback Article", href: "/articles/relevance-feedback/" } },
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
  // queryCut: articles/sparse-query-cutting, the article's request (shortened sparse vector, its collection).
  queryCut: `{
  "query": { "indices": [1, 42, 7], "values": [0.22, 0.8, 0.4] },
  "using": "sparse",
  "params": { "max_sparse_dims": 128 }
}`,
}

// Security and governance came off this page (Neil, Dec 10, 3pm: "maybe don't need security and governance on here").

// Links (Neil, Dec 11): one link per section; "you could use two links if you made it simpler".

// Links (Neil, Dec 11, 00:16:22): "I would just stick with guides because they point to the docs".

// (Meina, Dec 11, later): back to her "See Why Engineers Love Qdrant"; the subline now carries the try-it-on-your-data
// close. Earlier the same day (linear-flow): "See Why Engineers Love Qdrant" → a noun-led close on testing with real data (sellucation 12;
// Neil's noun-lead rule; no "you", Daniel), not repeating the description's "first vector search". Earlier (Meina, Dec 10): title in her wording, overriding Neil's noun-lead rule for headlines (flagged to him). Text follows from
// it; "in minutes" left out, no source. One ask on Blended (Daniel's one-CTA check): the Quickstart button is dropped here.
// (Neil, Dec 11: "I would take toolkit out"; Meina, Dec 11): the developer section is gone from Blended. Its pieces moved:
// the official clients to the Query layer (one home, linear-flow 4), Cloud Inference to this subline (Cloud first,
// sellucation 12 and 13; cloud/inference: "Several embedding models are free to use with Qdrant Cloud Inference, including
// on free-tier clusters"; course: "you send raw text or images, and Qdrant creates the vectors"), agent skills and MCP to
// the closing CTA as its secondary button (Meina, Dec 11; off the results header, sellucation 9: proof stays
// business outcomes). This restores a second button here, against Daniel's one-CTA check (review-lens 2), by her call. The Web UI tab is cut
// (docs-delta: nothing past its docs page).
// (Meina, Dec 11, later): subline leads with the Cloud start and the first search on the reader's own data (sellucation 12);
// Cloud Inference implied as "Qdrant-hosted embedding models", one sentence, no second "free" (line-edits 6)
// (cloud/inference: "Several embedding models are free to use with Qdrant Cloud Inference, including on free-tier clusters").
// (Neil, Dec 11 review): "love here, try it for yourself here": the love heading moved to the results above, and the close
// names the free cluster (sellucation 12; no "you" in the heading, Daniel). (Meina, Dec 11, later): her "see how it works" from the call, on the reader's own data ("started" said too often); before that the house "See ..."
// close, as on the Edge and Private Cloud pages; overrides Neil's noun-lead rule for the closing headline, as before.
// (Neil, Dec 11 Slack): "See How Qdrant Works --> Build on Qdrant Today": title changed; the subline still follows
// (build → query your own data on a free cluster), so it stays as it was.
// (Neil, Dec 11 Slack): "Replace 'Agent Skills and MCP' with the 'Give this to your agent' prompt thing from the
// homepage. Adjust positioning as appropriate.": the Agent Skills and MCP button is gone; the homepage hero's prompt
// (relaunchHero.snippet, reused, not copied) sits above the title like an eyebrow (guidelines.ts, "A prompt for agents
// shows the agents, not the prompt"), so Start Free stands alone under the text.
export const blendCta = { ...vectorCta, title: "Build on Qdrant Today", description: "Query your own data on a free Qdrant Cloud cluster, with Qdrant-hosted embedding models.", secondary: undefined, snippet: relaunchHero.snippet }  // (Neil, Dec 11, 00:25:06): "try it for yourself here" in the close, the love above it
