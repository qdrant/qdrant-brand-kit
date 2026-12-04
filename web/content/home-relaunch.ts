// DRAFT, not site copy: the home page for the Dec 14, 2026 relaunch, for review only (PMM, 2026-12-03). Unlike the
// rest of content/, this file is not qdrant.tech word for word. It holds the rewrites from the relaunch brief's Copy
// Review tab (each claim checked against the docs on Dec 1), with the buyer-journey fixes from the Homepage Mock doc (claude.ai/artifact/Rg3k4nhGGVbEuQ5RiqZ9t2).
// Updated Dec 4 from the Homepage Brief review (Neil, Daniel, Meina, Dec 3) and Meina and Daniel's 1:1 (Dec 3): the H1
// is still open (composable or shape), so the page switches between HERO_OPTIONS.
// New copy written after the Copy Review (Dec 3, on its
// reviewer comments) and labels PMM added are marked UNREVIEWED: they need Daniel's and Andre V's review.

import type { Quote } from "./conversion"
import type { Feature } from "./sections"

// The H1 options still in play after the Dec 4 thread with Neil and Meina and Daniel's Dec 4 1:1, each with its
// subline. The page has a switch for them; the first is the default. "Vector Search in the Shape You Need" is out
// (Neil found it flat). UNREVIEWED: the sublines, from the 1:1 ("tune speed, accuracy, and cost", "deploy Qdrant
// anywhere" in place of "wherever your data lives").
export const HERO_OPTIONS = {
  // Neil's alternative (Dec 4), with the hexagon hero.
  shape: { title: "Composable Vector Search in the Shape You Need", description: "Tune speed, accuracy, and cost for each workload, and deploy Qdrant anywhere." },
  // Daniel's pick in the 1:1: plain for a developer reading it.
  workload: { title: "Vector Search for Any Workload", description: "Tune speed, accuracy, and cost, and deploy Qdrant anywhere." },
  // Meina and Daniel's favorite; Neil doubts it lands with the audience, so an A/B test later.
  composable: { title: "The Composable Vector Search Engine", description: "Tune speed, accuracy, and cost for each workload, and deploy Qdrant anywhere." },
} as const

