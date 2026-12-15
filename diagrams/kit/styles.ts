// Diagram styles (exploring, 2026-11-30, the design lead's request): looks the kit can draw every diagram in, from
// sci-fi, space and modern references, so Qdrant's diagrams get a look of their own. A style changes the material
// (how a container, a chip and a port are drawn), the field behind the marks, the marks' shapes, the connectors'
// route, ends and glow, the motion along them and the frame's decor. It never changes the grammar (what a mark
// means, the sizes in tokens.ts) or the color roles: the family (indigo or a supporting color, through
// data-diagram-tone), neutrals for the quiet parts and amaranth for the one key mark.
//
// Plated is the default for now (design lead, 2026-12-01; `defaultStyle`); the others are options kept in the kit; the studio
// shows only Plated since 2026-12-11 (design lead: the Styles tab and the style switches removed for now).

export type Tone =
  "indigo" | "teal" | "blue" | "purple" | "green" | "orange" | "pink"

// The families a diagram can take: indigo, then the supporting colors (never amaranth).
export const tones: Tone[] = [
  "indigo",
  "teal",
  "blue",
  "purple",
  "green",
  "orange",
  "pink",
]

// What fills the frame behind the marks.
export type Field =
  | "none"
  | "grid"
  | "blueprint"
  | "stars"
  | "hex"
  | "polar"
  | "scanlines"
  | "iso"
  | "haze"
  | "dither"

// How a container (a collection, a node, a step) is made.
export type Material =
  | "hairline"
  | "blueprint"
  | "brackets"
  | "plate"
  | "glass"
  | "chamfer"
  | "slab"
  | "dither"
  | "ink"
  | "tint"
  | "orbit"

export type PointShape = "dot" | "hex" | "star" | "square" | "diamond" | "cross"
export type Route = "straight" | "curve" | "elbow"
export type Head = "open" | "chevron" | "dot" | "none"
export type ChipStyle =
  "hairline" | "bracket" | "filled" | "underline" | "pill" | "tab" | "ink"
export type PortStyle = "none" | "dot" | "square" | "hex" | "ring"
export type Flow = "dots" | "dash" | "pulse" | "none"
export type Decor =
  "ticks" | "registration" | "caption" | "scan" | "orbit" | "cursor"

export type DiagramStyle = {
  id: string
  name: string
  theme: "Today" | "Sci-fi" | "Space" | "Modern" | "Qdrant"
  // One line: what it changes.
  description: string
  // Where the idea comes from.
  from: string
  // The family it's shown in (any style can take any family).
  tone: Tone
  field: Field
  material: Material
  // Corner radius of containers, nodes and cards, in px.
  radius: number
  // Corner radius of zones and regions, when the style sets its own (10 otherwise).
  zoneRadius?: number
  port: PortStyle
  point: PointShape
  query: "crosshair" | "reticle"
  connector: {
    route: Route
    width: number
    dash?: number[]
    // Neutral lines instead of the family's.
    neutral?: boolean
    head: Head
    // A dot where a connector leaves its container, like a solder joint.
    junction?: boolean
  }
  chip: ChipStyle
  // Letter-spacing of the mono labels, in px.
  tracking: number
  // 0 to 1: how much the family's light glows around lines and marks (less on light).
  glow: number
  flow: Flow
  decor: Decor[]
}

