// The Color page's Guidelines tab (design lead, 2026-11-30): how to use Qdrant's colors, for the brand, the website and
// the product, in nine sections, built with the design lead from Docusign's and GitHub's guidelines as references.
// Sections are decided one by one: a decided one names who decided it and when, a proposed one is a draft to review
// here. Once a section is decided it's written into primitives/colors/README.md ("Using color"), the creatives' part
// into guidelines/README.md (with the visual designer's yes) and the website's into web/guidelines.ts.

export type GuideStatus = "decided" | "proposed"

export type GuideRule = {
  lead: string
  text: string
  kind?: "must" | "never" | "suggest"
}

export type GuideSection = {
  id: string
  title: string
  status: GuideStatus
  decided?: string
  // Who still has to say yes, when the design lead's decision isn't enough (brand rules: the visual designer).
  review?: string
  summary: string
  rules: GuideRule[]
}

export const guideSections: GuideSection[] = [
  {
    id: "tiers",
    title: "Philosophy and tiers",
    status: "decided",
    decided: "Design lead, 2026-11-30",
    summary:
      "Qdrant is a neutral brand with two accents. Neutrals carry the page, amaranth and indigo carry the brand, and the rest of the palette is for illustration, icons, diagrams and data.",
    rules: [
      {
        lead: "Neutrals are the canvas.",
        text: "Backgrounds, surfaces, text and borders. Dark is the default.",
      },
      {
        lead: "Amaranth is the brand color.",
        text: "In brand and marketing it's the accent: the logo's brandmark and the primary call to action, the exclamation mark on the page.",
      },
      {
        lead: "Indigo is the secondary color in brand and marketing.",
        text: "Patterns, links, nodes, active states and focus. It carries more area than amaranth.",
      },
      {
        lead: "In product, indigo is the accent.",
        text: "Amaranth can read as a warning in an interface, so the product uses it only in the logo.",
        kind: "must",
      },
      {
        lead: "Supporting colors tell the story.",
        text: "Teal, blue, cyan, purple, green and orange are for illustration, icons, diagrams, data viz, code and product areas, never for text blocks or surfaces.",
      },
      {
        lead: "Status colors only say how something went.",
        text: "Error red, warning orange, info blue, success teal, through the status roles.",
      },
      {
        lead: "Pink is expressive only.",
        text: "Never a brand mark or a call to action.",
      },
    ],
  },
  {
    id: "proportions",
    title: "Proportions",
    status: "decided",
    decided: "Design lead, 2026-11-30, kept for now to review here",
    review:
      "The Brand rows and how often each colorway is used need the visual designer's yes",
    summary:
      "How much of the area each color takes, in three contexts. In Brand one family carries the piece, through the pattern's colorway. On the website and in the product, neutral does. Read them by eye on the finished piece: they're guides, and the never rules stay the hard limits.",
    rules: [
      {
        lead: "Amaranth is the button and the brandmark.",
        text: "In every context. It covers large areas only in an amaranth colorway, and only with a yes.",
        kind: "must",
      },
      {
        lead: "Brand: one family carries the piece.",
        text: "The pattern's colorway takes most of the area, measured on 16 approved creatives (2026-11-25 to 11-30): indigo 80 to 85%, amaranth 1 to 2%, white text about 4%.",
      },
      {
        lead: "Brand, across creatives: about 7 in 10 indigo, 2 in 10 dark neutral, 1 in 10 amaranth.",
        text: "This is the color ratio guidelines/README.md left to be defined. Teal stays on hold.",
      },
      {
        lead: "Website and product: neutral carries the page.",
        text: "Website about 85 neutral, 8 indigo, 2 amaranth and 5 supporting colors. Product about 90 neutral, 5 indigo, 5 status and charts, and no amaranth. Estimates, to measure on real pages.",
      },
    ],
  },
  {
    id: "themes",
    title: "Dark and light",
    status: "decided",
    decided: "Design lead, 2026-11-30",
    review: "Light in creatives needs the visual designer's yes",
    summary:
      "Dark is space, depth and technical confidence: where the brand starts. Light is calm, open and made for reading. The website lets the reader switch, the product follows the system, and creatives stay dark while light patterns are on hold.",
    rules: [
      {
        lead: "Dark is the default.",
        text: "Creatives, the website and slides start dark.",
      },
      {
        lead: "The website is dark, and the reader can switch to light.",
        text: "Every section and visual works in both themes. A page is always all one theme, never a light run inside a dark page (design lead, 2026-11-21).",
        kind: "must",
      },
      {
        lead: "The product follows the system.",
        text: "Qdrant Cloud takes the operating system's setting, dark or light.",
      },
      {
        lead: "Light is for reading.",
        text: "Documents, and print where it suits: print can be either theme (visual designer, 2026-11-26).",
      },
      {
        lead: "Light in creatives: a light card or a plain light background.",
        text: "A white card on a dark pattern, or a plain light background for documents and print. Light-pattern creatives wait until the visual designer takes them off hold (2026-11-26).",
        kind: "must",
      },
      {
        lead: "A role keeps its job in both themes.",
        text: "The same token reads right in dark and light: text, links and icons take a lighter step on dark (400) and a darker one on light (700).",
      },
    ],
  },
  {
    id: "pairings",
    title: "Approved pairings",
    status: "decided",
    decided: "Design lead, 2026-11-30",
    review: "The pattern columns need the visual designer's yes",
    summary:
      "What goes on what, for every surface we use: neutrals, the soft tints, the patterns and a light card on a pattern. A pairing that isn't here needs a contrast check first.",
    rules: [
      {
        lead: "Titles and body text sit on neutrals or a dark pattern.",
        text: "White on dark surfaces and patterns, neutral-900 on light ones and on a light card.",
        kind: "must",
      },
      {
        lead: "Small text on a soft tint, labels on a solid.",
        text: "A kicker, chip or tag on its family's tint, in that family's text color (primary.text on primary.subtle, secondary.text on secondary.subtle). A button label on a 600 solid. Never a title or paragraph on a solid amaranth or indigo fill.",
        kind: "must",
      },
      {
        lead: "On an indigo pattern, links, marks and icons are white.",
        text: "Indigo on indigo blends in. Indigo marks sit on neutrals, a light card or their own tint.",
        kind: "must",
      },
      {
        lead: "Never amaranth on amaranth.",
        text: "On an amaranth pattern, the White logo and the button on the pattern's dark part (visual designer, 2026-11-16).",
        kind: "never",
      },
      {
        lead: "Keep amaranth apart from red.",
        text: "On marketing pages and forms, errors show in red text and icons through the status roles, never next to the amaranth button. In the product the accent is indigo, so they don't meet.",
        kind: "never",
      },
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    status: "proposed",
    summary:
      "Every text pair passes WCAG 2.2 AA in both themes. The grid below is computed from the tokens, so it can't drift from them.",
    rules: [
      {
        lead: "Body text at 4.5:1 or more.",
        text: "Text from 24px at 3:1 or more.",
        kind: "must",
      },
      {
        lead: "Controls, icons and focus rings at 3:1.",
        text: "Against what's next to them: a field's border, an icon on its tile, a ring around a button.",
        kind: "must",
      },
      {
        lead: "Use the contrast steps.",
        text: "Colored text and icons: 400 or lighter on dark, 700 or darker on light. White labels on a 600 fill (700 for orange, green, teal and cyan).",
      },
      {
        lead: "A contrast fail is a hard stop.",
        text: "A creative that fails is never shown, recommended or delivered (visual designer, 2026-11-16). Charts never rely on color alone.",
        kind: "never",
      },
    ],
  },
  {
    id: "gradients",
    title: "Gradients and textures",
    status: "proposed",
    summary:
      "Gradients stay inside one family, from near-black to the family's color, like the patterns. The amaranth to indigo gradient isn't used anywhere yet.",
    rules: [
      {
        lead: "One family, dark to its color.",
        text: "Patterns run from near-black (975) to the family's 800 or 900. Headshot backgrounds run 975 to 700 in the pattern's family (visual designer, 2026-11-25).",
      },
      {
        lead: "gradient.brand is unused.",
        text: "Amaranth to indigo, for hero moments, but nothing uses it. Keep it and say where it belongs, or drop it.",
      },
      {
        lead: "No gradient on text.",
        text: "Titles and labels are flat.",
        kind: "never",
      },
      {
        lead: "Glows and textures live in sections and illustrations.",
        text: "In palette colors, behind the content, softer on light. Never in the design system's components. Qbot keeps its own glow (design lead, 2026-11-16 and 11-30).",
      },
    ],
  },
  {
    id: "product-areas",
    title: "Product areas",
    status: "proposed",
    summary:
      "Each product has one supporting family, as GitHub gives each product area its own color. It shows on that product's pages in illustrations, icon tiles and diagrams. The accents don't change: the button stays amaranth and links stay indigo.",
    rules: [
      {
        lead: "One family per product, always the same.",
        text: "The order the Products menu already uses: Vector Search Engine indigo, Managed Cloud teal, Hybrid Cloud blue, Private Cloud purple, Edge cyan, Serverless green.",
      },
      {
        lead: "Only in illustration, icon tiles and diagrams.",
        text: "Never on buttons, links, nodes, text blocks or surfaces.",
        kind: "never",
      },
      {
        lead: "Teal is on hold in creatives.",
        text: "Managed Cloud's teal is fine on the website, but not as a pattern colorway until the council approves it.",
      },
    ],
  },
  {
    id: "illustration",
    title: "Illustration, icons and data viz",
    status: "proposed",
    summary:
      "Where the supporting colors live. Icons sit on a tinted tile, code has syntax colors, and charts take the data viz colors in order.",
    rules: [
      {
        lead: "Icons have color, never amaranth.",
        text: "A tile tinted with a family, the icon in its solid: 400 on dark, 600 on light. Indigo by default (design lead, 2026-11-21).",
      },
      {
        lead: "Illustrations use the other ramps.",
        text: "Not only amaranth and indigo. At most two supporting families per illustration, plus neutrals and indigo (design lead, 2026-11-30; the limit is proposed).",
      },
      {
        lead: "Code is colored by role.",
        text: "Keywords purple, functions blue, types teal, strings orange, numbers green, constants indigo, properties cyan, comments muted. Never amaranth or red (design lead, 2026-11-24).",
      },
      {
        lead: "One data viz order.",
        text: "Creatives start charts with amaranth and indigo, product charts skip them. Pick one for both.",
      },
    ],
  },
  {
    id: "misuse",
    title: "Misuse",
    status: "proposed",
    summary:
      "The mistakes to avoid, in one place. Most are already rules somewhere in the repo.",
    rules: [],
  },
]

// The color shares by context: Brand by colorway (measured on approved creatives), Website and Product estimated.
export type ShareKey =
  | "neutral"
  | "text"
  | "indigo"
  | "amaranth"
  | "supporting"
  | "status"
  | "imagery"
  | "card"

export type Share = { key: ShareKey; value: number; note?: string }

export const shareLabels: Record<ShareKey, string> = {
  neutral: "Neutral",
  text: "White text",
  indigo: "Indigo",
  amaranth: "Amaranth",
  supporting: "Supporting colors",
  status: "Status and charts",
  imagery: "Space imagery",
  card: "White card",
}

export type BrandRatio = {
  id: string
  name: string
  when: string
  measured: string
  shares: Share[]
  // The pattern behind the example: a preset from brand-assets/patterns and its colorway index.
  pattern?: { preset: string; colorway: number }
  example?: "text" | "card"
}

export const brandRatios: BrandRatio[] = [
  {
    id: "indigo",
    name: "Indigo colorway",
    when: "The default, about 7 creatives in 10",
    measured: "Hexagon, Motion Streaks, Pulse, Rings and the code window",
    shares: [
      { key: "indigo", value: 80, note: "the pattern, near-black to 800" },
      { key: "neutral", value: 14 },
      { key: "text", value: 4 },
      { key: "amaranth", value: 2, note: "button and brandmark" },
    ],
    pattern: { preset: "generative-hexagon-pattern", colorway: 0 },
    example: "text",
  },
  {
    id: "neutral",
    name: "Dark neutral colorway",
    when: "About 2 in 10",
    measured: "Color-Sliced-B with Qbot",
    shares: [
      { key: "neutral", value: 90, note: "the pattern" },
      { key: "text", value: 6 },
      { key: "indigo", value: 2 },
      { key: "amaranth", value: 2, note: "button and brandmark" },
    ],
    pattern: { preset: "motion-streaks-pattern-b", colorway: 3 },
    example: "text",
  },
  {
    id: "amaranth",
    name: "Amaranth colorway",
    when: "For impact, about 1 in 10, only with a yes",
    measured: "Dash, Motion Streaks and Pulse with Qbot",
    shares: [
      { key: "amaranth", value: 72, note: "the pattern, near-black to 800" },
      { key: "neutral", value: 24 },
      { key: "text", value: 4 },
    ],
    pattern: { preset: "motion-streaks-pattern-b", colorway: 1 },
    example: "text",
  },
  {
    id: "card",
    name: "Light card on a pattern",
    when: "Guides and reports",
    measured: "The Field Guide card, light",
    shares: [
      { key: "indigo", value: 55, note: "the pattern" },
      { key: "card", value: 40 },
      { key: "neutral", value: 3 },
      { key: "amaranth", value: 2 },
    ],
    pattern: { preset: "generative-hexagon-pattern", colorway: 0 },
    example: "card",
  },
  {
    id: "imagery",
    name: "Space imagery",
    when: "When the main visual is the astronaut",
    measured: "The Community Call astronaut",
    shares: [
      { key: "imagery", value: 45, note: "the image's own colors" },
      { key: "neutral", value: 37 },
      { key: "text", value: 9 },
      { key: "indigo", value: 8 },
      { key: "amaranth", value: 1 },
    ],
  },
]

// How often each colorway is used, over ten creatives in a feed: pattern presets and colorway indexes, in order.
export const feed: {
  preset: string
  colorway: number
  family: "indigo" | "neutral" | "amaranth"
}[] = [
  { preset: "generative-hexagon-pattern", colorway: 0, family: "indigo" },
  { preset: "motion-streaks-pattern-b", colorway: 0, family: "indigo" },
  { preset: "color-sliced-pattern-b", colorway: 3, family: "neutral" },
  { preset: "generative-pulse-pattern", colorway: 0, family: "indigo" },
  { preset: "generative-rings-pattern", colorway: 0, family: "indigo" },
  { preset: "motion-streaks-pattern-b", colorway: 1, family: "amaranth" },
  { preset: "generative-dash-pattern", colorway: 0, family: "indigo" },
  { preset: "motion-streaks-pattern-b", colorway: 3, family: "neutral" },
  { preset: "color-sliced-pattern-b", colorway: 1, family: "indigo" },
  { preset: "generative-burst-pattern", colorway: 0, family: "indigo" },
]

export const websiteShares: Share[] = [
  { key: "neutral", value: 85, note: "surfaces and text" },
  {
    key: "indigo",
    value: 8,
    note: "links, nodes, active states, the Space pattern",
  },
  {
    key: "supporting",
    value: 5,
    note: "illustrations, icon tiles, diagrams, code",
  },
  { key: "amaranth", value: 2, note: "primary buttons, brandmark" },
]

export const productShares: Share[] = [
  { key: "neutral", value: 90 },
  { key: "indigo", value: 5, note: "primary button, focus, selection, checks" },
  { key: "status", value: 5, note: "badges, alerts and charts" },
]

// The product families (proposed): the order of the Products menu's tiles (web/sections/navbar.tsx, toneAt).
export const productAreas = [
  { name: "Vector Search Engine", family: "indigo", icon: "search" },
  { name: "Managed Cloud", family: "teal", icon: "cloud" },
  { name: "Hybrid Cloud", family: "blue", icon: "globe" },
  { name: "Private Cloud", family: "purple", icon: "lock" },
  { name: "Edge", family: "cyan", icon: "bot" },
  { name: "Serverless", family: "green", icon: "zap" },
] as const
