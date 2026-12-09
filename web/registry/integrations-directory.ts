import { IntegrationsDirectory, type IntegrationsDirectoryProps } from "../sections/integrations-directory"
import { integrationDirectory } from "../content/listings"
import { defineSection } from "./types"

export const integrationsDirectory = defineSection<IntegrationsDirectoryProps>({
  id: "integrations-directory",
  name: "Integrations directory",
  category: "listings",
  summary: "Integrations by category: tabs with counts, a search field, and cards with the logo, the name and a line, under their category's heading.",
  file: "integrations-directory",
  component: IntegrationsDirectory,
  variants: [
    {
      id: "tabs",
      name: "Tabs and search",
      description: "All 81 integrations in the site's five categories (/integrations/), each with its logo where the brand logo library has one.",
      props: {
        allLabel: integrationDirectory.allLabel,
        categories: integrationDirectory.categories,
        searchPlaceholder: integrationDirectory.searchPlaceholder,
        emptyText: integrationDirectory.emptyText,
        items: integrationDirectory.items,
      },
    },
  ],
  docs: {
    use: [
      "A catalog with one set of categories: integrations, SDKs, connectors. Put a Page header above it.",
      "For several facets at once, use Filterable index.",
    ],
    rules: [
      "Tabs are the categories, each with its count, which follows the search.",
      "The cards are always grouped under their category's heading and count: All shows every category, a tab its own, a search the categories it matches, so the view keeps one shape whichever tab is on (design lead, 2026-12-05). The heading names the category, so the cards carry no tag.",
      "The tabs are the site's pills in a tray, the active one filled. An empty search says so in the site's words.",
      "Each card's logo comes from the brand logo library (content/brand-logos.ts, design lead, 2026-12-02), in one color above its name; a company without a file there shows only its name. A logo that spells the card's name in full (marked `wordmark` there) stands for it at twice the area, and the name stays for screen readers only (design lead, 2026-12-09). Never redraw a logo.",
    ],
    anatomy: [
      { part: "Heading", note: "Optional." },
      { part: "Tabs", note: "All, then each category, with counts in mono." },
      { part: "Search", note: "Filters by name, line and category as you type." },
      { part: "Category heading", note: "The category's name and its count, on All, on its tab and in a search." },
      { part: "Cards", note: "Logo, name and up to three lines; a wordmark replaces the visible name." },
      { part: "Empty state", note: "When nothing matches." },
    ],
    props: [
      { name: "categories", type: "string[]", note: "The tabs, in order." },
      { name: "items", type: "{ name, category, text?, href, logo? }[]", note: "The integrations. logo: its id in content/brand-logos.ts (\"integrations/n8n\")." },
      { name: "allLabel, searchPlaceholder, emptyText", type: "string", note: "The controls' copy." },
      { name: "header", type: "{ kicker?, title, description? }", note: "Optional." },
    ],
  },
  fields: [
    { prop: "searchPlaceholder", label: "Search text", kind: "text" },
    { prop: "emptyText", label: "Empty state", kind: "text" },
  ],
})
