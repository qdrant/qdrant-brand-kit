// DRAFT, not site copy: the Vector Search Engine page (/qdrant-vector-database/) for the relaunch, for review only
// (PMM, 2026-12-04). Remocked after the Dec 4 thread (Neil, Daniel, Meina): the first draft repeated the home page,
// so this one goes deeper on features and the single binary and shows the retrieval research Qdrant ships, for an
// innovation-first position. The home page owns the general case (Consideration); this page is for the reader
// checking whether the engine holds up (Evaluation), so the how-it-works cards, Deploy, and Stats are cut. All copy
// here is UNREVIEWED. Facts: docs installation (Rust, a binary executable), the Vector Space Day 2026 recap (one open
// source binary from managed cloud to Qdrant Edge), release notes 1.15 to 1.20.1 with dates from GitHub releases,
// the TurboQuant article, the MMR docs, and the PiPNN blog post (Nov 27, 2026).

import type { Feature } from "./sections"
import type { Link } from "./site"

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
    { title: "One-Stage Filtering Across Any Metadata", text: "Qdrant adds filter-aware edges to the HNSW graph for every indexed payload field, and ACORN keeps results accurate when several weak filters combine.", link: { label: "Read the Filtering Docs", href: "/documentation/search/filtering/" } },
    { title: "Combine Keyword and Semantic Search", text: "Score BM25 directly on a full-text index, and fuse sparse and dense results by rank or score.", link: { label: "Read the Hybrid Search Docs", href: "/documentation/search/hybrid-queries/" } },
    { title: "Maximize Recall With Multivectors", text: "Store ColBERT token vectors or image and text embeddings per point, and score each document on its best-matching parts.", link: { label: "Read the Multivector Docs", href: "/documentation/manage-data/vectors/#multivectors" } },
    { title: "Diversify and Rerank Top Results", text: "Set MMR's diversity from 0.0 to 1.0 to trade relevance for variety, and boost scores with formulas over payload fields.", link: { label: "Read the Relevance Docs", href: "/documentation/search/search-relevance/" } },
    { title: "Pick the Bit Depth for Each Collection", text: "TurboQuant rotates each vector, then rounds it to the bits you pick, from `bits8` down to `bits1`, with `bits4` by default.", link: { label: "Read the Quantization Docs", href: "/documentation/manage-data/quantization/" } },
    { title: "Build Indexes 5 to 8 Times Faster", text: "PiPNN builds the same HNSW graph from small overlapping groups of points, at equal or slightly higher recall@10. Try it in 1.20.1 behind a feature flag.", link: { label: "Read the PiPNN Article", href: "/articles/faster-indexing-at-scale-with-pipnn/" } },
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
  description: "Create a free cluster on Qdrant Cloud, or run the open-source engine with Docker.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Read the Quickstart", href: "/documentation/quickstart/" },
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

