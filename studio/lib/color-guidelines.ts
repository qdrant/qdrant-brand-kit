// The Color page's Guidelines tab (design lead, 2026-11-30): how to use Qdrant's colors, for the brand, the website and
// the product, in nine sections, built with the design lead from Docusign's and GitHub's guidelines as references.
// The design lead kept them as v1 on 2026-11-30, to edit as more is made. They're written into
// primitives/colors/README.md ("Using color"), the creatives' part into guidelines/README.md and the website's into
// web/guidelines.ts. Still waiting on the visual designer's yes, as brand rules: the Brand proportions and how often
// each colorway is used, light in creatives, the pairings on patterns, dropping gradient.brand, and one data viz
// order for creatives and product (it changes the primitives' dataviz roles).

export type GuideRule = {
  lead: string
  text: string
  kind?: "must" | "never" | "suggest"
}

export type GuideSection = {
  id: string
  title: string
  summary: string
  rules: GuideRule[]
}

export const guideSections: GuideSection[] = [
  {
    id: "tiers",
    title: "Philosophy and tiers",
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
        text: "Teal, blue, purple, green, orange and pink are for illustration, icons, diagrams, data viz and code, never for text blocks or surfaces.",
      },
      {
        lead: "Status colors only say how something went.",
        text: "Error red, warning orange, info blue, success teal, through the status roles.",
      },
    ],
  },
  {
    id: "proportions",
    title: "Proportions",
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
        text: "This is the color ratio guidelines/README.md left to be defined. Teal is approved (visual designer, 2026-12-08); its share isn't set yet, so offer it like amaranth and use it only with a yes.",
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
        text: "Colored text and icons: 400 or lighter on dark, 700 or darker on light. White labels on a 600 fill (700 for orange, green and teal).",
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
    summary:
      "A gradient stays inside one family, from near-black to the family's color, like the patterns. Three are named, plus the headshot backgrounds. gradient.brand, amaranth into indigo, is unused and mixes the two accents in one large area, so it goes.",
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
        text: "A website glow or light is indigo, behind the content and softer on light. The Space pattern's light keeps its blues. Never a glow or colored shadow in a design-system component, and Qbot never has one (design lead, 2026-11-16 and 11-30; Qbot, visual designer, 2026-12-10).",
      },
    ],
  },
  {
    id: "illustration",
    title: "Illustration, icons and data viz",
    summary:
      "Where indigo and the supporting colors live. Illustration, icons and data viz can use any of them (design lead, 2026-11-30), and amaranth only for Qdrant itself and a diagram's one key mark (design lead, 2026-12-01): icons sit on a tinted tile, charts take one order everywhere, and code has syntax colors.",
    rules: [
      {
        lead: "Any secondary or supporting color; amaranth only for Qdrant and the key mark.",
        text: "Illustration, icons and data viz can use indigo or any supporting color: teal, blue, purple, green, orange and pink, with neutrals. No color belongs to a product (design lead, 2026-11-30).",
        kind: "must",
      },
      {
        lead: "Icons sit on a tinted tile.",
        text: "A tile tinted with a family, the icon in its solid: 400 on dark, 600 on light. Indigo by default; one family for a set, or cycle them for features of equal weight (design lead, 2026-11-21).",
      },
      {
        lead: "Diagrams: amaranth for Qdrant and the one key mark.",
        text: "Depth in indigo or a supporting family (950 to 600 on dark, 50 to 200 on light), labels in neutrals, and amaranth only for Qdrant itself and the one thing that matters: the top result, the anomaly. Every label sits on a solid background (design lead, 2026-12-01). Color carries information: a line takes the color of the object its data comes from, so the reader sees where the data comes from and where it goes: a line from a teal object is teal. A line is neutral when its object is neutral or when nothing flows along it (a plain connection). A group or a category (stages, structures, tenants) takes a series color, for its objects, its chips and the lines that leave it; chips and labels are otherwise neutral unless lit (design lead, 2026-12-11).",
      },
      {
        lead: "One chart order for creatives and product.",
        text: "Teal, blue, orange, purple, green: the data viz colors after the brand ones, as product charts use them (cyan left the palette, design lead, 2026-12-03). Charts are not the brand's voice, so no amaranth.",
        kind: "must",
      },
      {
        lead: "In a comparison, Qdrant is amaranth.",
        text: "A benchmark puts Qdrant's series in amaranth, the brand's color, and the others in neutrals, so the eye goes to it (design lead, 2026-12-01; it was indigo).",
      },
      {
        lead: "Code is colored by role.",
        text: "Keywords purple, functions blue, types teal, strings orange, numbers green, constants indigo, comments muted; names and properties keep the text color. Never amaranth or red (design lead, 2026-11-24; properties were cyan until 2026-12-03).",
      },
    ],
  },
  {
    id: "misuse",
    title: "Misuse",
    summary:
      "The mistakes to avoid, in one place. Most are already rules somewhere in the repo; the rest come from the sections above.",
    rules: [],
  },
  {
    id: "website",
    title: "The website's color theme",
    summary:
      "How color runs down a qdrant.tech page. Neutral carries it, with color at the hero and the closing call to action and quiet in between. Indigo is the thread, amaranth marks the actions, and the visuals take indigo and the supporting colors.",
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
        text: "The navbar's button, and one primary button in a section that asks for an action: the hero and the closing call to action. Any other button in that section is secondary, and the sections in between have none in amaranth, except where the page on qdrant.tech has one there: Pricing's plan and table buttons, a subscribe band, a promo banner's action (design lead, 2026-12-02).",
        kind: "must",
      },
      {
        lead: "Indigo is the thread.",
        text: "Links, nodes and kickers, active tabs and steps, checks, focus, the Space pattern, glows and the diagrams' depth, on every page (design lead, 2026-11-24).",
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
  | "warm"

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
  warm: "Warm light",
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

// Space imagery, measured (marketing designer, 2026-12-01): six approved space images, each pixel sorted by its OKLCH
// color (read in the browser at 400px on the long side): neutral under 0.03 chroma (the suits, the metal, the black of
// space, the few white highlights), indigo for hues 230 to 320 (blue to violet, the navy night skies included),
// amaranth for 320 to 45 (red to pink: the suits' lights, the network, the glows) and warm light for 45 to 110 (fire,
// copper). Rounded to whole percents that add up to 100. They split in two: indigo nights and amaranth.
export type MeasuredImage = {
  file: string
  name: string
  width: number
  height: number
  shares: Share[]
}

export const spaceImagesPath = "/color/space-imagery"

export const spaceImages: MeasuredImage[] = [
  {
    file: "astronaut-route.jpg",
    name: "Astronaut on a route",
    width: 1475,
    height: 1469,
    shares: [
      { key: "indigo", value: 68, note: "the night sky" },
      { key: "neutral", value: 25, note: "the suit" },
      { key: "amaranth", value: 7, note: "the route and the suit's lights" },
    ],
  },
  {
    file: "astronaut-screens.jpg",
    name: "Astronaut among screens",
    width: 2000,
    height: 1104,
    shares: [
      { key: "indigo", value: 92, note: "the screens and the haze" },
      { key: "neutral", value: 7, note: "the suit" },
      { key: "amaranth", value: 1, note: "the suit's lights" },
    ],
  },
  {
    file: "astronaut-running.jpg",
    name: "Astronaut running",
    width: 2000,
    height: 1000,
    shares: [
      { key: "neutral", value: 54, note: "the suit and the rocks" },
      { key: "indigo", value: 46, note: "the night sky" },
    ],
  },
  {
    file: "astronaut-network.jpg",
    name: "Astronaut with a network",
    width: 1750,
    height: 1469,
    shares: [
      { key: "neutral", value: 62, note: "the suit and the sky" },
      { key: "amaranth", value: 25, note: "the network and its glow" },
      { key: "indigo", value: 13, note: "the sky's tint" },
    ],
  },
  {
    file: "chip.jpg",
    name: "A chip in space",
    width: 1498,
    height: 1470,
    shares: [
      { key: "neutral", value: 69, note: "the metal and the sky" },
      { key: "amaranth", value: 22, note: "the lights and streaks" },
      { key: "indigo", value: 8, note: "the sky's tint" },
      { key: "warm", value: 1, note: "the copper pins" },
    ],
  },
  {
    file: "rocket-engines.jpg",
    name: "Rocket engines",
    width: 2000,
    height: 1383,
    shares: [
      { key: "amaranth", value: 82, note: "the sky and the exhaust" },
      { key: "neutral", value: 14, note: "the hull" },
      { key: "warm", value: 4, note: "the fire" },
    ],
  },
]

// The six together, each image counted equally.
export const spaceImagesAverage: Share[] = [
  { key: "neutral", value: 38, note: "suits, metal, the black of space" },
  { key: "indigo", value: 38, note: "night skies" },
  { key: "amaranth", value: 23, note: "lights, glows, the rocket's sky" },
  { key: "warm", value: 1, note: "fire, copper" },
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
