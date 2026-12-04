import { Steps, type StepsProps } from "../sections/steps"
import { hybridSteps } from "../content/sections"
import { defineSection } from "./types"

const header = { kicker: hybridSteps.kicker, title: hybridSteps.title, description: hybridSteps.description }

export const steps = defineSection<StepsProps>({
  id: "steps",
  name: "Steps",
  category: "features",
  summary: "Steps in order, joined by a line through their numbers.",
  file: "steps",
  component: Steps,
  variants: [
    { id: "row", name: "Row", description: "Three or four short steps side by side (Hybrid Cloud).", props: { header, steps: hybridSteps.steps, layout: "row" } },
    { id: "list", name: "List", description: "Steps down a line beside the heading, for longer steps.", props: { header, steps: hybridSteps.steps, layout: "list" } },
    {
      id: "cells",
      name: "Cells",
      description: "Each step a cell in a hairline grid, led by a large mono number in indigo, so the order reads at a glance (kept by the design lead, 2026-12-02).",
      props: { header, steps: hybridSteps.steps, layout: "cells" },
    },
    {
      id: "pipeline",
      name: "Pipeline",
      description: "Each step on a plate, the plates joined by a line through a node, like the stages of a deploy (kept by the design lead, 2026-12-02).",
      props: { header, steps: hybridSteps.steps, layout: "pipeline" },
    },
  ],
  docs: {
    use: ["How to get started or how something works, in three or four steps."],
    rules: [
      "Each step leads with its number on an icon tile (IconTile number, the icons' size), in the color families' order: 01 indigo, 02 teal, 03 blue (design lead, 2026-12-03; a mono \"Step 01\" label until then). The cells keep their large numbers. A label of its own shows under the tile only when the step has one; a title only when the steps need one.",
      "The line is the page's line (web.css), not decoration of its own. In the row and the list, each step's number tile sits on it in the node's place, 8px clear of it (web-tile-clear, design lead, 2026-12-03); the pipeline joins its plates with LinkNode.",
      "In a row, the steps' texts sit at least 40px apart, while their lines keep the 16px card gap (design lead, 2026-12-01).",
      "Four layouts, all kept (design lead, 2026-12-02): row and list on the page's line; cells, a hairline grid led by large indigo numbers, when the order matters at a glance; pipeline, steps on plates joined by connectors (LinkNode), when they're stages one feeds into the next.",
    ],
    anatomy: [
      { part: "Heading", note: "Above the row, or beside the list (sticky from lg), where the steps start level with the title, not the kicker." },
      { part: "Step", note: "The number on its tile (on the line in the row and the list), an optional title and the text." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description? }", note: "The heading block." },
      { name: "steps", type: "{ label?, title?, text }[]", note: "The steps." },
      { name: "layout", type: '"row" | "list" | "cells" | "pipeline"', note: "Side by side, down a line, cells or pipeline (the last two proposed)." },
    ],
  },
  fields: [{ prop: "layout", label: "Layout", kind: "select", options: [{ value: "row", label: "Row" }, { value: "list", label: "List" }, { value: "cells", label: "Cells" }, { value: "pipeline", label: "Pipeline" }] }],
})
