// Copy from the current qdrant.tech (read 2026-11-21), verbatim, for the sections' examples in the studio, the docs
// and the page builder. Never invent copy: when the site has none for a slot, the slot stays empty. Long paragraphs that weren't captured word for word are left out rather than paraphrased.

export type Link = { label: string; href: string }

export type MenuItem = Link & { tag?: string; icon?: string }
export type MenuGroup = { title?: string; items: MenuItem[] }
// `hidden` keeps a menu out of the bar and the phone sheet while keeping its copy here.
export type Menu = ({ label: string; groups: MenuGroup[] } | (Link & { groups?: undefined })) & {
  hidden?: boolean
}

export const announcement = {
  tag: "1.20",
  text: "Qdrant 1.20: BM25 hybrid search without sparse vectors, and more",
  link: { label: "Read the release notes", href: "https://qdrant.tech/blog/qdrant-1.20.x/" },
}

// The top menu: four menus and Pricing. Icons are Lucide names, chosen for the studio (the site's own icons
// aren't Lucide).
export const menus: Menu[] = [
  {
    label: "Products",
    groups: [
      {
        title: "Deploy",
        // Two columns: the cloud offers (Managed, Hybrid, Private), then the open-source engine, Edge and Serverless
        // (design lead, 2026-12-15).
        items: [
          { label: "Qdrant Managed Cloud", href: "/cloud/", icon: "Cloud" },
          { label: "Qdrant Hybrid Cloud", href: "/hybrid-cloud/", icon: "Layers" },
          { label: "Qdrant Private Cloud", href: "/private-cloud/", icon: "ShieldCheck" },
          { label: "Qdrant Vector Search Engine", href: "/qdrant-vector-database/", icon: "Database" },
          { label: "Qdrant Edge", href: "/edge/", tag: "Beta", icon: "Cpu" },
          { label: "Qdrant Serverless", href: "/serverless/", tag: "Waitlist", icon: "Zap" },
        ],
      },
      {
        // The Products menu's Updates (design lead, 2026-12-02), in the menu since 2026-12-15.
        title: "Updates",
        items: [
          { label: "Changelog", href: "/changelog/", icon: "ScrollText" },
          { label: "Roadmap", href: "/roadmap/", icon: "Route" },
        ],
      },
    ],
  },
  {
    label: "Solutions",
    // Hidden for now (design lead, 2026-11-23).
    hidden: true,
    groups: [
      {
        title: "Use Cases",
        items: [
          { label: "RAG", href: "/rag/", icon: "BookOpen" },
          { label: "Recommendation Systems", href: "/recommendations/", icon: "ThumbsUp" },
          { label: "Advanced Search", href: "/advanced-search/", icon: "Search" },
          { label: "Data Analysis & Anomaly Detection", href: "/data-analysis-anomaly-detection/", icon: "ChartScatter" },
          { label: "AI Agents", href: "/ai-agents/", icon: "Bot" },
        ],
      },
      {
        title: "Industries",
        items: [
          { label: "E-commerce", href: "/e-commerce/", icon: "ShoppingCart" },
          { label: "Legal Tech", href: "/legal-tech/", icon: "Scale" },
          { label: "Hospitality & Travel", href: "/hospitality-and-travel/", icon: "Plane" },
          { label: "HR Tech", href: "/hr-tech/", icon: "Users" },
          { label: "Healthcare Tech", href: "/healthcare/", icon: "HeartPulse" },
        ],
      },
    ],
  },
  {
    label: "Developers",
    groups: [
      {
        title: "Build",
        items: [
          { label: "Documentation", href: "/documentation/", icon: "FileText" },
          { label: "API Reference", href: "https://api.qdrant.tech/api-reference", icon: "Braces" },
          { label: "GitHub", href: "https://github.com/qdrant/qdrant", icon: "GitBranch" },
          { label: "Blog", href: "/blog/", icon: "Newspaper" },
        ],
      },
      {
        title: "Learn",
        items: [
          { label: "Guides", href: "/documentation/guides/", icon: "Compass" },
          { label: "Articles", href: "/articles/", icon: "BookOpenText" },
          { label: "Courses", href: "/course/", icon: "GraduationCap" },
          { label: "Tutorials", href: "/learn/examples/", icon: "SquareTerminal" },
        ],
      },
      {
        title: "Join",
        items: [
          { label: "Community", href: "/community/", icon: "MessagesSquare" },
          { label: "Events", href: "/events/", icon: "CalendarDays" },
          { label: "Qdrant Stars", href: "/stars/", icon: "Star" },
          { label: "Startup Program", href: "/qdrant-for-startups/", icon: "Rocket" },
        ],
      },
    ],
  },
  {
    label: "Resources",
    groups: [
      {
        title: "Implement",
        items: [
          { label: "Partners", href: "/partners/", icon: "Handshake" },
          { label: "Services", href: "/services/", icon: "Wrench" },
          { label: "Integrations", href: "/integrations/", icon: "Puzzle" },
          { label: "Migration", href: "/documentation/migration-guidance/", icon: "ArrowRightLeft" },
        ],
      },
      {
        title: "Trust",
        items: [
          { label: "Security", href: "/security/", icon: "Lock" },
          { label: "Trust Center", href: "https://qdrant.to/trust-center", icon: "BadgeCheck" },
          { label: "Bug Bounty", href: "/security/bug-bounty-program/", icon: "Bug" },
          // The security advisories, linked from the new design's menu so the page isn't orphaned (design lead,
          // 2026-12-16; the old design's header linked it).
          { label: "Security Incidents", href: "/security/incidents/", icon: "ShieldExclamationPoint" },
        ],
      },
    ],
  },
  { label: "Pricing", href: "/pricing/" },
]

