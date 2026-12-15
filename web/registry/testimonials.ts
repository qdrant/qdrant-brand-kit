import { Testimonials, type TestimonialsProps } from "../sections/testimonials"
import { canvaQuote, communityQuotes, telekomResult } from "../content/conversion"
import { relaunchQuotes } from "../content/home-relaunch"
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
      id: "lead",
      name: "Lead quote",
      description:
        "The home page: the first quote in the indigo card, its company's logo on the left, the other quotes as cards under it. Right after the results slider it joins it, the cards' gap under the result cards.",
      props: { layout: "lead", lead: "logo", quotes: relaunchQuotes },
    },
    {
      id: "single",
      name: "Single quote",
      description: "One large quote, centered, with the company as a text logo (Canva, the qdrant.tech home until 2026-12-14).",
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
      description: "A customer's quote beside the result it led to, in a grid of cards (Deutsche Telekom).",
      props: { layout: "metric", quotes: [telekomResult.quote], metric: telekomResult.metric },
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
      "A result's figure is in the primary text color, like every large number on the site (design lead, 2026-12-04; indigo before).",
      "The single quote opens with a square quote mark, each half a narrow block with a slanted tail, in indigo, 44px on phones and 52px from tablets up (design lead, 2026-12-03).",
    ],
    anatomy: [
      { part: "Heading", note: "Optional; with an action on the right." },
      { part: "Quote", note: "Large in the display face (single, result) or body text on plates (wall)." },
      { part: "Author", note: "Initials avatar, name, and the role or handle in mono." },
      { part: "Result", note: "Quote and result only: the figure in mono, its label, its line and a link." },
    ],
    props: [
      { name: "layout", type: '"lead" | "single" | "wall" | "metric"', note: "The arrangement." },
      { name: "lead", type: '"card" | "indigo" | "logo"', note: "Lead only: the first quote on a card, in the indigo card with the logo, or that layout on a plain card (logo, the home's)." },
      { name: "logoPattern", type: "string", note: "Lead only: a pattern behind the indigo card's logo; none by default." },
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
        { value: "lead", label: "Lead quote" },
        { value: "single", label: "Single quote" },
        { value: "wall", label: "Quote wall" },
        { value: "metric", label: "Quote and result" },
      ],
    },
  ],
})
