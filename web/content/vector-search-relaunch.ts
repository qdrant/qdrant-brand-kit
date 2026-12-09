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
// support SKILL.md skills). A software factory is many harnessed loops running at once behind a review gate (Addy
// Osmani, "Software Factories, Light and Dark", July 20, 2026). The fourth stage is where the field is heading: it
// makes no claim that Qdrant runs in anyone's factory.
export const timelineHero = {
  ...vectorHero,
  title: "Vector Search That Keeps Up With Your Team as It Moves From Search to Agents",
  description:
    "Search teams came to Qdrant to add meaning to keyword search. Agent teams came when every retrieval hop started to count. Now coding agents load Qdrant's skills to deploy and tune the engine.",
}
export const eras = {
  title: "Find Your Team on the Path From Search to Software Factories",
  description: "Each stage asks more of retrieval. Start at the stage your team is in.",
  steps: [
    { label: "Then: Search Teams", icon: "Search", title: "Add Meaning to the Keyword Search You Already Run", text: "Teams running keyword search wanted semantic results in the same pipeline. Score BM25 on a full-text index, fuse it with dense results by rank or score, and filter during the search.", link: { label: "Read the Hybrid Search Docs", href: "/documentation/search/hybrid-queries/" } },
    { label: "Now: Agents", icon: "Bot", title: "Keep Every Retrieval Hop Fast and On Target for Your Agents", text: "An agent searches many times for one task, and each hop adds to the wait. Bayer found its deep agents far hungrier for search than its earlier systems. Steer each call with hybrid queries, relevance feedback, and MMR.", link: { label: "Read the Bayer Story", href: "/blog/case-study-bayer/" } },
    { label: "Next: Agent Harnesses", icon: "SquareTerminal", title: "Let Your Coding Agent Deploy and Tune Qdrant With Agent Skills", text: "A harness is the runtime around the model: its loop, its tools, and its memory. Claude Code and Codex are harnesses, and skills are how you extend one. Load Qdrant's agent skills, and the agent learns to deploy, tune, and scale the engine.", link: { label: "Browse the Agent Skills", href: "https://skills.qdrant.tech/" } },
    { label: "Ahead: Software Factories", icon: "Factory", title: "Plan Retrieval for Many Agents Working at Once", text: "A software factory runs many harnessed agent loops at once, with people reviewing what ships. Each loop gathers context before it acts, which puts search in the path of every agent.", link: { label: "Read About Software Factories", href: "https://addyosmani.com/blog/software-factories/" } },
  ],
}
