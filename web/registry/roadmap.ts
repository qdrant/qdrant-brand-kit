import { roadmapEmpty, roadmapProducts, roadmapStages } from "../content/roadmap"
import { Roadmap, type RoadmapProps } from "../sections/roadmap"
import { defineSection } from "./types"

export const roadmap = defineSection<RoadmapProps>({
  id: "roadmap",
  name: "Roadmap",
  category: "content",
  summary: "A product roadmap: a product filter, then each stage with its count over a grid of plans, each with its product, area, line and link.",
  file: "roadmap",
  component: Roadmap,
  variants: [
    {
      id: "stages",
      name: "Stages",
      description: "qdrant.tech's roadmap: In Progress and Planned, for Qdrant and Qdrant Cloud.",
      proposal: "Adds the site's roadmap page: a product filter with counts, then each stage with its count and line over a grid of plans (qdrant.tech's /roadmap/, 2026-12-02).",
      props: { products: roadmapProducts, stages: roadmapStages, emptyText: roadmapEmpty },
    },
  ],
  docs: {
    use: ["What a team is building now and next, by product, under a Page header (the Roadmap page). For what has shipped, use Changelog's feed, which shares its products and filter."],
    rules: [
      "No heading of its own: a page puts a Page header above it (design lead, 2026-12-05; a heading variant was rejected).",
      "Only real plans, in the team's words. A roadmap is direction, not a schedule: no dates.",
      "One product at a time, the first chosen at first; each filter tab shows its count.",
      "The stage being built now comes first, its node in indigo; the others are quiet. A later stage never takes the indigo node, even when a product has nothing in progress.",
      "A plan's product is a pill in its color, like qdrant.tech's, on the icon tiles' material: the family's quiet tint, its quiet 1px edge and the soft light from the bottom, the name in its text step (AA), after its hexagon (design lead, 2026-12-05).",
      "A stage not being built yet (Planned) has its cards' edges dashed, 4px dashes 8px apart, in the stronger line; the stage being built keeps them solid (design lead, 2026-12-05).",
      "A plan links out only when there's something to follow (an issue, a post).",
    ],
    anatomy: [
      { part: "Product filter", note: "The website's tab pills in a tray, each with its product's hexagon and count." },
      { part: "Stage", note: "A node, the stage's name and count, and a line." },
      { part: "Plan", note: "A plate: the product's pill and the area, the title, a line, a link." },
    ],
    props: [
      { name: "products", type: "{ id, label, title?, tone }[]", note: "The products, the first chosen at first. tone: a tone or amaranth, the color of its hexagon (the changelog's products)." },
      { name: "stages", type: "{ id, title, description?, items: { product, area?, title, description, link? }[] }[]", note: "The stages in order." },
      { name: "emptyText", type: "string", note: "What shows when a product has no plans." },
    ],
  },
  fields: [],
})
