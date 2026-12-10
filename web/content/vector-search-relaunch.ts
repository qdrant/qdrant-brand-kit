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
    { title: "One-Stage Filtering Across Any Metadata", text: "Qdrant adds filter-aware edges to the HNSW graph for every indexed payload field, and ACORN keeps results accurate when several weak filters combine.", link: { label: "Learn More About Filtering", href: "/documentation/search/filtering/" } },
    { title: "Combine Keyword and Semantic Search", text: "Score BM25 directly on a full-text index, and fuse sparse and dense results by rank or score.", link: { label: "Learn More About Hybrid Search", href: "/documentation/search/hybrid-queries/" } },
    { title: "Maximize Recall With Multivectors", text: "Store ColBERT token vectors or image and text embeddings per point, and score each document on its best-matching parts.", link: { label: "Learn More About Multivectors", href: "/documentation/manage-data/vectors/#multivectors" } },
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
  // Neil (Dec 10): general in the hero, since the page explains each block; Rust and the binary move to the engine section.
  description:
    "Vector search engines find the items closest in meaning to a query. We made ours composable: combine the building blocks of a search engine into the retrieval your app or agent needs.",
  note: { text: "New to vector search?", link: { label: "Use Qdrant's Quickstart", href: "/documentation/cloud-quickstart/" } },
}

export const searchShapes = {
  title: "Run Search in Every Shape and Size",
  description:
    "Every app needs to retrieve the right data, and each asks its data a different kind of question. Many ask several at once. With Qdrant, your team adds each new kind of search as a change to the query it already runs.",
  items: [
    { icon: "Type", title: "Keyword Search", text: "Match exact terms, such as product codes, names, and error messages." },
    { icon: "Sparkles", title: "Semantic Search", text: "Match meaning, so a search for running shoes also finds trail sneakers." },
    { icon: "Images", title: "Multimodal Search", text: "Search images and text together, so a text description can find a product photo." },
    { icon: "Filter", title: "Filtered Search", text: "Narrow results by price, date, location, tenant, or any other metadata." },
    { icon: "ArrowDownWideNarrow", title: "Reranked Search", text: "Order the top results by business rules, freshness, or variety." },
    { icon: "Bot", title: "Agentic Search", text: "Run many searches for one task, each shaped by the step before it." },
  ] as Feature[],
}

export const engineCore = {
  title: "Built From the Ground Up in Rust to Keep Search Fast as Data Grows",
  description:
    "Qdrant is written in Rust and compiled to a single binary that runs on Qdrant Cloud, your own servers, and Qdrant Edge. Qdrant adapted its HNSW index so that filters work inside the search.",
  rows: [
    { id: "hnsw", tag: "How the Index Works", title: "Find the Nearest Neighbors in a Layered Graph", text: "To keep search fast as the data grows, Qdrant indexes vectors with HNSW, a graph in layers, sparse at the top and dense at the bottom. A search starts in the top layer, finds the node closest to the query, and moves down a layer to do the same, until the bottom layer, where the nearest neighbors are.", link: { label: "Learn More About Indexing", href: "/documentation/manage-data/indexing/" } },
    { id: "filtering", tag: "How Filtering Works", title: "Filter Inside the Graph Walk", text: "Filtering before the search breaks links in the graph, and filtering after it can leave too few results. Qdrant's filterable HNSW adds extra links between points that share a value in a metadata field, such as whether a product is in stock. A filtered search then still has a connected graph to walk to its nearest matches.", link: { label: "Learn More About Filtering", href: "/documentation/search/filtering/" } },
    // Dec 10 (Meina, Neil): deployment folds into the engine story instead of a block of its own. Daniel's title and
    // the chooser's approved copy, word for word (content/sections.ts, deployChooser); Open Source stays off the page
    // (Neil, Dec 10: no Docker over Cloud).
    { id: "deploy", tag: "Where It Runs", title: deployChooser.title, text: deployChooser.description, points: deployChooser.items.filter((d) => d.title !== "Open Source Engine").flatMap((d) => [{ label: `${d.title}:`, text: d.text }, ...(d.title.includes("Managed") ? [serverlessPoint] : [])]), link: { label: "Learn More About Deployment Options", href: "/documentation/deploy-intro/" } },
  ] as Feature[],
}

// Each block one level deeper than its home row. Visuals are the Query API request and its results (the home rows
// carry the concept diagrams).
export const buildingBlocks = {
  title: "Combine the Building Blocks in Each Query",
  description:
    "Mix the blocks in the Query API, and change the mix from one query to the next. Bayer found its deep agents far greedier for search than its earlier systems. An agent can recompose the query at every step: switch from dense to hybrid search, tighten a filter, or re-weight the scores.",
  rows: [
    { id: "hybrid-search", tag: "Hybrid Search", title: "Add Meaning to the Keyword Search You Already Run", text: "Keyword search matches words. Vector search matches meaning. Hybrid search runs both: a keyword search, with sparse vectors or BM25, beside a dense vector search, and Qdrant fuses the results into one ranking.", link: { label: "Learn More About Hybrid Search", href: "/documentation/search/hybrid-queries/" } },
    { id: "multivectors", tag: "Semantic and Multimodal Search", title: "Score Each Document on Its Best-Matching Parts", text: "Store several vectors per point, such as ColBERT token vectors or image and text embeddings. Qdrant then scores each document on the parts that match the query best.", link: { label: "Learn More About Multivectors", href: "/documentation/manage-data/vectors/#multivectors" } },
    { id: "reranking", tag: "Reranking", title: "Steer the Top Results to Your Goals", text: "Write a formula that boosts payload matches, reads stored scores such as popularity, and decays by recency. Trade some relevance for variety, so the top results show more than one kind of match.", link: { label: "Learn More About Relevance", href: "/documentation/search/search-relevance/" } },
  ] as Feature[],
}

