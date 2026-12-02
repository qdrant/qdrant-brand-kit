// The diagram system for any page, with no framework (2026-12-01): the entry of dist/diagrams.js, the one file a deck,
// a social post or a qdrant.tech Hugo island imports. The runtime (mountScene), the kit (marks, connectors, parts,
// styles, motion), the math helpers and the figure frame (mountFigure). React pages import the package's modules
// instead (canvas.tsx, kit, figure.tsx).

export * from "./runtime"
export * from "./kit"
export * from "./rand"
export * from "./figure-dom"
export {
  TAU,
  dist,
  dist3,
  expoOut,
  gauss,
  hexCorners,
  ids,
  markBox,
  nearest,
  placeLabel,
  poly,
  prefersStill,
  project,
  turn,
  wrap,
  type Box,
  type Pt,
  type V3,
} from "./lib"