export const relaunchHero = {
  title: HERO_OPTIONS.shape.title as string,
  description: HERO_OPTIONS.shape.description as string,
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
  // Neil, Dec 3: round stars to "35k+" everywhere (35,884 on GitHub, Dec 4), community members over Discord, and add
  // GDPR. TO CHECK: 60k+ community members is Neil's figure; downloads (up 4x in a year) wait for Manuel's sheet.
  trust: [
    { label: "35k+ GitHub Stars", icon: "Star" },
    { label: "60k+ Community Members", icon: "Users" },
    { label: "Written in Rust", icon: "Cog" },
    { label: "SOC 2 Type II, HIPAA, and GDPR", icon: "ShieldCheck" },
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
  // Dec 3 review: one-stage filtering merges the metadata and strict-filter rows (Neil's heading), "Maximize Recall
  // With Multivectors" (Neil and Daniel), compression moves in from Performance and goes last (search first). Each
  // row's visual flips between code or concept and results in action (Daniel). UNREVIEWED: the new row text.
  rows: [
    { title: "Combine Keyword and Semantic Search", text: "Match exact terms and meaning together, with BM25, sparse, and dense results fused by rank or score.", link: { label: "Hybrid Search on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "One-Stage Filtering Across Any Metadata", text: "Filter on nested fields, full text, numbers, and geo. Qdrant checks each filter while it searches the graph, so results stay accurate as filters narrow.", link: { label: "Filtering on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Maximize Recall With Multivectors", text: "Store several vectors per point, such as ColBERT token vectors or image and text embeddings, and score each document on its best-matching parts.", link: { label: "Multivectors on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Rerank Top Results With Score Formulas", text: "Boost scores with formulas over payload fields, rerank with ColBERT, and diversify the top results with MMR.", link: { label: "Reranking on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Compress Vectors With Quantization", text: "Compress vectors 4x to 32x with TurboQuant, and rescore top results with the original vectors.", link: { label: "Quantization on the Engine Page", href: "/qdrant-vector-database/" } },
  ] as Feature[],
}

// Deploy: six cards matching the six Deploy pages, three columns. UNREVIEWED: the link labels.
export const relaunchDeploy = {
  // Dec 4 1:1: "Deploy Qdrant anywhere" ("where your data lives" read as marketing).
  title: "Deploy Qdrant Anywhere",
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
    { company: "Sprinklr", logo: "sprinklr", value: "30% lower retrieval cost", text: "Sprinklr cut its retrieval infrastructure costs by 30% and serves search at 20 ms P99 latency on 1 million vectors.", href: "/blog/case-study-sprinklr/" },
    { company: "Deutsche Telekom", logo: "telekom", value: "2M+ AI-driven conversations", text: "Deutsche Telekom's multi-agent platform keeps real-time context across 2M+ AI-driven conversations.", href: "/blog/case-study-deutsche-telekom/" },
    { company: "Dust", logo: "dust", value: "5,000+ data sources", text: "Dust's AI agents search across 5,000+ connected data sources.", href: "/blog/case-study-dust-v2/" },
    { company: "Lyzr", logo: "lyzr", value: "90% lower latency", text: "Lyzr cut query latency by more than 90% from its earlier stack. Its agents sustain more than 250 queries per second.", href: "/blog/case-study-lyzr/" },
  ],
}

export const relaunchEnterprise = {
  // Dec 3 review: "Enterprise-ready controls your team expects" (Neil, Meina agreed), and the description names the
  // two things the list covers, security and availability (Daniel). UNREVIEWED.
  title: "Enterprise-Ready Controls Your Team Expects",
  description: "Meet your security and availability requirements with access control, private networking, zero-downtime upgrades, and backups.",
  action: { label: "Talk to Our Team", href: "/contact-us/" },
  // The site's list, title-cased, with "and" for the ampersands. The tiles and the list link to the security,
  // observability, and resilience pages that left the nav (the brief); UNREVIEWED: the list link label.
  // Dec 4 1:1 (Daniel): multitenancy and RBAC apart (Bastian's preference), the private networking services by name,
  // and audit logging. Facts: docs cloud-premium (private connectivity and SSO are Premium tier), security (audit
  // logging), cloud-rbac, manage-data/multitenancy. UNREVIEWED.
  list: [
    "Multitenancy",
    "Granular RBAC",
    "Private Networking With AWS PrivateLink, GCP Private Service Connect, and Azure Private Link",
    "Audit Logging",
    "Zero-Downtime Upgrades",
    "Backups and Point-in-Time Restore",
    "Vector-Scoped API Keys",
  ],
  listLink: { label: "Explore Resilience on Qdrant Cloud", href: "/resilience/" },
  tiles: [
    { title: "SOC 2 Type II, HIPAA, and GDPR DPA", href: "/security/" },
    { title: "Prometheus, Grafana, and Datadog", href: "/observability/" },
    // Dec 4 1:1: name AD, LDAP and Azure. The docs' list (cloud-premium): Active Directory/LDAP, ADFS, Azure AD, Google
    // Workspace, Okta, OpenID Connect, PingFederate, SAML; Console sign-in, Premium tier.
    { title: "SSO With Active Directory, LDAP, Azure AD, Okta, SAML, or OIDC", href: "/security/" },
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

// Performance and Builders are cut for now (Dec 3 review): Performance comes back with the OpenSearch benchmarks, and
// the API tools move to the engine page.

export const relaunchCta = {
  // Dec 4 1:1: simpler.
  title: "Start for Free on Qdrant Cloud",
  description: "Create a free cluster and run your first query with the Cloud Quickstart.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
}

// The logo-hover option (Neil, Dec 3): the quotes the grid shows for the logos that have one.
const logoIds: Record<string, string> = { "Deutsche Telekom": "telekom", Voiceflow: "voiceflow", OpenTable: "opentable", Canva: "canva" }
export const relaunchLogoQuotes = relaunchQuotes.flatMap((q) =>
  q.company && logoIds[q.company] ? [{ logo: logoIds[q.company]!, quote: q.quote, name: q.name ?? "", company: q.company }] : []
)
