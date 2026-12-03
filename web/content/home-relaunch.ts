// DRAFT, not site copy: the home page for the Dec 14, 2026 relaunch, for review only (PMM, 2026-12-03). Unlike the
// rest of content/, this file is not qdrant.tech word for word. It holds the rewrites from the relaunch brief's Copy
// Review tab (each claim checked against the docs on Dec 1), with the buyer-journey fixes from the Homepage Mock doc (claude.ai/artifact/Rg3k4nhGGVbEuQ5RiqZ9t2).
// The H1 is option A of five, pending the decision with Daniel and DevRel; the other options are in HERO_OPTIONS.
// New copy written after the Copy Review (Dec 3, on its
// reviewer comments) and labels PMM added are marked UNREVIEWED: they need Daniel's and Andre V's review.

import type { Quote } from "./conversion"
import type { Feature } from "./sections"

// The headline options from the Homepage Mock doc; the page shows the first. Swap the index to compare in the studio.
export const HERO_OPTIONS = [
  "Vector Search That's Fast in Every Dimension",
  "Open-Source Vector Search That's Fast in Every Dimension",
  "Shape Every Dimension of Your Search",
  "Get to the Nearest Neighbor First",
  "Search Vector Space at Rust Speed",
  "Tune Every Result Your Users See",
] as const

export const relaunchHero = {
  title: HERO_OPTIONS[0] as string,
  description:
    // UNREVIEWED: shortened on the "super wordy" comment, and the Serverless API differs, so no same-API claim.
    "Filter, combine keyword and semantic search, and rerank results inside the engine, wherever you run Qdrant.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
  // The buyer-journey audit: the text link goes one step down, to the engine page, not straight to the docs.
  // UNREVIEWED: the "Still researching?" lead-in.
  note: { text: "Still researching?", link: { label: "See How the Engine Works", href: "/qdrant-vector-database/" } },
  snippet: {
    label: "Give this to your agent",
    text: "set up qdrant with https://qdrant.tech/llms.txt",
    agents: ["claude", "codex", "cursor"] as ("claude" | "codex" | "cursor")[],
  },
  // Stars and Discord counted Dec 1, 2026; the stats block must match on launch day.
  trust: [
    { label: "35.8k GitHub Stars", icon: "Star" },
    { label: "10k+ Discord Members", icon: "MessagesSquare" },
    { label: "Written in Rust", icon: "Cog" },
    { label: "SOC 2 Type II and HIPAA", icon: "ShieldCheck" },
  ],
}

