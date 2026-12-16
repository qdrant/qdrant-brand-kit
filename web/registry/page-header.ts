import { PageHeader, type PageHeaderProps } from "../sections/page-header"
import { customersHeader } from "../content/customers"
import { blogHeader, integrationsHeader } from "../content/listings"
import { securityIncidentsHeader } from "../content/security-incidents"
import { defineSection } from "./types"

export const pageHeader = defineSection<PageHeaderProps>({
  id: "page-header",
  name: "Page header",
  category: "hero",
  summary: "The opener of an index or inner page: a kicker, the H1, a line, and a search field or actions.",
  file: "page-header",
  component: PageHeader,
  variants: [
    {
      id: "simple",
      name: "Simple",
      description: "Left-aligned, with a kicker and one action (Customers).",
      props: { layout: "simple", ...customersHeader },
    },
    {
      id: "simple-actions",
      name: "Simple, two actions, centered",
      description: "Centered, with a line and two actions (Integrations).",
      props: { layout: "simple", align: "center", ...integrationsHeader },
    },
    {
      id: "search",
      name: "Search",
      description: "Centered, with a search field (Blog).",
      props: { layout: "search", ...blogHeader },
    },
    {
      id: "split",
      name: "Split",
      description: "The title on the left, its text on the right in the body's 16px (Security Incidents).",
      props: { layout: "split", ...securityIncidentsHeader },
    },
  ],
  docs: {
    use: [
      "The first section of a blog, a directory, a docs hub or an inner page. For a landing page's opener, with media and proof, use Hero.",
      "Search when the page is an index people search; split when its text runs to a paragraph or two (Security Incidents); simple for everything else.",
    ],
    rules: [
      "One H1 per page, and it's this one.",
      "One primary action at most. A search field replaces the actions; don't use both.",
      "It's compact (80px of padding) so the page's content starts high.",
    ],
    anatomy: [
      { part: "Kicker", note: "Mono capitals led by the brandmark's cube. Optional." },
      { part: "Title", note: "The page's H1." },
      { part: "Description", note: "A line or two. Optional." },
      { part: "Search or actions", note: "A search field (search layout; lib/search-field.tsx, 40px tall, the icon 12px in), or up to two buttons." },
    ],
    props: [
      { name: "layout", type: '"simple" | "search" | "split"', note: "Left-aligned, centered with search, or the title left and its text right in 16px from lg." },
      { name: "align", type: '"left" | "center"', note: "The simple layout centered, its heading, text and actions (Integrations). Search is always centered, split always left." },
      { name: "kicker, title, description", type: "string", note: "The heading block." },
      { name: "search", type: "{ placeholder, action? }", note: "The field sends ?q= to action." },
      { name: "primary, secondary", type: "{ label, href }", note: "The actions." },
    ],
  },
  fields: [
    { prop: "layout", label: "Layout", kind: "select", options: [{ value: "simple", label: "Simple" }, { value: "search", label: "Search" }, { value: "split", label: "Split" }] },
    { prop: "align", label: "Align", kind: "select", options: [{ value: "left", label: "Left" }, { value: "center", label: "Center" }] },
    { prop: "kicker", label: "Kicker", kind: "text" },
    { prop: "title", label: "Title", kind: "text" },
    { prop: "description", label: "Description", kind: "textarea" },
  ],
})