export const diagramStyles: DiagramStyle[] = [
  {
    id: "signature",
    name: "Signature",
    theme: "Today",
    description:
      "Today's diagrams: hairline boxes on the surface color, readout chips, S-curves in the family, no field, no glow.",
    from: "The Space signatures (the hybrid search fusion), the home page's diagrams",
    tone: "indigo",
    field: "none",
    material: "hairline",
    radius: 6,
    port: "none",
    point: "dot",
    query: "crosshair",
    connector: { route: "curve", width: 1, head: "open" },
    chip: "hairline",
    tracking: 0,
    glow: 0,
    flow: "none",
    decor: [],
  },
  {
    id: "blueprint",
    name: "Blueprint",
    theme: "Modern",
    description:
      "An engineering drawing: a major and minor grid with registration marks, square outlined parts tinted in the family, right-angle routes, underlined values and a figure caption.",
    from: "Heron AI and Joby Aviation (Mobbin), engineering drawings",
    tone: "blue",
    field: "blueprint",
    material: "blueprint",
    radius: 0,
    port: "square",
    point: "cross",
    query: "crosshair",
    connector: { route: "elbow", width: 1, head: "open" },
    chip: "underline",
    tracking: 1,
    glow: 0,
    flow: "dash",
    decor: ["registration", "caption"],
  },
  {
    id: "hud",
    name: "HUD",
    theme: "Sci-fi",
    description:
      "A heads-up display: corner brackets instead of borders, tick rulers on the frame, a slow scan line, bracketed readouts, a turning reticle for the query and a pulse along the lines.",
    from: "Overmind (Mobbin), the Edge page's viewfinder brackets, cockpit displays",
    tone: "blue",
    field: "scanlines",
    material: "brackets",
    radius: 0,
    port: "square",
    point: "diamond",
    query: "reticle",
    connector: { route: "straight", width: 1, head: "chevron" },
    chip: "bracket",
    tracking: 1.5,
    glow: 0.5,
    flow: "pulse",
    decor: ["ticks", "scan"],
  },
  {
    id: "deep-field",
    name: "Deep Field",
    theme: "Space",
    description:
      "Space at night: a quiet star field, glass panels lit in the family, star-shaped points, glowing curves with dots of light travelling along them, pill readouts.",
    from: "The home hero's Space pattern and vector planet, Railway's night sky (Mobbin)",
    tone: "indigo",
    field: "stars",
    material: "glass",
    radius: 10,
    port: "ring",
    point: "star",
    query: "crosshair",
    connector: { route: "curve", width: 1.25, head: "dot" },
    chip: "pill",
    tracking: 0.5,
    glow: 1,
    flow: "dots",
    decor: [],
  },
  {
    id: "constellation",
    name: "Constellation",
    theme: "Space",
    description:
      "A star chart: no boxes, containers as dashed hulls with their names outside, dotted neutral lines between stars, labels with leaders like a catalog, and a chart caption.",
    from: "Star charts, Shopify Editions' developer constellation (Mobbin)",
    tone: "blue",
    field: "stars",
    material: "orbit",
    radius: 22,
    port: "none",
    point: "star",
    query: "crosshair",
    connector: {
      route: "straight",
      width: 0.75,
      dash: [1, 3],
      neutral: true,
      head: "none",
    },
    chip: "ink",
    tracking: 2,
    glow: 0.6,
    flow: "pulse",
    decor: ["caption"],
  },
  {
    id: "orbital",
    name: "Orbital",
    theme: "Space",
    description:
      "Orbits: a polar grid behind, capsule containers tinted in the family, ring ports, arcs between them and dots in orbit along the arcs.",
    from: "Orbital mechanics diagrams, the ringed-planet signature, the home hero's ring",
    tone: "teal",
    field: "polar",
    material: "tint",
    radius: 24,
    port: "ring",
    point: "dot",
    query: "crosshair",
    connector: { route: "curve", width: 1, head: "none" },
    chip: "pill",
    tracking: 0.5,
    glow: 0.35,
    flow: "dots",
    decor: ["orbit"],
  },
  {
    id: "hex-lattice",
    name: "Hex Lattice",
    theme: "Qdrant",
    description:
      "Qdrant's own: a hexagon lattice behind, containers with hexagon-cut corners, hexagon points, ports and result rings, tabbed readouts with a family bar.",
    from: "The brandmark, the Products menu's hexagon marks, the website's Node hexagons",
    tone: "indigo",
    field: "hex",
    material: "chamfer",
    radius: 8,
    port: "hex",
    point: "hex",
    query: "crosshair",
    connector: { route: "straight", width: 1, head: "open" },
    chip: "tab",
    tracking: 1,
    glow: 0.3,
    flow: "pulse",
    decor: [],
  },
  {
    id: "plated",
    name: "Plated",
    theme: "Modern",
    description:
      "Machined plates on a plain field: containers lit from above with a soft shadow, dot ports, filled chips, curves with dots running along.",
    from: "Railway, Laravel Cloud and Supabase's canvases (Mobbin), the design system's Plated variation",
    tone: "indigo",
    // No grid behind it (design lead, 2026-12-14: no dot grid anywhere; 1px squares every 16px from 2026-12-01, round
    // dots before).
    field: "none",
    material: "plate",
    radius: 4,
    // Zones and regions one step rounder than the plates they hold (design lead, 2026-12-01: plates from 8px to 4px).
    zoneRadius: 8,
    port: "dot",
    point: "dot",
    query: "crosshair",
    connector: { route: "curve", width: 1, head: "open" },
    chip: "filled",
    tracking: 0,
    glow: 0,
    flow: "dots",
    decor: [],
  },
  {
    id: "glass",
    name: "Glass",
    theme: "Modern",
    description:
      "Frosted glass over a haze of the family: translucent tinted panels with a light edge and a glow, ring ports, thick soft curves ending in dots, pill readouts.",
    from: "Magnific and Weavy's node canvases (Mobbin), frosted panels",
    tone: "purple",
    field: "haze",
    material: "glass",
    radius: 12,
    port: "ring",
    point: "dot",
    query: "crosshair",
    connector: { route: "curve", width: 1.5, head: "dot" },
    chip: "pill",
    tracking: 0,
    glow: 0.7,
    flow: "dots",
    decor: [],
  },
  {
    id: "isometric",
    name: "Isometric",
    theme: "Modern",
    description:
      "Parts with depth on an isometric grid: containers as slabs with a visible side, square points, right-angle routes with marching dashes, a figure caption.",
    from: "metic. and 1Password (Mobbin), isometric server diagrams (Pinterest)",
    tone: "indigo",
    field: "iso",
    material: "slab",
    radius: 2,
    port: "none",
    point: "square",
    query: "crosshair",
    connector: { route: "elbow", width: 1, head: "open" },
    chip: "hairline",
    tracking: 1,
    glow: 0,
    flow: "dash",
    decor: ["caption"],
  },
  {
    id: "terminal",
    name: "Terminal",
    theme: "Sci-fi",
    description:
      "A terminal: containers filled with an ordered dither of the family, square corners and points, right-angle routes, bracketed readouts and a blinking cursor in the caption.",
    from: "Overmind (Mobbin), the website's Dither haze pattern, terminals",
    tone: "green",
    field: "dither",
    material: "dither",
    radius: 0,
    port: "square",
    point: "square",
    query: "crosshair",
    connector: { route: "elbow", width: 1, head: "chevron" },
    chip: "bracket",
    tracking: 0,
    glow: 0.2,
    flow: "dash",
    decor: ["caption", "cursor"],
  },
  {
    id: "schematic",
    name: "Schematic",
    theme: "Sci-fi",
    description:
      "A circuit: a fine grid, pinned containers, right-angle traces with solder joints where they leave a part, packets travelling the traces, tabbed readouts.",
    from: "Cloudflare Workers and Cartesia (Mobbin), circuit schematics",
    tone: "teal",
    field: "grid",
    material: "hairline",
    radius: 4,
    port: "dot",
    point: "dot",
    query: "crosshair",
    connector: { route: "elbow", width: 1, head: "none", junction: true },
    chip: "tab",
    tracking: 0.5,
    glow: 0.15,
    flow: "dots",
    decor: [],
  },
  {
    id: "ink",
    name: "Ink",
    theme: "Modern",
    description:
      "An editorial figure: thin outlines with no fill, neutral lines, labels without boxes, a figure caption; color only on the marks that matter.",
    from: "Joby Aviation (Mobbin), figures in technical papers",
    tone: "indigo",
    field: "none",
    material: "ink",
    radius: 0,
    port: "dot",
    point: "dot",
    query: "crosshair",
    connector: { route: "straight", width: 1, neutral: true, head: "open" },
    chip: "ink",
    tracking: 0,
    glow: 0,
    flow: "none",
    decor: ["caption"],
  },
]

// The default style: Plated, for every diagram that doesn't pick one (design lead, 2026-12-01). The others stay to
// compare.
export const defaultStyle = diagramStyles.find((s) => s.id === "plated")!

export const getDiagramStyle = (id: string) =>
  diagramStyles.find((s) => s.id === id) ?? defaultStyle