export const navActions = {
  login: { label: "Log in", href: "https://cloud.qdrant.io/login" },
  contact: { label: "Contact Us", href: "/contact-us/" },
  start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
}

export const homeHero = {
  title: "High-Performance Vector Search at Scale",
  // Both sentences, word for word (read again 2026-11-26).
  description:
    "Qdrant helps you build the AI retrieval you want. Ship high performance, full-feature vector search at any scale and with any deployment model.",
  primary: { label: "Start Free in Qdrant Cloud", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "See How It Works", href: "/qdrant-vector-database/" },
  // The prompt is copied, not shown; the marks are the agents it's for (design lead, 2026-11-24).
  snippet: { label: "Give this to your agent", text: "set up qdrant with https://qdrant.tech/llms.txt", agents: ["claude", "codex", "cursor"] as ("claude" | "codex" | "cursor")[] },
  trust: [
    { label: "35k+ GitHub Stars", icon: "Star" },
    { label: "60k+ Community Members", icon: "Users" },
    { label: "Rust Powered", icon: "Cog" },
    { label: "SOC2 & HIPAA compliant", icon: "ShieldCheck" },
  ],
}

export const cloudHero = {
  title: "Build Fast, Accurate Vector Search at Scale with Qdrant Cloud",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  pills: ["Predictable P99 Latency", "Native Hybrid + Multimodal", "SOC 2 + HIPAA + GDPR"],
}

// Copy as in the website repo's pricing copy refresh (landing_page PR 3368; PMM, 2026-12-15).
export const pricingHero = {
  title: "Qdrant Cloud Pricing",
  description:
    "Start free. Scale to production with fully managed vector search. Meet all enterprise security and compliance requirements.",
  // Start Free first (landing_page #3368, 2026-12-14), and the pricing calculator as a link under the buttons, as on
  // the live site's hero (Head of Growth, 2026-12-15 website check-in: no sizing calculator on the page).
  primary: { label: "Start Free", href: "https://cloud.qdrant.io" },
  secondary: { label: "Talk to Our Team", href: "/contact-us/" },
  note: { text: "", link: { label: "Try our Pricing Calculator", href: "https://cloud.qdrant.io/calculator" } },
}

export const closingCta = {
  title: "Engines Ready. Awaiting Your Command.",
  description: "Cloud Quickstart - spin up a cluster in seconds.",
  primary: { label: "Start Free in Qdrant Cloud", href: "https://cloud.qdrant.io/signup" },
}

