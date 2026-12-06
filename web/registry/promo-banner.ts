import { PromoBanner, type PromoBannerProps } from "../sections/promo-banner"
import { agentsWebinar, ragGuide } from "../content/platform"
import { defineSection } from "./types"

export const promoBanner = defineSection<PromoBannerProps>({
  id: "promo-banner",
  name: "Promo banner",
  category: "cta",
  summary: "A promo for a webinar, guide or report on a plate: a kicker, a title, a line and one button.",
  file: "promo-banner",
  component: PromoBanner,
  variants: [
    {
      id: "split",
      name: "Split with media",
      description: "The AI Agents page's on-demand webinar, with a slot for its cover on the right.",
      props: { layout: "split", promo: agentsWebinar, media: "right", mediaLabel: "Webinar cover", tone: "purple" },
    },
    {
      id: "slim",
      name: "Slim",
      description: "The RAG page's evaluation guide in one row inside a plate, between two sections.",
      props: { layout: "slim", promo: ragGuide, tone: "blue" },
    },
  ],
  docs: {
    use: ["Inside a page, to point to one piece of content: a webinar, a guide, a report. For the page's closing call to action, use CTA."],
    rules: [
      "One promo, one action. The kicker says what it is (webinar, guide, report).",
      "Split's media slot holds the content's cover; until it exists, the placeholder holds its place. Never ship it.",
      "Slim is one row on desktop: the icon's tile, 40px to balance the text beside it, the title on one line with its line in small text under it, and the button. No kicker label (design lead, 2026-12-04).",
      "Split's media is narrower than its text, 7 to 4 from lg, so the cover is about as tall as the text beside it (design lead, 2026-12-04).",
    ],
    anatomy: [
      { part: "Kicker", note: "An icon tile and what it is, in mono; in Slim, the tile alone." },
      { part: "Title and line", note: "The content's title and one line; in Slim, the line under the title in small text." },
      { part: "Action", note: "A button." },
      { part: "Media", note: "Split only, on either side." },
    ],
    props: [
      { name: "promo", type: "{ kicker, icon?, title, text?, action }", note: "The content." },
      { name: "layout", type: '"split" | "slim"', note: "With media, or one row." },
      { name: "media, mediaLabel", type: '"right" | "left", string', note: "Split: the media's side and its placeholder label." },
      { name: "tone", type: "tone", note: "The kicker icon's color family." },
    ],
  },
  fields: [
    { prop: "layout", label: "Layout", kind: "select", options: [{ value: "split", label: "Split" }, { value: "slim", label: "Slim" }] },
    { prop: "media", label: "Media side", kind: "select", options: [{ value: "right", label: "Right" }, { value: "left", label: "Left" }] },
  ],
})
