import { Article, type ArticleProps } from "../sections/article"
import { articleToc, releasePost } from "../content/listings"
import { defineSection } from "./types"

export const article = defineSection<ArticleProps>({
  id: "article",
  name: "Article",
  category: "content",
  summary: "A blog post: title and byline, a hero image slot, prose with a sticky contents list, and share links.",
  file: "article",
  component: Article,
  variants: [
    {
      id: "post",
      name: "Post",
      description:
        "The opening of the Qdrant 1.20 post, verbatim. The pull quote is a labeled placeholder (the post has none), and the hero and chart are placeholder frames.",
      props: {
        title: releasePost.title,
        authors: releasePost.authors,
        date: releasePost.date,
        toc: articleToc,
        tocTitle: releasePost.tocTitle,
        blocks: releasePost.blocks,
        share: releasePost.share,
      },
    },
  ],
  docs: {
    use: ["A blog post, an article or a release post. For legal text, use Legal; for docs, the docs site."],
    rules: [
      "Prose stays in a 680px reading column (about 78 characters a line); the contents sit beside it from lg and stay in view.",
      "A post's text is between the primary and secondary text colors, neutral-300 on dark and neutral-800 on light (--web-prose); its headings, bold text and inline code are in the primary one (design lead, 2026-12-22).",
      "A post's headings are 56px (H1), 32px (H2) and 24px (H3) from lg, 48, 24 and 20px from md, and 32, 20 and 20px on phones. A benchmark report and a security advisory keep their H2s at 24px and H3s at 20px (design lead, 2026-12-22).",
      "From lg the text column and the contents sit together at the center of the page, 96px apart; the title and hero image keep the container's full width (design lead, 2026-12-05).",
      "The contents list the post's H2s and H3s; the one in view is marked in indigo.",
      "Code in a plate with its language; inline code in mono. Never a screenshot of code.",
      "A quote only when the post quotes someone, with who said it.",
      "Figures carry the post's own caption.",
    ],
    anatomy: [
      { part: "Title and byline", note: "The H1, authors and date in mono." },
      { part: "Hero image", note: "A wide slot, a placeholder until the post's image." },
      { part: "Prose", note: "H2, H3, paragraphs, lists, code, quote, figure." },
      { part: "On this page", note: "Sticky from lg, hidden below." },
      { part: "Share", note: "Links after the prose and under the contents." },
    ],
    props: [
      { name: "title, authors, date", type: "string", note: "The post's heading and byline." },
      { name: "blocks", type: "ProseBlock[]", note: "h2, h3 (with ids), p, list, code, quote, note (a callout with a list), figure (with its visual from web/visuals). Text marks `code` and **bold**. A line break in text reads as a space, except in a p with lines: true (an address)." },
      { name: "toc", type: "{ id, label, level? }[]", note: "The contents; from the headings when left out." },
      { name: "share", type: "{ label, href }[]", note: "Share links." },
      { name: "heroImage", type: "boolean", note: "Show the hero slot. On by default." },
      { name: "hero", type: "string", note: "The hero image: the post's JPG thumbnail (web/assets/blog)." },
      { name: "back", type: "{ label, href }", note: "A way back, above the title." },
      { name: "status", type: "{ label, tone }", note: "A status chip over the title (a security advisory's)." },
      { name: "facts", type: "{ label, value }[]", note: "Facts under the title, a mono label and its value each (Detected, Last updated)." },
    ],
  },
  fields: [
    { prop: "title", label: "Title", kind: "text" },
    { prop: "heroImage", label: "Hero image", kind: "boolean" },
  ],
})
