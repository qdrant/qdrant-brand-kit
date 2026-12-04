import { Newsletter, type NewsletterProps } from "../sections/newsletter"
import { newsletter as content } from "../content/conversion"
import { defineSection } from "./types"

export const newsletter = defineSection<NewsletterProps>({
  id: "newsletter",
  name: "Newsletter",
  category: "forms",
  summary: "One email field and a Subscribe button, with a title and a line, as a band on hairlines.",
  file: "newsletter",
  component: Newsletter,
  variants: [
    {
      id: "band",
      name: "Band",
      description: "The title and line on the left, the field centered in its cell on the right, between hairlines (the footer's copy).",
      props: { ...content },
    },
  ],
  docs: {
    use: ["Between sections or above the footer. The footer has its own sign-up. The card, on a plate, was removed (design lead, 2026-12-04)."],
    rules: [
      "One email field and one button; never ask for more here.",
      "The field's label is for screen readers; the placeholder shows the hint.",
      "The form isn't wired: a page connects it.",
      "The line stops at the reading measure, 52ch, like all running text; the form sits centered in its cell from lg (design lead, 2026-12-04).",
    ],
    anatomy: [
      { part: "Text", note: "Title and one line." },
      { part: "Form", note: "Email field and the Subscribe button; they stack on phones." },
    ],
    props: [
      { name: "title, description", type: "string", note: "The text." },
      { name: "placeholder, submit", type: "string", note: "The field's hint and the button." },
    ],
  },
  fields: [
    { prop: "title", label: "Title", kind: "text" },
    { prop: "description", label: "Description", kind: "textarea" },
  ],
})
