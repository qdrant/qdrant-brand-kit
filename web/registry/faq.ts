import { Faq, type FaqProps } from "../sections/faq"
import { cloudFaq, hybridFaq } from "../content/conversion"
import { defineSection } from "./types"

export const faq = defineSection<FaqProps>({
  id: "faq",
  name: "FAQ",
  category: "faq",
  summary: "Questions and answers in an accordion: beside the heading (the default), or in tabs by category.",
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
      description: "Tabs per category over the questions, for a long list (Cloud).",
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
      "The active category is marked in indigo; inactive ones are muted.",
      "On phones the category tabs stay on one line and scroll and swipe, the selected one kept in view (design lead, 2026-12-03).",
    ],
    anatomy: [
      { part: "Heading", note: "Title, optional line and action." },
      { part: "Tabs", note: "Categories only: one per category, the active one underlined in indigo." },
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