export const footer = {
  // The status page's link beside the copyright, with Qdrant's live status (design lead, 2026-12-12; lib/status-link.tsx).
  status: { href: "https://status.qdrant.io/" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "Qdrant Vector Search Engine", href: "/qdrant-vector-database/" },
        { label: "Qdrant Managed Cloud", href: "/cloud/" },
        { label: "Qdrant Hybrid Cloud", href: "/hybrid-cloud/" },
        { label: "Qdrant Edge (Beta)", href: "/edge/" },
        { label: "Qdrant Serverless (Waitlist)", href: "/serverless/" },
      ],
    },
    {
      title: "Developers",
      links: [
        { label: "Documentation", href: "/documentation/" },
        { label: "API Reference", href: "https://api.qdrant.tech/api-reference" },
        { label: "GitHub", href: "https://github.com/qdrant/qdrant" },
        { label: "Learn", href: "/learn/" },
        { label: "Status Page", href: "https://status.qdrant.io/" },
      ],
    },
    {
      title: "Community",
      links: [
        { label: "Community", href: "/community/" },
        { label: "Blog", href: "/blog/" },
        { label: "Events", href: "/events/" },
        { label: "Qdrant Stars", href: "/stars/" },
        { label: "Startup Program", href: "/qdrant-for-startups/" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about-us/" },
        { label: "Customers", href: "/customers/" },
        { label: "Partners", href: "/partners/" },
        { label: "Services", href: "/services/" },
        { label: "Careers", href: "https://qdrant.to/jobs" },
      ],
    },
  ],
  newsletter: {
    title: "Sign up for Qdrant updates",
  },
  // The legal bar's links, at qdrant.tech's paths (content/legal.ts). Cookie Consent opens the site's consent settings,
  // so it has no page (responsiveness check PR: the links had no href).
  legal: [
    { label: "Terms", href: "/legal/terms_and_conditions/" },
    { label: "Privacy Policy", href: "/legal/privacy-policy/" },
    { label: "Impressum", href: "/legal/impressum/" },
    { label: "Recruitment Privacy Policy", href: "/legal/recruitment-privacy-policy/" },
    { label: "Cookie Consent" },
  ],
  copyright: "© 2026 Qdrant.",
}

// The cookie consent banner and preference center (sections/cookie-consent.tsx), word for word from the site's
// OneTrust settings (its Europe rule set, read from cdn.cookielaw.org on 2026-12-16), with the categories in its order.
// OneTrust shows them on qdrant.tech; the kit is the design they're styled to.
export const cookieConsent = {
  title: "About cookies on this site",
  text: "We use cookies to collect and analyze information on site performance and usage, to provide social media features, and to enhance and customize content and advertisements.",
  policy: { label: "Learn more", href: "/legal/privacy-policy/#cookies-and-web-beacons" },
  accept: "Accept All Cookies",
  reject: "Reject All",
  settings: "Cookies Settings",
  preferences: {
    title: "Privacy Preference Center",
    intro: [
      "Cookies used on the site are categorized, and below, you can read about each category and allow or deny some or all of them. When categories that have been previously allowed are disabled, all cookies assigned to that category will be removed from your browser.",
      "Additionally, you can see a list of cookies assigned to each category and detailed information in the cookie declaration.",
    ],
    more: { label: "More information", href: "/legal/privacy-policy/#cookies-and-web-beacons" },
    allowAll: "Allow All",
    heading: "Manage Consent Preferences",
    alwaysActive: "Always Active",
    categories: [
      {
        name: "Targeting Cookies",
        description:
          "These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites. They do not store directly personal information, but are based on uniquely identifying your browser and internet device. If you do not allow these cookies, you will experience less targeted advertising.",
      },
      {
        name: "Functional Cookies",
        description:
          "These cookies enable the website to provide enhanced functionality and personalisation. They may be set by us or by third party providers whose services we have added to our pages. If you do not allow these cookies then some or all of these services may not function properly.",
      },
      {
        name: "Social Media Cookies",
        description:
          "These cookies are set by a range of social media services that we have added to the site to enable you to share our content with your friends and networks. They are capable of tracking your browser across other sites and building up a profile of your interests. This may impact the content and messages you see on other websites you visit. If you do not allow these cookies you may not be able to use or see these sharing tools.",
      },
      {
        name: "Strictly Necessary Cookies",
        alwaysActive: true,
        description:
          "These cookies are necessary for the website to function and cannot be switched off in our systems. They are usually only set in response to actions made by you which amount to a request for services, such as setting your privacy preferences, logging in or filling in forms. You can set your browser to block or alert you about these cookies, but some parts of the site will not then work. These cookies do not store any personally identifiable information.",
      },
      {
        name: "Performance Cookies",
        description:
          "These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular and see how visitors move around the site. All information these cookies collect is aggregated and therefore anonymous. If you do not allow these cookies we will not know when you have visited our site, and will not be able to monitor its performance.",
      },
    ],
    reject: "Reject All",
    confirm: "Confirm My Choices",
  },
}
