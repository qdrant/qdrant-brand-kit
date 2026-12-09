import { PartnerDirectory, type PartnerDirectoryProps } from "../sections/partner-directory"
import { partnerDirectory as directory } from "../content/company"
import { defineSection } from "./types"

const header = { title: directory.title, description: directory.description, action: directory.action }

export const partnerDirectory = defineSection<PartnerDirectoryProps>({
  id: "partner-directory",
  name: "Partner directory",
  category: "company",
  summary: "Partners by category, each with its logo (its name where there's none), a line and a link where there is one.",
  file: "partner-directory",
  component: PartnerDirectory,
  variants: [
    {
      id: "grouped",
      name: "Grouped by category",
      description: "Cloud, implementation and resell partners, each category in its own row, its partners in hairline cells (Partners).",
      props: { header, groups: directory.groups },
    },
  ],
  docs: {
    use: [
      "A directory of partners, resellers or integrations sorted into a few categories. For a strip of logos without text, use Logo cloud.",
    ],
    rules: [
      "Categories and their order as the site has them.",
      "A partner's logo stands in place of its name (design lead, 2026-12-05; above it until then), from the brand logo library (content/brand-logos.ts, design lead, 2026-12-02), in one color at an even optical size in a 40px row; a partner without a file there shows its name in the same row. A logo that's a symbol alone (Azure's, Airnauts') keeps the name beside it. Never redraw a logo.",
      "One layout (design lead, 2026-12-05): each category a row between the page's lines, its title and line on the left, its partners in hairline cells in two columns on the right, never cards. The cells reach the right rail and the row's lines above and below, and the last row sits on the section's bottom line; on phones they reach both rails under the title.",
      "A partner links out only where the site does. Its line is the site's first full sentence.",
    ],
    anatomy: [
      { part: "Heading", note: "Title, description and an action on the right." },
      { part: "Category", note: "A row: a title and a line beside its partners' cells." },
      { part: "Partner", note: "Its logo, or its name where it has none, in a heading that always holds the name for screen readers (an H4 under the category's H3), a line, and an optional link, in a cell." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description?, action? }", note: "The heading block." },
      { name: "groups", type: "{ title, text, partners: { name, text, link?, logo?, mark? }[] }[]", note: "The categories and their partners. logo: its id in content/brand-logos.ts (\"partners/aws\"); mark: the logo is a symbol alone, so the name sits beside it." },
    ],
  },
  fields: [],
})
