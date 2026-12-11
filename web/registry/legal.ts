import { Legal, type LegalProps } from "../sections/legal"
import { privacyPolicy } from "../content/legal"
import { defineSection } from "./types"

// Where the studio's excerpt stops: the block with this id. It fails loudly if the id is renamed, instead of quietly
// cutting the text somewhere else (the review, 2026-12-09).
const excerptEnd = privacyPolicy.blocks.findIndex((b) => "id" in b && b.id === "13-data-processing-outside-the-eea")
if (excerptEnd < 0) throw new Error("registry/legal: the privacy policy has no block 13-data-processing-outside-the-eea")

export const legal = defineSection<LegalProps>({
  id: "legal",
  name: "Legal",
  category: "content",
  summary: "Long legal text laid out like a blog post: the title, numbered sections in a reading column, and a sticky contents list on its right.",
  file: "legal",
  component: Legal,
  variants: [
    {
      id: "policy",
      name: "Policy",
      // An excerpt, the introduction and its first two subsections, so the canvas stays short; a page gives the
      // whole text (design lead, 2026-12-05).
      description: "The privacy policy's opening, verbatim (/legal/privacy-policy/): its introduction, contact details and legal bases. A page gives the whole text.",
      props: {
        title: privacyPolicy.title,
        contentsTitle: privacyPolicy.contentsTitle,
        blocks: privacyPolicy.blocks.slice(0, excerptEnd),
      },
    },
  ],
  docs: {
    use: ["Privacy policy, terms, impressum, a DPA: text people read to the letter. For a post, use Article."],
    rules: [
      "Legal text is never shortened or reworded on a page: a page gives it whole. Only the studio's example is cut, to the policy's opening.",
      "Headings keep their numbers. The contents list them, the one in view in indigo.",
      "No images, no actions. Links appear as written.",
      "Laid out like a blog post (design lead, 2026-12-05): the title on the text's left edge (design lead, 2026-12-09; centered until then), the text at 18px in a 600px column and the contents on its right, the two together at the center of the page, 96px apart.",
    ],
    anatomy: [
      { part: "Title", note: "The H1, and the date it took effect when there is one." },
      { part: "Contents", note: "Sticky on the text's right from lg, above it on smaller screens." },
      { part: "Sections", note: "Numbered H2 and H3, paragraphs and lists." },
    ],
    props: [
      { name: "title", type: "string", note: "The H1." },
      { name: "updated", type: "string", note: "A line under the title. Optional." },
      { name: "blocks", type: "ProseBlock[]", note: "The text. A line break reads as a space, except in a p with lines: true, like the Impressum's addresses." },
      { name: "contentsDepth", type: "2 | 3", note: "Sections only, or subsections too." },
    ],
  },
  fields: [
    {
      prop: "contentsDepth",
      label: "Contents",
      kind: "select",
      options: [
        { value: "3", label: "Sections and subsections" },
        { value: "2", label: "Sections" },
      ],
    },
  ],
})
