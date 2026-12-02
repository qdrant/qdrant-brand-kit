// The whole pages from web/pages, in the Pages tab (design lead, 2026-11-26). Add a page here with its route in
// app/web/(views)/pages/. They're grouped as qdrant.tech's main menu groups them (design lead, 2026-12-02): pages
// outside a menu (Home, Pricing, Contact) first, then Products, Developers and Resources, each in its menu's order. The
// Resilience page, a test page, isn't listed (design lead, 2026-12-02); its code stays in web/ for what imports it.
export type WebPageGroup = "Products" | "Developers" | "Resources"

export const webPageGroups: WebPageGroup[] = ["Products", "Developers", "Resources"]

export const webPages: { href: string; label: string; group?: WebPageGroup }[] = [
  { href: "/web/pages/home", label: "Home" },
  { href: "/web/pages/pricing", label: "Pricing" },
  { href: "/web/pages/contact", label: "Contact Us" },
  // The Products menu's Deploy pages, in its order (design lead, 2026-11-26).
  { href: "/web/pages/vector-search-engine", label: "Vector Search Engine", group: "Products" },
  { href: "/web/pages/managed-cloud", label: "Managed Cloud", group: "Products" },
  { href: "/web/pages/hybrid-cloud", label: "Hybrid Cloud", group: "Products" },
  { href: "/web/pages/private-cloud", label: "Private Cloud", group: "Products" },
  { href: "/web/pages/edge", label: "Edge", group: "Products" },
  { href: "/web/pages/serverless", label: "Serverless", group: "Products" },
  // The Products menu's Updates (design lead, 2026-12-02).
  { href: "/web/pages/changelog", label: "Changelog", group: "Products" },
  { href: "/web/pages/roadmap", label: "Roadmap", group: "Products" },
  { href: "/web/pages/blog", label: "Blog", group: "Developers" },
  { href: "/web/pages/blog-post", label: "Blog post", group: "Developers" },
  { href: "/web/pages/community", label: "Community", group: "Developers" },
  { href: "/web/pages/events", label: "Events", group: "Developers" },
  { href: "/web/pages/stars", label: "Qdrant Stars", group: "Developers" },
  { href: "/web/pages/startups", label: "Startup Program", group: "Developers" },
  // The Resources menu: Implement, then Trust (design lead, 2026-12-02).
  { href: "/web/pages/partners", label: "Partners", group: "Resources" },
  { href: "/web/pages/services", label: "Services", group: "Resources" },
  { href: "/web/pages/integrations", label: "Integrations", group: "Resources" },
  { href: "/web/pages/security", label: "Security", group: "Resources" },
  { href: "/web/pages/bug-bounty", label: "Bug Bounty", group: "Resources" },
]
