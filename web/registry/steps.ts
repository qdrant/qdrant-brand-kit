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
      id: "icon-flow",
      name: "Icon flow",
      description: "Stages of how something works or how to start, each with its own icon on the line in place of a number.",
      proposal: "PMM, 2026-12-09: a step can take an icon on its tile. From qdrant.tech's How It Works (the Edge page's icon flow in Figma): stages relate through the line, and a number would make the reader count what has no count. Used on the Hybrid Cloud and Edge pages.",
      props: { header, steps: hybridSteps.steps.map((step, i) => ({ ...step, icon: ["MonitorCog", "Terminal", "Boxes"][i] })), layout: "row" },
    },
  ],
  docs: {
    use: ["How to get started or how something works, in three or four steps."],
    rules: [
      "Each step leads with its number on an icon tile (IconTile number, the icons' size), in the color families' order: 01 indigo, 02 teal, 03 blue (design lead, 2026-12-03; a mono \"Step 01\" label until then). A label of its own shows under the tile only when the step has one; a title only when the steps need one.",
      "The line is the page's line (web.css), not decoration of its own. In the row and the list, each step's number tile sits on it in the node's place, 8px clear of it (web-tile-clear, design lead, 2026-12-03).",
      "In a row, the steps' texts sit 48px apart (design lead, 2026-12-03; 40px from 2026-12-01), and the line runs unbroken across them.",
      "Two layouts (design lead, 2026-12-03; the cells and the pipeline were removed): the row, side by side, and the list, down a line beside the heading, for longer steps.",
    ],
    anatomy: [
      { part: "Heading", note: "Above the row, or beside the list (sticky from lg), where the steps start level with the title, not the kicker." },
      { part: "Step", note: "The number on its tile (on the line in the row and the list), an optional title and the text." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description? }", note: "The heading block." },
      { name: "steps", type: "{ label?, title?, text, icon?, link? }[]", note: "The steps. icon (proposal): a Lucide icon on the step's tile in place of its number. link (proposal): one arrow link under the text." },
      { name: "layout", type: '"row" | "list"', note: "Side by side, or down a line beside the heading." },
    ],
  },
  fields: [{ prop: "layout", label: "Layout", kind: "select", options: [{ value: "row", label: "Row" }, { value: "list", label: "List" }] }],
})
