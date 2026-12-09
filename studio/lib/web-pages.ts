// The whole pages from web/pages, in Pages (the studio's top menu, design lead, 2026-12-02; 2026-11-26 as a Web tab).
// Add a page here with its route in app/pages/. They're grouped as qdrant.tech's main menu groups them (design lead, 2026-12-02): pages
// outside a menu (Home, Pricing, Contact) first, then Products, Developers and Resources, each in its menu's order. The
// Resilience page, a test page, isn't listed (design lead, 2026-12-02); its code stays in web/ for what imports it.
export type WebPageGroup = "Products" | "Developers" | "Resources" | "Company" | "Legal"

// Company and Legal hold the pages outside the main menu that the footer links to (2026-12-05): the footer's Company
// column and the pages it reaches (Customers, Demo, Brand Resources, the benchmark, Subscribe), then its legal line.
export const webPageGroups: WebPageGroup[] = ["Products", "Developers", "Resources", "Company", "Legal"]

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
]
