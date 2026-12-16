import { NotFound, type NotFoundProps } from "../sections/not-found"
import { notFoundPage } from "../content/listings"
import { defineSection } from "./types"

export const notFound = defineSection<NotFoundProps>({
  id: "not-found",
  name: "Not found",
  category: "utility",
  summary: "The 404 page: the 404 in dust with a starship that flies through it, the message, where to look instead, and two ways out.",
  file: "not-found",
  component: NotFound,
  variants: [
    {
      id: "stars",
      name: "Default",
      description: "The site's 404 copy and buttons (/404).",
      props: { ...notFoundPage },
    },
  ],
  docs: {
    use: ["The 404 page, alone between the navbar and the footer. The same layout works for other error pages with their own copy."],
    rules: [
      "The code is drawn in the dust pattern, with a starship that follows the pointer and parts the dust; with no pointer it flies a figure of eight through the code. The message is the page's H1, at a section heading's size, so the 404 leads.",
      "Space behind the whole section: it's marked for the page's stars, as a hero is.",
      "Two actions: home as the primary, support as the secondary.",
    ],
    anatomy: [
      { part: "Code", note: "404, in dust, with the starship." },
      { part: "Hint", note: "How to fly the ship, in mono, hidden for reduced motion." },
      { part: "Message", note: "The H1." },
      { part: "Help line", note: "Where to look instead, with links." },
      { part: "Actions", note: "Primary and secondary." },
    ],
    props: [
      { name: "code", type: "string", note: "404 by default." },
      { name: "hint", type: "string", note: "How to fly the ship." },
      { name: "title", type: "string", note: "The message." },
      { name: "help", type: "(string | { label, href })[]", note: "Text and links in order." },
      { name: "primary, secondary", type: "{ label, href }", note: "The actions." },
    ],
  },
  fields: [
    { prop: "code", label: "Code", kind: "text" },
    { prop: "hint", label: "Hint", kind: "text" },
    { prop: "title", label: "Message", kind: "text" },
  ],
})
