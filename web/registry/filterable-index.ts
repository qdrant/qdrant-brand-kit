import { FilterableIndex, type FilterableIndexProps } from "../sections/filterable-index"
import { customerDirectory } from "../content/customers"
import { demoItems, demos } from "../content/demo"
import { defineSection } from "./types"

export const filterableIndex = defineSection<FilterableIndexProps>({
  id: "filterable-index",
  name: "Filterable index",
  category: "listings",
  summary: "A directory's body: checkbox filters on the left, search, a count, a grid or list toggle, and every card on one page.",
  file: "filterable-index",
  component: FilterableIndex,
  variants: [
    {
      id: "grid",
      name: "Grid",
      description:
        "Every customer story with the site's filters (/customers/). The count's label and the empty state are placeholders; the site has no copy for them.",
      props: {
        layout: "grid",
        filterTitle: customerDirectory.filterTitle,
        groups: customerDirectory.groups,
        searchPlaceholder: customerDirectory.searchPlaceholder,
        clearLabel: customerDirectory.clearLabel,
        sortLabel: customerDirectory.sortLabel,
        sorts: customerDirectory.sorts,
        countLabel: ["story", "stories"],
        emptyText: "No results",
        items: customerDirectory.items,
      },
    },
    {
      id: "demos",
      name: "Demos",
      description: "The demos with the site's one filter, the category (/demo/): each card with its screenshot, line, category and GitHub link.",
      props: {
        layout: "grid",
        filterTitle: demos.filterTitle,
        groups: [{ id: "category", label: demos.categoryLabel, options: demos.categories }],
        searchPlaceholder: demos.searchPlaceholder,
        clearLabel: demos.clearLabel,
        countLabel: ["demo", "demos"],
        emptyText: "No results",
        items: demoItems,
      },
    },
  ],
  docs: {
    use: [
      "A directory people narrow down: customer stories, partners, templates. Put a Page header above it.",
      "For a handful of items, use a grid section instead; for one set of categories, Integrations directory.",
    ],
    rules: [
      "Filters are the directory's own facets, each option with its count.",
      "Options in one group widen the results; groups narrow them. Filtering runs in the browser.",
      "No pagination: every result shows on one page.",
      "The count follows the filters; an empty result offers to clear them.",
      "Each card leads with the company's logo at an even optical size in a 32px row: in its colors on light and in white on dark, where most color files lose their dark parts (design lead, 2026-12-05). A company the logo library doesn't have shows its name in its place.",
      "Card titles are regular (400), one weight under the website's headings, so the logo leads (design lead, 2026-12-05).",
      "An item with an image is a demo card: its screenshot from qdrant.tech on a plate, the title, the line, and a footer with its category and a GitHub link. The whole card links to the demo; the GitHub icon to its code.",
      "Search matches a card's name, title, line and tag.",
      "On phones the filter groups scroll sideways above the results.",
    ],
    anatomy: [
      { part: "Filters", note: "A title, a clear button, and groups of checkboxes with counts. Sticky from lg." },
      { part: "Toolbar", note: "Search, the count in mono, and the grid or list toggle." },
      { part: "Cards", note: "Logo (or name), title, the tag or first facet in mono and a meta line. A demo card: screenshot, title, line, category and GitHub link." },
    ],
    props: [
      { name: "groups", type: "{ id, label, options }[]", note: "The filter groups." },
      { name: "items", type: "{ name, title, meta?, href, logo?, image?, text?, tag?, github?, facets: Record<group id, string[]> }[]", note: "The entries. logo is a customer logo's id (content/customer-logos.ts); without one, the card shows the name. image makes it a demo card, with text, tag and github." },
      { name: "filterTitle, searchPlaceholder, clearLabel", type: "string", note: "The controls' copy." },
      { name: "countLabel", type: "[string, string]", note: "What the count counts, one and many, like [\"story\", \"stories\"]: a count names its items, never \"results\" (design lead, 2026-12-09)." },
      { name: "emptyText", type: "string", note: "What shows when nothing matches." },
    ],
  },
  fields: [
    { prop: "filterTitle", label: "Filter title", kind: "text" },
    { prop: "searchPlaceholder", label: "Search text", kind: "text" },
  ],
})