// Why Qdrant: hybrid search first (28 of 53 accounts), no kicker (the Copy Review flagged it). UNREVIEWED: one line
// of gain per row (the audit and the "too wordy" comment), with the mechanism left to the engine page; the row link
// labels; and the description, which drops "runs the same way on every deployment" (the Serverless API differs).
export const relaunchWhy = {
  title: "Filter, Fuse, and Rerank Results Inside the Engine",
  description:
    "Tune each stage of retrieval to your accuracy, speed, and cost goals.",
  action: { label: "See How the Engine Works", href: "/qdrant-vector-database/" },
  rows: [
    { title: "Combine Keyword and Semantic Search", text: "Match exact terms and meaning together, with BM25, sparse, and dense results fused by rank or score.", link: { label: "Hybrid Search on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Filter on Any Metadata You Store", text: "Filter on nested fields, full text, numbers, and geo, stored as JSON with each vector.", link: { label: "Filtering on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Match Every Part of a Document With Multivectors", text: "Search token-level and multimodal embeddings, such as ColBERT or image and text, stored on the same point.", link: { label: "Multivectors on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Keep Recall High Under Strict Filters", text: "Qdrant builds your filter fields into the search graph and plans each filtered query, so results stay accurate as filters narrow.", link: { label: "Filterable HNSW on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Rank Results by Your Business Rules", text: "Boost scores with your own formulas, rerank with ColBERT, and diversify the top results.", link: { label: "Reranking on the Engine Page", href: "/qdrant-vector-database/" } },
  ] as Feature[],
}

// Deploy: six cards matching the six Deploy pages, three columns. UNREVIEWED: the link labels.
export const relaunchDeploy = {
  title: "Run Qdrant Where Your Data Lives",
  items: [
    { icon: "GitBranch", title: "Open Source", text: "Run the Apache 2.0 engine yourself with Docker, Kubernetes, or a single binary.", link: { label: "Explore the Vector Search Engine", href: "/qdrant-vector-database/" } },
    { icon: "Cloud", title: "Managed Cloud", text: "Qdrant hosts and manages your clusters on AWS, GCP, or Azure.", link: { label: "Explore Managed Cloud", href: "/cloud/" } },
    { icon: "Layers", title: "Hybrid Cloud", text: "Run clusters in your own Kubernetes while Qdrant Cloud manages them.", link: { label: "Explore Hybrid Cloud", href: "/hybrid-cloud/" } },
    { icon: "ShieldCheck", title: "Private Cloud", text: "Run and manage Qdrant entirely inside your own infrastructure, including air-gapped environments.", link: { label: "Explore Private Cloud", href: "/private-cloud/" } },
    { icon: "Cpu", title: "Edge (Beta)", text: "Embed Qdrant in your app for in-process search on robots, kiosks, and phones.", link: { label: "Explore Qdrant Edge", href: "/edge/" } },
    { icon: "Zap", title: "Serverless (Beta)", text: "Create collections and search on capacity Qdrant manages, built for multitenant apps.", link: { label: "Explore Qdrant Serverless", href: "/serverless/" } },
  ] as Feature[],
}

// Results: paid Qdrant Cloud customers (UNREVIEWED: the Tripadvisor and Lyzr values) with live clusters (Dec 1 check); Sprinklr replaces HubSpot. Recheck the week
// of Dec 7.
export const relaunchResults = {
  title: "See What Teams Ship on Qdrant",
  cards: [
    { company: "Tripadvisor", logo: "tripadvisor", value: "2x to 3x revenue", text: "Tripadvisor's AI Trip Planner searches more than a billion reviews and images. Users who engage with it bring 2x to 3x more revenue.", href: "/blog/case-study-tripadvisor/" },
    { company: "Sprinklr", logo: "sprinklr", value: "20 ms P99", text: "Sprinklr serves AI search at 20 ms P99 latency on 1 million vectors and cut retrieval infrastructure costs by 30%.", href: "/blog/case-study-sprinklr/" },
    { company: "Deutsche Telekom", logo: "telekom", value: "2M+ AI-driven conversations", text: "Deutsche Telekom's multi-agent platform keeps real-time context across 2M+ AI-driven conversations.", href: "/blog/case-study-deutsche-telekom/" },
    { company: "Dust", logo: "dust", value: "5,000+ data sources", text: "Dust's AI agents search across 5,000+ connected data sources.", href: "/blog/case-study-dust-v2/" },
    { company: "Lyzr", logo: "lyzr", value: "90% lower latency", text: "Lyzr cut query latency by more than 90% from its earlier stack. Its agents sustain more than 250 queries per second.", href: "/blog/case-study-lyzr/" },
  ],
}

export const relaunchEnterprise = {
  title: "Pass Security Review With the Controls Your Team Expects",
  description: "Give security and platform teams access control, private networking, and the audit reports they ask for.",
  action: { label: "Talk to Our Team", href: "/contact-us/" },
  // The site's list, title-cased, with "and" for the ampersands. The tiles and the list link to the security,
  // observability, and resilience pages that left the nav (the brief); UNREVIEWED: the list link label.
  list: [
    "Multitenancy and Granular RBAC",
    "Private Networking",
    "Zero-Downtime Upgrades",
    "Backups and Point-in-Time Restore",
    "Vector-Scoped API Keys",
  ],
  listLink: { label: "Explore Resilience on Qdrant Cloud", href: "/resilience/" },
  tiles: [
    { title: "SOC 2 Type II, HIPAA, and GDPR DPA", href: "/security/" },
    { title: "Prometheus, Grafana, and Datadog", href: "/observability/" },
    { title: "SSO With SAML or OIDC", href: "/security/" },
  ],
}

// The lead layout: an engineer's quote leads (the audit keeps Tripadvisor's revenue figure on its results card).
// Every quote is word for word from its case study, checked Dec 1. Liveness checked Dec 3 (Snowflake + Salesforce):
// Voiceflow, OpenTable and Canva each have a paid, contract-billed Cloud account with live clusters queried Dec 2.
// Canva's health is Yellow, with its renewal at Business Selected, closing Dec 16: recheck the week of Dec 7.
export const relaunchQuotes: Quote[] = [
  { quote: "I looked at Qdrant and immediately loved the simplicity, Rust-based efficiency, and memory management capabilities.", name: "Arun Joseph", company: "Deutsche Telekom", link: { label: "Read Case Study", href: "/blog/case-study-deutsche-telekom/" } },
  { quote: "The Qdrant team is very responsive, ships features quickly and is a great partner to build with", name: "Denys Linkov", company: "Voiceflow", link: { label: "Read Case Study", href: "/blog/case-study-voiceflow/" } },
  { quote: "Creating a Qdrant Cloud cluster was one of the easiest parts of the project. It just worked.", name: "Patrick Lombardo", company: "OpenTable", link: { label: "Read Case Study", href: "/blog/case-study-opentable/" } },
  // Canva's first sentence (24 words), the Copy Review tab's alternate. Canva has no published case study to link
  // (/blog/case-study-canva/ is a 404, Dec 3): the quote is from the live home page, so it breaks the brief's
  // "published case study" rule. Keep it, or swap in a quote from a live Cloud customer with a case study.
  { quote: "Qdrant's technical architecture and performance capabilities have proven to be exactly what we need as we scale our AI-powered features across the platform.", name: "Colin Chauvet", role: "Director of Engineering", company: "Canva" },
]

// Performance: the speed proof for option A, no kicker (headings-and-tables check 8, as in Why), one line per tab, linking to the benchmarks. UNREVIEWED: the action and
// the text of the first three tabs (the first adapted from the site, the third from the engine page rewrite).
export const relaunchPerformance = {
  title: "Keep Queries Fast as Your Collections Grow",
  action: { label: "See the Benchmarks", href: "/benchmarks/" },
  items: [
    { title: "Get Rust Speed on Every Query", text: "Qdrant uses SIMD instructions and its own storage engine, Gridstore. The chart shows a single-node benchmark from June 2024." },
    { title: "Search New Vectors as Soon as You Upsert Them", text: "Qdrant indexes new vectors in the background, and your queries reach each one the moment you add it." },
    { title: "Choose Where Each Vector Lives", text: "Keep each vector in memory or on disk with memory-mapped storage, and read from disk with io_uring on Linux." },
    { title: "Fit More Vectors in Memory With Quantization", text: "Compress vectors 4x to 32x with TurboQuant, scalar, or binary quantization, and rescore top results with the original vectors." },
  ] as Feature[],
}

// Builders: the Copy Review's title and description; UNREVIEWED: the tabs, rewritten because the site's say "a single
// API call" and "no separate pipeline needed", which the Copy Review flagged. Visuals stay in the site's tab order.
export const relaunchBuilders = {
  title: "Build With the API and Tools You Know",
  description: "Use REST, gRPC, or the official clients, explore data in the Web UI, and create embeddings in Qdrant Cloud.",
  items: [
    { title: "Use the API in Your Language", text: "Call Qdrant over REST or gRPC, or with an official client such as Python or TypeScript.", link: { label: "Explore the API Docs", href: "https://api.qdrant.tech/api-reference" } },
    { title: "Explore Your Data in the Web UI", text: "Browse collections, run vector and filter queries, and inspect results in a visual interface.", link: { label: "Read the Web UI Docs", href: "/documentation/web-ui/" } },
    { title: "Create Embeddings in Qdrant Cloud", text: "Generate text and image embeddings inside your Qdrant Cloud cluster.", link: { label: "Read About Cloud Inference", href: "/cloud-inference/" } },
  ] as Feature[],
}

export const relaunchCta = {
  title: "Start Building on Qdrant Cloud",
  description: "Create a free cluster and run your first query with the Cloud Quickstart.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
}
