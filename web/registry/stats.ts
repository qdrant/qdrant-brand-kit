import { Stats, type StatsProps } from "../sections/stats"
import { aboutStats } from "../content/about"
import { relaunchResults } from "../content/home-relaunch"
import { applications } from "../content/sections"
import { defineSection } from "./types"

export const stats = defineSection<StatsProps>({
  id: "stats",
  name: "Stats",
  category: "stats",
  summary: "Real figures that prove a claim: numbers in mono, in a cell grid or as customer result cards.",
  file: "stats",
  component: Stats,
  variants: [
    {
      id: "slider",
      name: "Results slider",
      description:
        "The home page: each customer's result on a card, three in view, sliding with the arrow buttons on the heading's right. A lead quote right after it joins it, the cards' gap under the cards.",
      props: { layout: "slider", header: { title: relaunchResults.title }, items: relaunchResults.cards },
    },
    { id: "cells", name: "Cells", description: "The company's figures in a grid of cards (About).", props: { layout: "cells", items: aboutStats } },
    {
      id: "results",
      name: "Customer results",
      description: "Each customer's result on a plate: company, figure and the line it comes from (the qdrant.tech home until 2026-12-14).",
      props: {
        layout: "cards",
        header: { title: applications.title },
        items: applications.cards.map((c) => ({ company: c.company, logo: c.logo, value: c.value, text: c.text, href: c.href })),
      },
    },
  ],
  docs: {
    use: ["Cells for the company's own figures; results cards for what customers achieved."],
    rules: [
      "Only real figures, each with its source. Never a round number for the layout.",
      "Figures are mono, so they read as data, in the primary text color like every large number, never in the accent (design lead, 2026-12-04; indigo from 2026-12-03). A card's value is a line, in the same color.",
      "Four cells or cards in a row on desktop, two on phones.",
    ],
    anatomy: [
      { part: "Heading", note: "Optional." },
      { part: "Figure", note: "Mono, large in cells, medium on cards." },
      { part: "Label or line", note: "What the figure counts, or the sentence it comes from." },
    ],
    props: [
      { name: "layout", type: '"cells" | "cards"', note: "Hairline grid or plates." },
      { name: "items", type: "{ value?, label?, company?, logo?, text?, href? }[]", note: "The figures. On cards, a value is optional: a card may show only the company's logo (or name) and its text." },
      { name: "header", type: "{ kicker?, title, description? }", note: "Optional." },
    ],
  },
  fields: [{ prop: "layout", label: "Layout", kind: "select", options: [{ value: "cells", label: "Cells" }, { value: "cards", label: "Cards" }] }],
})
