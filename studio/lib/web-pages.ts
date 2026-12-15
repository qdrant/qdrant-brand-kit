// The whole pages from web/pages, in Pages (the studio's top menu, design lead, 2026-12-02; 2026-11-26 as a Web tab).
// Add a page here with its route in app/pages/. They're grouped as qdrant.tech's main menu groups them (design lead, 2026-12-02): pages
// outside a menu (Home, Pricing, Contact) first, then Products, Developers and Resources, each in its menu's order.
export type WebPageGroup = "Products" | "Developers" | "Resources" | "Company" | "Legal" | "Paid"

// Company and Legal hold the pages outside the main menu that the footer links to (2026-12-05): the footer's Company
// column and the pages it reaches (Customers, Demo, Brand Resources, the benchmark, Subscribe), then its legal line.
// Paid holds the ad landing pages (/lp/), off every menu, reskinned in the new kit (PMM, 2026-12-10).
// In the Pages bar they go by their name, from their path without /lp/ (design lead, 2026-12-11; their paths until then).
export const webPageGroups: WebPageGroup[] = ["Products", "Developers", "Resources", "Company", "Legal", "Paid"]

export const webPages: { href: string; label: string; group?: WebPageGroup }[] = [
  { href: "/pages/home", label: "Home" },
  // The Dec 14 relaunch draft, for review (PMM, 2026-12-03).
  { href: "/pages/home-relaunch", label: "Home (Dec 14 draft)" },
  { href: "/pages/pricing", label: "Pricing" },
  { href: "/pages/contact", label: "Contact Us" },
  // The Products menu's Deploy pages, in its order (design lead, 2026-11-26).
  { href: "/pages/vector-search-engine", label: "Vector Search Engine", group: "Products" },
  // The relaunch draft, for review (PMM, 2026-12-04).
  { href: "/pages/vector-search-relaunch", label: "Vector Search Engine (Dec 14 draft)", group: "Products" },
  { href: "/pages/managed-cloud", label: "Managed Cloud", group: "Products" },
  { href: "/pages/hybrid-cloud", label: "Hybrid Cloud", group: "Products" },
  { href: "/pages/private-cloud", label: "Private Cloud", group: "Products" },
  { href: "/pages/edge", label: "Edge", group: "Products" },
  { href: "/pages/serverless", label: "Serverless", group: "Products" },
  // Qdrant Cloud's Resilience and Observability pages, outside the menu (2026-12-10; Resilience was a hidden test page
  // from 2026-12-02 until then).
  { href: "/pages/resilience", label: "Resilience", group: "Products" },
  { href: "/pages/observability", label: "Observability", group: "Products" },
  // The Products menu's Updates (design lead, 2026-12-02).
  { href: "/pages/changelog", label: "Changelog", group: "Products" },
  { href: "/pages/roadmap", label: "Roadmap", group: "Products" },
  { href: "/pages/blog", label: "Blog", group: "Developers" },
  { href: "/pages/blog-post", label: "Blog post", group: "Developers" },
  { href: "/pages/community", label: "Community", group: "Developers" },
  { href: "/pages/events", label: "Events", group: "Developers" },
  { href: "/pages/stars", label: "Qdrant Stars", group: "Developers" },
  { href: "/pages/startups", label: "Startup Program", group: "Developers" },
  // The Resources menu: Implement, then Trust (design lead, 2026-12-02).
  { href: "/pages/partners", label: "Partners", group: "Resources" },
  { href: "/pages/services", label: "Services", group: "Resources" },
  { href: "/pages/integrations", label: "Integrations", group: "Resources" },
  { href: "/pages/security", label: "Security", group: "Resources" },
  { href: "/pages/bug-bounty", label: "Bug Bounty", group: "Resources" },
  { href: "/pages/security-incidents", label: "Security Incidents", group: "Resources" },
  { href: "/pages/privacy-policy", label: "Privacy Policy", group: "Legal" },
  { href: "/pages/terms", label: "Terms and Conditions", group: "Legal" },
  { href: "/pages/impressum", label: "Impressum", group: "Legal" },
  { href: "/pages/recruitment-privacy-policy", label: "Recruitment Privacy Policy", group: "Legal" },
  { href: "/pages/subscribe", label: "Subscribe", group: "Company" },
  { href: "/pages/subscribe-confirmation", label: "Subscribe confirmation", group: "Company" },
  { href: "/pages/demo", label: "Demo", group: "Company" },
  { href: "/pages/customers", label: "Customers", group: "Company" },
  { href: "/pages/about", label: "About Us", group: "Company" },
  { href: "/pages/brand-resources", label: "Brand Resources", group: "Company" },
  { href: "/pages/filtered-search-benchmark", label: "Filtered Search Benchmark", group: "Company" },
  // The new /benchmarks page, a draft for the Dec 16 launch: a featured benchmark and a filterable log (PMM, 2026-12-14).
  { href: "/pages/benchmarks-hub", label: "Benchmarks (Dec 16 draft)", group: "Company" },
  // The RAG evaluation guide's download page, an ad landing page too (Dec 10 review).
  { href: "/pages/rag-evaluation-guide", label: "RAG Evaluation Guide", group: "Paid" },
  { href: "/pages/lp/ai", label: "AI", group: "Paid" },
  { href: "/pages/lp/ai-agents", label: "AI Agents", group: "Paid" },
  { href: "/pages/lp/ai-retrieval", label: "AI Retrieval", group: "Paid" },
  { href: "/pages/lp/general-search", label: "General Search", group: "Paid" },
  { href: "/pages/lp/open-source", label: "Open Source", group: "Paid" },
  { href: "/pages/lp/semantic", label: "Semantic", group: "Paid" },
  { href: "/pages/lp/benchmarks-comparison", label: "Benchmarks Comparison", group: "Paid" },
  { href: "/pages/lp/rust", label: "Rust", group: "Paid" },
  { href: "/pages/lp/similarity", label: "Similarity", group: "Paid" },
  { href: "/pages/lp/indexing", label: "Indexing", group: "Paid" },
  { href: "/pages/lp/generative", label: "Generative", group: "Paid" },
  { href: "/pages/lp/general-vector-database", label: "General Vector Database", group: "Paid" },
  { href: "/pages/lp/full-text-search", label: "Full-Text Search", group: "Paid" },
  // The competitor pages, new (batch 3 battlecard drafts, 2026-11-20).
  { href: "/pages/lp/elasticsearch", label: "Elasticsearch", group: "Paid" },
  { href: "/pages/lp/lancedb", label: "LanceDB", group: "Paid" },
  { href: "/pages/lp/turbopuffer", label: "turbopuffer", group: "Paid" },
]
