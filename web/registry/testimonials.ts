import { Testimonials, type TestimonialsProps } from "../sections/testimonials"
import { canvaQuote, communityQuotes, telekomResult } from "../content/conversion"
import { defineSection } from "./types"

export const testimonials = defineSection<TestimonialsProps>({
  id: "testimonials",
  name: "Testimonials",
  category: "proof",
  summary: "Real quotes from customers and the community: one large quote, a wall of cards, or a quote beside a result.",
  file: "testimonials",
  component: Testimonials,
  variants: [
    {
      id: "single",
      name: "Single quote",
      description: "One large quote, centered, with the company as a text logo (Canva, home).",
      props: { layout: "single", quotes: [canvaQuote] },
    },
    {
      id: "wall",
      name: "Quote wall",
      description: "Community quotes as cards in three columns, each with a name and a handle (Community).",
      props: {
        layout: "wall",
        header: { title: communityQuotes.title, action: communityQuotes.action },
        quotes: communityQuotes.quotes,
      },
    },
    {
      id: "metric",
      name: "Quote and result",
      description: "A customer's quote beside the result it led to, in a hairline grid (Deutsche Telekom).",
      props: { layout: "metric", quotes: [telekomResult.quote], metric: telekomResult.metric },
    },
    {
      id: "lead",
      name: "Lead quote",
      description: "The first quote large on a wide plate, the next three in a row under it (Community).",
      props: {
        layout: "lead",
        header: { title: communityQuotes.title, action: communityQuotes.action },
        quotes: communityQuotes.quotes,
      },
      proposal:
        "Between one quote and a wall: one voice leads at a size that carries the section, three more back it up, so the section has a clear first read instead of a grid of equals. From Replit's testimonials, on our plates.",
    },
  ],
  docs: {
    use: [
      "Single for one strong quote between feature sections. Wall for many short community quotes. Quote and result when a customer's words come with a figure.",
      "For figures without a quote, use Stats or Case studies.",
    ],
    rules: [
      "Only real quotes, with the person, role and company as the site shows them. Never write or polish a quote.",
      "Cut a long quote to its first full sentence, never a reworded one.",
      "No photos until the site has them: an initials avatar stands in. A company without a logo file is set as text.",
      "A large quote is H6 (20px) up to lg and H5 (24px) from lg, and one weight under the headings: 400 with the trial type, 500 with the current one (design lead, 2026-12-03).",
      "The single quote opens with a square quote mark, each half a narrow block with a slanted tail, in indigo, 44px on phones and 52px from tablets up (design lead, 2026-12-03).",
    ],
    anatomy: [
      { part: "Heading", note: "Optional; with an action on the right." },
      { part: "Quote", note: "Large in the display face (single, result) or body text on plates (wall)." },
      { part: "Author", note: "Initials avatar, name, and the role or handle in mono." },
      { part: "Result", note: "Quote and result only: the figure in mono, its label, its line and a link." },
    ],
    props: [
      { name: "layout", type: '"single" | "wall" | "metric" | "lead"', note: "The arrangement. Lead (proposed): one large quote over three." },
      { name: "quotes", type: "{ quote, name?, role?, company?, handle? }[]", note: "Single and result use the first." },
      { name: "metric", type: "{ value, label, text?, link? }", note: "The result beside the quote." },
      { name: "header", type: "{ kicker?, title, description?, action? }", note: "Optional." },
    ],
  },
  fields: [
    {
      prop: "layout",
      label: "Layout",
      kind: "select",
      options: [
        { value: "single", label: "Single quote" },
        { value: "wall", label: "Quote wall" },
        { value: "metric", label: "Quote and result" },
        { value: "lead", label: "Lead quote" },
      ],
    },
  ],
})
