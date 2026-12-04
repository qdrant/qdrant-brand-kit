import { CaseStudies, type CaseStudiesProps } from "../sections/case-studies"
import { cloudCustomers, featuredStory } from "../content/conversion"
import { defineSection } from "./types"

export const caseStudies = defineSection<CaseStudiesProps>({
  id: "case-studies",
  name: "Case studies",
  category: "proof",
  summary: "Customer stories with their results: three result cards, or one featured story with a media slot.",
  file: "case-studies",
  component: CaseStudies,
  variants: [
    {
      id: "cards",
      name: "Result cards",
      description: "Three customers, each with the figure they reached, its line and a link (Cloud).",
      props: {
        layout: "cards",
        header: { kicker: cloudCustomers.kicker, title: cloudCustomers.title },
        items: cloudCustomers.items,
      },
    },
    {
      id: "featured",
      name: "Featured story",
      description: "One story at full width: media, then the logo and summary at the top and the figures and a link at the bottom (Deutsche Telekom, Customers).",
      props: {
        layout: "featured",
        header: { kicker: featuredStory.kicker, title: featuredStory.title, action: featuredStory.action },
        story: featuredStory.story,
      },
    },
  ],
  docs: {
    use: [
      "Result cards on product and solution pages, to show what customers reached. A featured story to open the customers page or a solution page.",
      "For a quote on its own, use Testimonials.",
    ],
    rules: [
      "Only figures and lines the site states, each with its case study link.",
      "A card's figure and what it measures are one heading, 24px, all in the primary text color (design lead, 2026-12-03). The featured story's figures are large and mono, in the primary text color like every large number (design lead, 2026-12-04; indigo before). Never in the accent.",
      "Each card and the featured story show the company's logo from the customer logo library, in the primary text color, 28px tall on a card and 30px in the featured story (design lead, 2026-12-03); the name as text only while its logo isn't in the library.",
      "The featured story's media is a placeholder until the page supplies the image.",
    ],
    anatomy: [
      { part: "Heading", note: "Kicker, title and an optional action." },
      { part: "Card", note: "Logo, one heading with the figure and what it measures, the line, a link, and a footer with the category." },
      { part: "Featured story", note: "Media on the left; logo and summary at the top and the figures in cells and a link at the bottom on the right, the space between them empty; no quote." },
    ],
    props: [
      { name: "layout", type: '"cards" | "featured"', note: "Cards or one story." },
      { name: "items", type: "{ company, metric, metricLabel?, text, category?, detail?, link }[]", note: "The cards." },
      { name: "story", type: "{ company, logo?, summary?, metrics?, link, mediaLabel?, visual? }", note: "The featured story; logo is the company's id in the logo library; visual is the real image for its media (a logo on a plate)." },
      { name: "header", type: "{ kicker?, title, description?, action? }", note: "Optional." },
    ],
  },
  fields: [
    { prop: "layout", label: "Layout", kind: "select", options: [{ value: "cards", label: "Result cards" }, { value: "featured", label: "Featured story" }] },
  ],
})