// Blended (PMM, 2026-12-09): the three narratives as one. The thesis is composable vector search (Andre Zayarni,
// "We Raised $50M to Build Composable Vector Search as Core Infrastructure", March 12, 2026: dense vectors, sparse
// vectors, metadata filters, multivectors and custom scoring are "primitives you combine at query time", and agents
// recompose them at each step). Each section is one thing the reader is doing, and carries its stage, its primitives
// (indexes into engineTabs.items) and its dated releases together: no stage row, no pillar sections, and no research
// section of its own (Neil, Dec 4: not a research page). Dates are the releases' own, from `research` above.
// Reader (Daniel, Dec 9): search practitioners of every level who are checking out the product, so the hero says what
// the engine is, a newcomer gets a plain line and the quickstart, and "you" is the person at the keyboard.
// Copy after the full pmm-toolkit chain (2026-12-09). Notes: no kickers (each heading names its own stage); the PiPNN
// figure carries its baseline and dataset size (Clelia Bertelli, "PiPNN: Build Your Qdrant Index Up to 8x Faster",
// November 27, 2026); the agent's three moves are the Series B post's own (dense to hybrid, tighten filters, re-weight
// scores); Bayer is named from its published case study.
export const blendHero = {
  ...vectorHero,
  title: "Composable Vector Search for Apps and Agents",  // Meina's pick (2026-12-10): no repeated "search", no "you"
  description:
    "A vector search engine finds the items closest in meaning to a query. Qdrant makes that search composable: dense vectors, sparse vectors, metadata filters, multivectors, and custom scoring are building blocks you combine in each query. It is open source, written in Rust, and compiled to a single binary.",
  note: { text: "New to vector search?", link: { label: "Start With the Quickstart", href: "/documentation/quickstart/" } },
}
// Order (PMM, 2026-12-10) follows the FPO vector-search-engine primers (Nov 3, 2026: 56 accounts on calls, internal):
// hybrid search for teams on a keyword engine first, then cost at vector scale (the second-largest theme), then
// deployment (the page renders the chooser after the first two sections), then agents (Dec 4 and Dec 9 direction).
// Facts: the quantization docs ("TurboQuant supports 4x to 32x compression, with strong recall across most embedding
// models") and the Elasticsearch migration guide (the tool transfers the dense vectors and document fields). No query
// performance under load: no benchmark with its conditions exists yet.
export const blendSections = [
  { title: "Add Meaning to the Keyword Search You Already Run", description: "Keyword search matches words. Vector search matches meaning. Run both in the same query and narrow the results with metadata filters. ACORN (November 2025) keeps filtered results accurate when several weak filters combine. Bring your vectors and document fields over with the Qdrant migration tool.", action: { label: "Read the Migration Guide", href: "/documentation/migrate-to-qdrant/from-elasticsearch/" } as Link, stages: [1, 0, 2] },
  { title: "Fit Up to 32 Times More Vectors in the Same Memory", description: "TurboQuant (May 2026) compresses each vector 4 to 32 times and keeps recall strong across most embedding models. Pick the bit depth per collection, and since October 2026 store vectors as 8-bit or 16-bit datatypes. With PiPNN (preview, November 2026), build the HNSW graph 5 to 8 times faster than the default builder on datasets of about 1 million vectors.", stages: [4, 5] },
  { title: "Keep Every Retrieval Hop Fast and On Target for Your Agent", description: "An agent searches many times for one task, so the time each search takes adds up. Bayer found its deep agents far hungrier for search than its earlier systems. Recompose the query at each step: switch from dense to hybrid search, tighten a filter, or re-weight the scores. Maximal Marginal Relevance (July 2025) and Relevance Feedback Query (February 2026) each added a way to steer the results.", stages: [3] },
]
// The coding agent stage joins the API and tools section: the page has no visual of the agent skills yet.
// The Blended version's own tab copy, by engineTabs index (the tabs' links and visuals are shared): each tab is a
// building block the reader combines in the query, with its term defined once for readers new to vector search.
// Every fact is from the engineTabs line it replaces. "As of Dec 4" keeps the original lines.
export const blendTabs: Record<number, { title: string; text: string }> = {
  0: { title: "Filter on Any Metadata During the Search", text: "Add a filter on any indexed payload field, and Qdrant applies it inside the vector search through filter-aware edges in the HNSW graph." },
  1: { title: "Combine Keyword and Semantic Search in the Query", text: "Sparse vectors carry the keyword match, and dense vectors carry the meaning. Score BM25 on a full-text index, then fuse both result sets by rank or score." },
  2: { title: "Score Documents on Their Best-Matching Parts", text: "A multivector holds several vectors for one point. Store ColBERT token vectors, or image and text embeddings, and score each document on its best-matching parts." },
  3: { title: "Steer the Top Results With MMR and Score Formulas", text: "Set MMR's diversity from 0.0 to 1.0 to trade relevance for variety, and boost scores with formulas over payload fields. Change either one in the next query." },
  4: { title: "Pick the Bit Depth for Each Collection", text: "Quantization stores each vector in fewer bits than the original to save memory. TurboQuant rotates each vector, then rounds it to the bits you pick, from `bits8` down to `bits1`, with `bits4` by default." },
  5: { title: "Build Indexes With PiPNN (Preview)", text: "PiPNN builds the same HNSW graph from small overlapping groups of points, at equal or slightly higher recall@10 than the default builder. Try it in 1.20.1 behind a feature flag." },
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

// The research element, back as proof (PMM, 2026-12-10, after a look at competitor engine pages: Elastic's "Results,
// by the numbers" links each figure to its engineering post). Each figure is verbatim from the linked Qdrant page,
// with its conditions; none is rounded.
export const blendResearch = {
  title: "Ship New Retrieval Research Into Production",
  description: "Each method below shipped in a Qdrant release, and its article publishes the benchmark behind the number.",
  action: { label: "All Releases on GitHub", href: "https://github.com/qdrant/qdrant/releases" },
  items: [
    { value: "8x", label: "Compression with 4-bit TurboQuant (v1.18), at recall and speed similar to scalar quantization", href: "/documentation/manage-data/quantization/" },
    { value: "0.98", label: "Recall at 32x with 1-bit TurboQuant, rescored, against 0.94 for binary quantization (Quora, Cohere)", href: "/articles/vector-quantization-guide/" },
    { value: "99.9%", label: "Recall or higher with ACORN and the query planner (v1.16) on all four filters tested", href: "/articles/filtered-vector-search-acorn/" },
    { value: "16.2 s", label: "To build an index segment with PiPNN (preview, v1.20.1), against 84.0 s for HNSW (cohere-wiki-1M)", href: "/blog/pipnn-faster-index-builds/" },
  ],
}

export const blendBuilders = {
  title: "Build With the API, the Tools, and the Coding Agent You Know",
  description: "In Claude Code or Codex, load Qdrant's agent skills so your agent can deploy, tune, and scale the engine.",
  action: { label: "Browse the Agent Skills", href: "https://skills.qdrant.tech/" },
}
