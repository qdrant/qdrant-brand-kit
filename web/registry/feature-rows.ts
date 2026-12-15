import { FeatureRows, type FeatureRowsProps } from "../sections/feature-rows"
import { relaunchWhy } from "../content/home-relaunch"
import { whyQdrant } from "../content/sections"
import { defineSection } from "./types"

export const featureRows = defineSection<FeatureRowsProps>({
  id: "feature-rows",
  name: "Feature rows",
  category: "features",
  summary: "One feature per row, text beside media, alternating sides.",
  file: "feature-rows",
  component: FeatureRows,
  variants: [
    {
      id: "closing",
      name: "With a closing line",
      description:
        "The home page: the heading on the left, a line and a button on its right, as a super-heading 128px above the rows (each row's visual comes from the page).",
      props: { header: { title: relaunchWhy.title }, closing: relaunchWhy.closing, rows: relaunchWhy.rows },
    },
    {
      id: "alternating",
      name: "Alternating",
      description: "Features that each need a visual to explain them (the qdrant.tech home until 2026-12-14).",
      props: { header: { kicker: whyQdrant.kicker, title: whyQdrant.title, description: whyQdrant.description }, rows: whyQdrant.rows },
    },
    {
      id: "media-left",
      name: "Alternating, media first",
      description: "The same, starting with the media on the left.",
      props: { header: { kicker: whyQdrant.kicker, title: whyQdrant.title, description: whyQdrant.description }, rows: whyQdrant.rows, start: "media-left" },
    },
  ],
  docs: {
    use: ["Two to five features that each need a visual: a diagram, a screenshot, a short demo."],
    rules: [
      "Rows alternate sides; never two media on the same side in a row.",
      "A row usually has a title one step under the section's H2 (heading.row: 20px on phones, 24px from md, 32px from lg), one or two lines and its link as a secondary button (design lead, 2026-12-04; a text link before), and no number; an icon on a tile only when the row has one (design lead, 2026-12-01).",
      "Media sit on a plate in a tray. A placeholder is for review only.",
    ],
    anatomy: [
      { part: "Heading", note: "Split: title on the left, description on the right." },
      { part: "Row", note: "Optional icon, title, text and a secondary button beside the media. A row may have no title, a passage of a story beside its photo (About), and its text may hold several paragraphs, a blank line between them." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description?, action? }", note: "The heading block. Optional: without it each row's title is an h2, and a single row is the whole section (its tag as the kicker, its title at section size, its link as a button)." },
      { name: "rows", type: "{ title, text?, icon?, tone?, link?, id?, tag?, points?, visual? }[]", note: "The features. A row can start with its icon on a tile, and shows its visual (web/visuals) or a placeholder." },
      { name: "start", type: '"media-right" | "media-left"', note: "The first row's media side." },
    ],
  },
  fields: [{ prop: "start", label: "First media", kind: "select", options: [{ value: "media-right", label: "Right" }, { value: "media-left", label: "Left" }] }],
})
