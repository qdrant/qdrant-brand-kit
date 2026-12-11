import { Changelog, type ChangelogProps } from "../sections/changelog"
import { changelogEmpty, changelogEntries, updateProducts } from "../content/changelog"
import { defineSection } from "./types"

export const changelog = defineSection<ChangelogProps>({
  id: "changelog",
  name: "Changelog",
  category: "content",
  summary: "The site's changelog: every product's entries by month down a line, with a product filter, a year filter and the months to jump to.",
  file: "changelog",
  component: Changelog,
  variants: [
    {
      id: "feed",
      name: "Feed",
      description: "The whole site's changelog: every product's entries by month, with a product filter and a year filter (qdrant.tech's /changelog/).",
      props: { entries: changelogEntries, products: updateProducts, emptyText: changelogEmpty },
    },
  ],
  docs: {
    use: ["A product changelog. For a single release's story, use Article."],
    rules: [
      "The feed is the changelog's one layout (design lead, 2026-12-05; the timeline and compact layouts dropped).",
      "Only real versions and dates, newest first, grouped by month.",
      "One product at a time, the first chosen at first; each filter tab shows its count.",
      "The feed sits in a 768px column at the center of the page (design lead, 2026-12-05). From lg, the months are listed on its right, like a blog post's contents, sticky, each a link to its month, so the reader can jump to a point in time (design lead, 2026-12-09); the feed and the list sit at the center together, 96px apart, and a single month has no list.",
      "The year filter shows only when there are two years or more: one option is no choice (design lead, 2026-12-09).",
      "Each product has a color, as the website's hexagon on its filter tab and as its entries' nodes (design lead, 2026-12-05; a Lucide icon earlier that day): Qdrant in amaranth, Qdrant Cloud in indigo, Qdrant Private Cloud in purple. An entry's product is a pill in its color, like qdrant.tech's, on the icon tiles' material: the family's quiet tint, its quiet 1px edge and the soft light from the bottom, the name in its text step (AA), with no hexagon, since its node sits beside it; from md the date and the node center on it.",
      "Each entry's node is in its product's color, the newest full and the rest softer (design lead, 2026-12-05).",
      "The date sits right beside its node, 16px from it (design lead, 2026-12-05).",
      "A version (v1.20.3, 1.17.0) sits beside the product's name, in mono; any other title is the entry's heading (design lead, 2026-12-05).",
      "Highlights and links as the site gives them, in their words.",
    ],
    anatomy: [
      { part: "Filters", note: "Products, each with its hexagon and count, then years when there's more than one." },
      { part: "Contents", note: "From lg, on the feed's right: the months shown, each a link to its heading." },
      { part: "Month", note: "A heading over each month's entries." },
      { part: "Date, node and line", note: "The date beside its node, in the product's color." },
      { part: "Product and version", note: "The product's pill in its color (no hexagon: its node carries it), its version beside it, and the kind in mono." },
      { part: "Title", note: "When the entry's title isn't a version." },
      { part: "Highlights and links", note: "Bullets with inline code in mono, then the links." },
    ],
    props: [
      { name: "entries", type: "{ id, product, date (ISO), title, kind?, highlights?, text?, links }[]", note: "The entries, newest first." },
      { name: "products", type: "{ id, label, title?, tone }[]", note: "The products, the first chosen at first. tone: a tone or amaranth, the color of its hexagon." },
      { name: "emptyText", type: "string", note: "What shows when a product has nothing in a year." },
    ],
  },
  fields: [],
})
