// The Color page's Guidelines tab (design lead, 2026-11-30): how to use Qdrant's colors, for the brand, the website and
// the product, in nine sections, built with the design lead from Docusign's and GitHub's guidelines as references.
// Sections are decided one by one: a decided one names who decided it and when; one "to review" was drafted at the
// design lead's request, to review here; a proposed one is a draft still open. Once a section is decided it's written
// into primitives/colors/README.md ("Using color"), the creatives' part into guidelines/README.md (with the visual
// designer's yes) and the website's into web/guidelines.ts.

export type GuideStatus = "decided" | "review" | "proposed"

// Sections the design lead asked Claude to finish, to review later in the studio (2026-11-30).
const DRAFTED = "Drafted 2026-11-30 at the design lead's request, to review"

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
    status: "review",
    decided: DRAFTED,
    summary:
      "Every text pair passes WCAG 2.2 AA in both themes, and nothing is said by color alone. The grid below is computed from the tokens, so it can't drift from them. It found one gap: links inside a paragraph can't be told from the text by color alone.",
    rules: [
      {
        lead: "Body text at 4.5:1 or more.",
        text: "Text from 24px at 3:1 or more. Placeholders and disabled text are exempt, and use text.disabled.",
        kind: "must",
      },
      {
        lead: "Controls, icons and focus rings at 3:1.",
        text: "Against what's next to them: a field's border, an icon on its tile, a button on the page.",
        kind: "must",
      },
      {
        lead: "Use the contrast steps.",
        text: "Colored text and icons: 400 or lighter on dark, 700 or darker on light. White labels on a 600 fill (700 for orange, green, teal and cyan).",
      },
      {
        lead: "Links in running text are underlined.",
        text: "WCAG asks a link in a paragraph to differ from its text by 3:1 or by more than color. Indigo against the body text is 2.8:1 on dark and 2.1:1 on light, so underline links inside paragraphs. Links that stand alone (Read more, menus, card titles) stay as they are. This changes the website's links, which underline only on hover today.",
        kind: "must",
      },
      {
        lead: "Never by color alone.",
        text: "A status badge has its word or icon, a chart its labels or a legend, an error its message.",
        kind: "never",
      },
      {
        lead: "A contrast fail is a hard stop.",
        text: "A creative that fails is never shown, recommended or delivered (visual designer, 2026-11-16).",
        kind: "never",
      },
    ],
  },
  {
    id: "gradients",
    title: "Gradients and textures",
    status: "review",
    decided: DRAFTED,
    review:
      "Dropping gradient.brand changes a primitive, so it needs the visual designer's yes",
    summary:
      "A gradient stays inside one family, from near-black to the family's color, like the patterns. Three are named, plus the headshot backgrounds. gradient.brand, amaranth into indigo, is unused and mixes the two accents in one large area, so the draft drops it.",
    rules: [
      {
        lead: "Three tonal gradients.",
        text: "Indigo depth (indigo 975 to 800), Amaranth depth (amaranth 975 to 800, with a yes) and Night (neutral 1000 to 800): the patterns' colorways, and the only gradients for backgrounds.",
        kind: "must",
      },
      {
        lead: "Headshots take their pattern's family.",
        text: "975 to 700, behind the cutouts (visual designer, 2026-11-25). gradient.headshot stays the headshot parts' default.",
      },
      {
        lead: "Drop gradient.brand.",
        text: "Nothing uses it, and amaranth into indigo puts both accents in one area, against one family carrying a piece.",
      },
      {
        lead: "No gradient on text.",
        text: "Titles and labels are flat.",
        kind: "never",
      },
      {
        lead: "Glows are indigo.",
        text: "A website glow or light is indigo, or the product's family on its pages, behind the content and softer on light. The Space pattern's light keeps its blues. Never a glow or colored shadow in a design-system component, and Qbot keeps its own (design lead, 2026-11-16 and 11-30).",
      },
    ],
  },
  {
    id: "product-areas",
    title: "Product areas",
    status: "review",
    decided: DRAFTED,
    summary:
      "Each product has one supporting family, as GitHub gives each product area its own color, in the order the Products menu uses. On that product's page, its family leads the visuals. The accents don't change: the button stays amaranth, links and nodes stay indigo.",
    rules: [
      {
        lead: "One family per product, always the same.",
        text: "Vector Search Engine indigo, Managed Cloud teal, Hybrid Cloud blue, Private Cloud purple, Edge cyan, Serverless green.",
        kind: "must",
      },
      {
        lead: "On its page, the product's family leads the visuals.",
        text: "Its icon tiles, the hero visual's accents, and the diagrams' second color. The home page and pages about several products cycle the families instead.",
      },
      {
        lead: "Never on buttons, links, nodes, text blocks or surfaces.",
        text: "A product's family is for its visuals only.",
        kind: "never",
      },
      {
        lead: "Blue and teal are also status colors.",
        text: "On Hybrid Cloud's and Managed Cloud's pages they stay in visuals, never on a badge that could read as info or success.",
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
    status: "review",
    decided: DRAFTED,
    review:
      "One data viz order for creatives changes the primitives' dataviz roles, so it needs the visual designer's yes",
    summary:
      "Where the supporting colors live. Icons sit on a tinted tile, diagrams are indigo with one amaranth mark, charts take one order everywhere, and code has syntax colors.",
    rules: [
      {
        lead: "Icons have color, never amaranth.",
        text: "A tile tinted with a family, the icon in its solid: 400 on dark, 600 on light. Indigo by default, the product's family on its page (design lead, 2026-11-21).",
      },
      {
        lead: "Illustrations: two supporting families at most.",
        text: "Plus neutrals and indigo. On a product's page, its family first (illustrations use the other ramps: design lead, 2026-11-30).",
      },
      {
        lead: "Diagrams are indigo, with one amaranth mark.",
        text: "Depth in indigo (950 to 600 on dark, 50 to 200 on light), lines and labels in neutrals, and amaranth only on the one thing that matters: the top result, the anomaly. As the website's diagrams do today.",
      },
      {
        lead: "One chart order for creatives and product.",
        text: "Teal, blue, orange, purple, green, cyan: the data viz colors after the brand ones, as product charts use them. Charts are not the brand's voice, so no amaranth.",
        kind: "must",
      },
      {
        lead: "In a comparison, Qdrant is indigo.",
        text: "A benchmark puts Qdrant's series in indigo and the others in neutrals, so the eye goes to it.",
      },
      {
        lead: "Code is colored by role.",
        text: "Keywords purple, functions blue, types teal, strings orange, numbers green, constants indigo, properties cyan, comments muted. Never amaranth or red (design lead, 2026-11-24).",
      },
    ],
  },
  {
    id: "misuse",
    title: "Misuse",
    status: "review",
    decided: DRAFTED,
    summary:
      "The mistakes to avoid, in one place. Most are already rules somewhere in the repo; the rest come from the sections above.",
    rules: [],
  },
  {
    id: "website",
    title: "The website's color theme",
    status: "review",
    decided: DRAFTED,
    summary:
      "How color runs down a qdrant.tech page. Neutral carries it, with color at the hero and the closing call to action and quiet in between. Indigo is the thread, amaranth marks the actions, and each product's page leads its visuals with its family.",
    rules: [
      {
        lead: "Sections share the page's surface.",
        text: "Rails, seams and nodes separate them, not color bands. A raised band at most once a page, to set one block apart, like the closing call to action.",
      },
      {
        lead: "Color peaks at the top and the end.",
        text: "The hero carries the Space pattern and its indigo light. The middle stays neutral, with color only in icon tiles, diagrams and code. The closing call to action is the last peak.",
      },
      {
        lead: "Amaranth is the actions and the brandmark.",
        text: "The navbar's button, and one primary button in a section that asks for an action: the hero and the closing call to action. Any other button in that section is secondary, and the sections in between have none in amaranth.",
        kind: "must",
      },
      {
        lead: "Indigo is the thread.",
        text: "Links, nodes and kickers, active tabs and steps, checks, focus, the Space pattern, glows and the diagrams' depth, on every page (design lead, 2026-11-24).",
      },
      {
        lead: "Each product's page leads with its family.",
        text: "Icon tiles, the hero visual's accents and the diagrams' second color. The home page cycles the families, since it covers every product.",
      },
    ],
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
