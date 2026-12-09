import { Backers, type BackersProps } from "../sections/backers"
import { investors } from "../content/about"
import { defineSection } from "./types"

export const backers = defineSection<BackersProps>({
  id: "backers",
  name: "Backers",
  category: "company",
  summary: "Investor logos in a hairline cell grid, with links to the funding stories under it.",
  file: "backers",
  component: Backers,
  variants: [
    {
      id: "grid",
      name: "Logo grid",
      description: "Six investors, four with their SVG logos from qdrant.tech and two with their names (IBB Ventures, 42CAP), and the Series B, Series A and seed stories (About). The names come from the site's logo file names (its alt text is only \"Logo\"): confirm them before shipping.",
      props: {
        header: { title: investors.title },
        investors: investors.names.map((name, i) => ({ name, brand: investors.logos[i] })),
        links: investors.links,
        layout: "grid",
      },
    },
  ],
  docs: {
    use: ["An About or press page's investors. For customer or partner logos, use Logo cloud."],
    rules: [
      "Logos as their makers drew them, never redrawn, in one muted color like the customer logos (content/brand-logos.ts). An investor without a file that survives one color shows its name as text.",
      "Funding figures only as the site states them, with a link to the story.",
      "Three columns from md, two on phones. Empty cells fill the last row.",
      "The funding line sits at the grid's right edge from 640px, its links in a row; on phones they stack at the left (design lead, 2026-12-05).",
    ],
    anatomy: [
      { part: "Heading", note: "Title, with an optional kicker and description." },
      { part: "Logo grid", note: "Cells that reach the rails, one investor each." },
      { part: "Funding line", note: "Text links to each round's story, at the right." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description? }", note: "The heading block." },
      { name: "investors", type: "{ name, brand?, src? }[]", note: "The investors. brand: its id in content/brand-logos.ts (\"investors/avp\"), in one muted color; src: a logo file. Without either, its name." },
      { name: "links", type: "{ label, href }[]", note: "The funding stories." },
    ],
  },
  fields: [],
})
