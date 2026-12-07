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
  shape: { title: "Vector Search in the Shape You Want", description: "Tune speed, accuracy, and cost for each workload, and deploy Qdrant anywhere." },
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
    // Downloads replace the community number (Dec 4 review); the page shows it as a live counter (DownloadsCounter).
    { label: "Downloads", icon: "Download" },
    { label: "Written in Rust", icon: "Cog" },
    { label: "SOC 2 Type II, HIPAA, and GDPR", icon: "ShieldCheck" },
  ],
}

// Why Qdrant: hybrid search first (28 of 53 accounts), no kicker (the Copy Review flagged it). UNREVIEWED: one line
// of gain per row (the audit and the "too wordy" comment), with the mechanism left to the engine page; the row link
// labels; and the description, which drops "runs the same way on every deployment" (the Serverless API differs).
export const relaunchWhy = {
  title: "Filter, Fuse, and Rerank Results Inside the Engine",
  // Dec 4 1:1 (Daniel): the heading stands as a title on its own, and the line with "See How the Engine Works" gets
  // its own block, beside the heading, with a rule before the rows.
  closing: {
    text: "Tune each stage of retrieval to your accuracy, speed, and cost goals.",
    action: { label: "See How the Engine Works", href: "/qdrant-vector-database/" },
  },
  // Dec 3 review: one-stage filtering merges the metadata and strict-filter rows (Neil's heading), "Maximize Recall
  // With Multivectors" (Neil and Daniel), compression moves in from Performance and goes last (search first). Each
  // row's visual flips between code or concept and results in action (Daniel). UNREVIEWED: the new row text.
  // Dec 4 1:1 (Daniel): the rows follow the stages the H2 names, filtering and fusion first.
  rows: [
    { title: "One-Stage Filtering Across Any Metadata", text: "Filter on nested fields, full text, numbers, and geo. Qdrant checks each filter while it searches the graph, so results stay accurate as filters narrow.", link: { label: "Filtering on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Combine Keyword and Semantic Search", text: "Match exact terms and meaning together, with BM25, sparse, and dense results fused by rank or score.", link: { label: "Hybrid Search on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Maximize Recall With Multivectors", text: "Store several vectors per point, such as ColBERT token vectors or image and text embeddings, and score each document on its best-matching parts.", link: { label: "Multivectors on the Engine Page", href: "/qdrant-vector-database/" } },
    { title: "Rerank Top Results With Score Formulas", text: "Boost scores with formulas over payload fields, and diversify the top results with MMR.", link: { label: "Reranking on the Engine Page", href: "/qdrant-vector-database/" } },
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
  // Business outcomes (Meina, 2026-12-07; skill outcome-stats): the tier 1 outcomes lead in the stats band, so the
  // cards carry the rest, each verbatim from its case study (ask_case_studies, 2026-12-07). Dust's RAM stays (Meina,
  // Dec 4: RAM is the cluster bill). Live: Dust (Snowflake, Dec 4), Pathwork, My AskAI, GlassDollar (2026-11-09),
  // Aracor (Closed Won 2026-11-05, open expansion).
  cards: [
    { company: "Aracor", logo: "aracor", value: "90% faster due diligence", text: "Aracor's customers report 90% faster due diligence and 40% fewer legal hours.", href: "/blog/case-study-aracor/" },
    { company: "My AskAI", logo: "my-askai", value: "~75% of requests deflected", text: "My AskAI deflects around 75% of support requests, with a resolution rate in the low to mid 70s.", href: "/blog/case-study-my-askai/" },
    { company: "GlassDollar", logo: "glassdollar", value: "3x more bookmarks", text: "GlassDollar saw 3x more bookmarks in a quarter, driven by more engagement from existing users.", href: "/blog/case-study-glassdollar/" },
    { company: "Dust", logo: "dust", value: "75% less RAM", text: "Dust cut its RAM use by 75% with quantization, and search on large collections dropped from 10 seconds to under one.", href: "/blog/case-study-dust-v2/" },
    { company: "Pathwork", logo: "pathwork", value: "50% monthly growth", text: "Pathwork's usage grows 50% month over month, with thousands of insurance cases processed in a month.", href: "/blog/case-study-pathwork/" },
  ],
}

export const relaunchEnterprise = {
  // Dec 4 1:1: no "you" in headlines, and Daniel's two directions from Dec 3, enterprise-ready or meeting availability
  // and security standards. UNREVIEWED.
  title: "Meet Enterprise Security and High Availability Standards",
  description: "Control access, connect privately, upgrade with zero downtime, and restore from backups.",
  action: { label: "Talk to Our Team", href: "/contact-us/" },
  // Daniel's Dec 4 1:1 flags, all kept (check here before changing this section): multitenancy apart from granular
  // RBAC (Bastian's preference); the private networking services by name; SSO naming AD, LDAP, and Azure; SOC 2
  // Type II, HIPAA, and GDPR; Security and Resilience each link to their own page; no "you" in headlines.
  // Layout (Dec 4 review): Juan's checklist bento. Security is the large tile (access controls, private networking,
  // the SSO providers); Multitenancy, Compliance, Observability, and Resilience in a two-by-two grid beside
  // it, centered, left-aligned, each with a short link named for its subject (Dec 4). Facts: docs cloud-premium (private connectivity and SSO are Premium
  // tier; the SSO providers), security (audit logging), cloud-rbac, manage-data/multitenancy. UNREVIEWED.
  security: {
    title: "Security",
    items: [
      "Granular RBAC",
      "Audit Logging",
      "Vector-Scoped API Keys",
      // Meina, Dec 4: the short form. (GCP calls its service Private Service Connect.)
      "Private Networking With PrivateLink: AWS, GCP, Azure",
    ],
    link: { label: "Review Security", href: "/security/" },
  },
  tiles: [
    // No product page covers multitenancy; the site's engine and cloud pages link it to the docs, so this does too.
    { title: "Multitenancy", text: "Partition tenants by payload in one collection", link: { label: "Isolate Tenants", href: "/documentation/manage-data/multitenancy/" } },
    { title: "Compliance", text: "SOC 2 Type II, HIPAA, and GDPR DPA", link: { label: "See Certifications", href: "/security/#compliance" } },
    { title: "Observability", text: "Prometheus, Grafana, and Datadog", link: { label: "Monitor Clusters", href: "/observability/" } },
    { title: "Resilience", text: "Rolling upgrades, backups, and restore", link: { label: "Plan for Uptime", href: "/resilience/" } },
  ],
}

// The lead layout: an engineer's quote leads (the audit keeps Tripadvisor's revenue figure on its results card).
// Every quote is word for word from its case study, checked Dec 1. Titles from the case studies (Dec 4): Voiceflow
// and OpenTable verbatim; Telekom's describes Arun as leading "engineering and architecture for Deutsche Telekom's AI
// Competence Center", so the title is our wording of that. Liveness checked Dec 3 (Snowflake + Salesforce):
// Voiceflow, OpenTable and Canva each have a paid, contract-billed Cloud account with live clusters queried Dec 2.
// Canva's health is Yellow, with its renewal at Business Selected, closing Dec 16: recheck the week of Dec 7.
export const relaunchQuotes: Quote[] = [
  { quote: "I looked at Qdrant and immediately loved the simplicity, Rust-based efficiency, and memory management capabilities.", name: "Arun Joseph", role: "Engineering and Architecture Lead, AI Competence Center", company: "Deutsche Telekom", link: { label: "Read Case Study", href: "/blog/case-study-deutsche-telekom/" } },
  { quote: "The Qdrant team is very responsive, ships features quickly and is a great partner to build with", name: "Denys Linkov", role: "Machine Learning Team Lead", company: "Voiceflow", link: { label: "Read Case Study", href: "/blog/case-study-voiceflow/" } },
  { quote: "Creating a Qdrant Cloud cluster was one of the easiest parts of the project. It just worked.", name: "Patrick Lombardo", role: "Staff ML Engineer", company: "OpenTable", link: { label: "Read Case Study", href: "/blog/case-study-opentable/" } },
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
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
}

// The logo-hover option (Neil, Dec 3): the quotes the grid shows for the logos that have one.
const logoIds: Record<string, string> = { "Deutsche Telekom": "telekom", Voiceflow: "voiceflow", OpenTable: "opentable", Canva: "canva" }
export const relaunchLogoQuotes = relaunchQuotes.flatMap((q) =>
  q.company && logoIds[q.company] ? [{ logo: logoIds[q.company]!, quote: q.quote, name: q.name ?? "", company: q.company }] : []
)

// Logo refresh (Manuel, via Neil, 2026-12-07 thread): lead with the top customers, Disney, Poshmark, Canva, and Chewy
// (each Closed Won in Salesforce, read 2026-12-07; Snowflake ALL_ACCOUNTS returned no rows that day, so Cloud
// liveness is unchecked). HubSpot (0 Cloud clusters, 2026-11-09) and Flipkart (self-hosted, unverifiable) make room.
// Logos without permission: Manuel's call ("ask for forgiveness"). UNREVIEWED.
export const relaunchLogos = [
  { name: "Disney", logo: "disney" },
  { name: "Poshmark", logo: "poshmark" },
  { name: "Canva", logo: "canva" },
  { name: "Chewy", logo: "chewy" },
  { name: "ServiceNow", logo: "servicenow" },
  { name: "Discord", logo: "discord" },
  { name: "Tripadvisor", logo: "tripadvisor", href: "/blog/case-study-tripadvisor/" },
  { name: "Bayer", logo: "bayer", href: "/blog/case-study-bayer/" },
  { name: "Deutsche Telekom", logo: "telekom", href: "/blog/case-study-deutsche-telekom/" },
  { name: "OpenTable", logo: "opentable", href: "/blog/case-study-opentable/" },
  { name: "Bazaarvoice", logo: "bazaarvoice", href: "/blog/case-study-bazaarvoice/" },
  { name: "Sprinklr", logo: "sprinklr", href: "/blog/case-study-sprinklr/" },
]

// Marquee numbers (Manuel, via Neil, 2026-12-07: "a section with some impressive numbers"; Meina, same day: business
// outcomes, tier 1 customers first). Public figures only. Poshmark's numbers wait for a published case study. UNREVIEWED.
export const relaunchScale = {
  title: "Proven in Production at Global Scale",
  // Tier 1 customers lead (Meina, 2026-12-07). Verbatim from each case study; live: Tripadvisor and Bayer
  // (2026-11-17), Deutsche Telekom and Sprinklr (2026-11-09). Tier 1 with an outcome but unverified, left out:
  // Flipkart (detection from 9 hours to under a minute; self-hosted) and Dailymotion (3x CTR on recommendations;
  // last deal 2024). HubSpot, OpenTable, Bazaarvoice, Disney, Canva, Chewy: no published outcome figure.
  items: [
    { value: "2x to 3x", label: "more revenue from Tripadvisor travelers who use its AI trip planning", href: "/blog/case-study-tripadvisor/" },
    { value: "20%", label: "employee efficiency gain across Bayer's 116K employees", href: "/blog/case-study-bayer/" },
    { value: "2 days", label: "to build a new agent at Deutsche Telekom, down from 15", href: "/blog/case-study-deutsche-telekom/" },
    { value: "30%", label: "lower retrieval infrastructure cost at Sprinklr", href: "/blog/case-study-sprinklr/" },
  ],
}
