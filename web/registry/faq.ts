import { Faq, type FaqProps } from "../sections/faq"
import { cloudFaq, hybridFaq } from "../content/conversion"
import { defineSection } from "./types"

export const faq = defineSection<FaqProps>({
  id: "faq",
  name: "FAQ",
  category: "faq",
  summary: "Questions and answers in an accordion beside the heading: in one list (the default), or by category under a menu.",
  file: "faq",
  component: Faq,
  variants: [
    {
      id: "split",
      name: "Split",
      description: "The default (design lead, 2026-12-04): the heading on the left, the questions on the right, with no button (Hybrid Cloud).",
      props: { layout: "split", header: { title: hybridFaq.title }, items: hybridFaq.items },
    },
    {
      id: "categories",
      name: "Categories",
      description: "For a long list (Cloud): the heading and a vertical menu of the categories on the left, every category's questions on the right under its sub-heading (design lead, 2026-12-04).",
      props: { layout: "categories", header: { title: cloudFaq.title }, categories: cloudFaq.categories },
    },
  ],
  docs: {
    use: [
      "Near the end of a page, before the closing call to action. Split, the heading beside the questions, is the default, with no button (design lead, 2026-12-04); categories for more than ten questions. The narrow, centered column was removed the same day.",
    ],
    rules: [
      "The site's questions and answers, word for word.",
      "Questions sit on hairlines, without a box; the open one stays in the page's color, never a fill.",
      "Categories: the menu sits under the heading, a vertical list on a line with a node at each item, like feature tabs: the current category in the text color with an indigo node, the others muted with a softer node. It follows the scroll and jumps to a category on click; from lg the heading and menu stay in view while the questions scroll (design lead, 2026-12-04; tabs over one category at a time until then).",
      "Categories: each category's questions sit under its sub-heading, in the card title style, 48px between categories.",
      "On phones and tablets, under lg, the menu hides and the categories stack under the heading, each under its sub-heading.",
    ],
    anatomy: [
      { part: "Heading", note: "Title, optional line and action." },
      { part: "Menu", note: "Categories only: under the heading, one item per category, the current one marked by its node." },
      { part: "Sub-heading", note: "Categories only: the category's name above its questions." },
      { part: "Question", note: "A trigger with a chevron; the answer in body text." },
    ],
    props: [
      { name: "layout", type: '"split" | "categories"', note: "The arrangement; split by default (design lead, 2026-12-04)." },
      { name: "header", type: "{ kicker?, title, description?, action? }", note: "The heading block." },
      { name: "items", type: "{ question, answer?, list? }[]", note: "Split. list: points under the answer, or in its place (2026-12-02). A question with neither an answer nor a list yet shows but doesn't open." },
      { name: "categories", type: "{ label, items }[]", note: "Categories." },
    ],
  },
  fields: [
    {
      prop: "layout",
      label: "Layout",
      kind: "select",
      options: [
        { value: "split", label: "Split" },
        { value: "categories", label: "Categories" },
      ],
    },
  ],
})