// Results (Daniel, Dec 10: "why us"): the Hybrid Cloud cards, each with a published case study (content/hybrid-cloud.ts).
// Results for a generalist VP (PMM, 2026-12-10): one business outcome per card (revenue, productivity, cost), verbatim
// from each case study. Customer proof gate, 2026-12-10: Tripadvisor (paid, contract, 5 live clusters, queried
// 2026-12-09; SFDC Customer, green), Bayer (paid, contract, 12 live clusters, Hybrid Cloud so no query time; SFDC
// Customer, yellow, renewal in Ops Review), Lyzr (paid, 3 live clusters, paid and queried 2026-12-09/10; SFDC Partner).
// FAZ passed the gate too but its case study has no business outcome, only scale and latency, so it left the cards.
export const blendResults = {
  title: "Enterprise Teams Grow Revenue and Productivity on Qdrant",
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

// The research element, back as proof (PMM, 2026-12-10, after a look at competitor engine pages: Elastic's "Results,
// by the numbers" links each figure to its engineering post). Each figure is verbatim from the linked Qdrant page,
// with its conditions; none is rounded.
export const blendResearch = {
  title: "Bring New Retrieval Research Into Production",
  description: "Qdrant brings methods from research into the engine and publishes the benchmark behind each one.",
  action: { label: "All Releases on GitHub", href: "https://github.com/qdrant/qdrant/releases" },
  // Dec 10 (Neil): PiPNN is index building, not compression; both lead the innovation story, so each sits here with
  // its own benchmark, once. Figures verbatim from the quantization docs, the quantization guide and the PiPNN post.
  rows: [
    { id: "quantization", tag: "Compression", title: "Compress Vectors up to 32x With TurboQuant", text: "Qdrant's TurboQuant extends a rotation-based method from Google Research to real production embeddings. When you pick the bits for a collection, Qdrant rotates each vector and rounds it to those bits. At 4 bits, TurboQuant compresses vectors 8x at recall and speed similar to scalar quantization. Store the same data in a fraction of the RAM. At 1 bit and rescored, it reaches 0.98 recall at 32x, against 0.94 for binary quantization. To recover recall, rescore the top results with the original vectors, and oversample so that step has more candidates to choose from.", link: { label: "Learn More About Quantization", href: "/documentation/manage-data/quantization/" } },
    { id: "index-building", tag: "Index Building", title: "Build Indexes Faster With PiPNN", text: "PiPNN builds the same HNSW graph from small overlapping groups of points. On a dataset of about 1 million vectors, it built an index segment in 16.2 s, against 84.0 s for the default HNSW builder, at equal or slightly higher recall@10. PiPNN is in preview.", link: { label: "Learn More About PiPNN", href: "/blog/pipnn-faster-index-builds/" } },
  ] as Feature[],
}

// Security and governance (PMM, 2026-12-10, PROPOSAL): Neil's outline lists it under "why choose Qdrant" (vector db
// page outline, Dec 10). Facts from the docs, checked 2026-12-10: Premium Tier (SSO for Cloud Console sign-in, its
// identity providers, customer-managed keys in AWS KMS, GCP Cloud KMS or Azure Key Vault), Cloud RBAC and granular
// API keys (documentation/security, cloud-account-setup/rbac), audit logging (documentation/security). Placement waits
// on Neil (his S4 and S5).
export const blendSecurity = {
  title: "Control Access to Your Data and Keep an Audit Trail",
  description: "Give your security team the access controls and audit logs its review asks for.",
  items: [
    { icon: "KeyRound", title: "Enterprise Single Sign-On", text: "On the Premium tier, sign your team in to the Qdrant Cloud Console through your identity provider, such as Okta or Google Workspace, so access follows the accounts your IT team already manages.", link: { label: "Learn More About Premium", href: "/documentation/cloud-premium/" } },
    { icon: "LockKeyhole", title: "Customer-Managed Encryption Keys", text: "Encrypt your cluster's storage with a key you own in AWS KMS, GCP Cloud KMS, or Azure Key Vault (Premium tier).", link: { label: "Learn More About Encryption", href: "/documentation/cloud/encryption/" } },
    { icon: "UserCog", title: "Role-Based Access Control", text: "Give each person in the Cloud Console the permissions their role needs, and scope API keys to read or write access on the collections you choose.", link: { label: "Learn More About Access Control", href: "/documentation/cloud-account-setup/rbac/" } },
    { icon: "ScrollText", title: "Audit Logging", text: "Record every API operation to a log file for compliance and forensics.", link: { label: "Learn More About Security", href: "/documentation/security/" } },
  ] as Feature[],
}

export const blendBuilders = {
  title: "Build With the API, the Tools, and the Coding Agent You Know",
  description: "In Claude Code or Codex, load Qdrant's agent skills so your agent can deploy, tune, and scale the engine.",
  action: { label: "Browse the Agent Skills", href: "https://skills.qdrant.tech/" },
}
