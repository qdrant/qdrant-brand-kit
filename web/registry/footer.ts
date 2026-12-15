import { Footer, type FooterProps } from "../sections/footer"
import { footer as content } from "../content/site"
import { defineSection } from "./types"

export const footer = defineSection<FooterProps>({
  id: "footer",
  name: "Footer",
  category: "footer",
  summary: "The site's footer: the brand and link columns, the signup and the certifications in cards, and the legal bar.",
  file: "footer",
  component: Footer,
  variants: [
    {
      id: "full",
      name: "Full",
      description: "Every page of the site.",
      props: { variant: "full", ...content },
    },
    {
      id: "minimal",
      name: "Minimal",
      description: "The legal bar only, for landing pages.",
      props: { variant: "minimal", legal: content.legal, copyright: content.copyright },
    },
  ],
  docs: {
    use: ["Full on every page; minimal on landing pages."],
    rules: [
      "The home's footer on every page (design lead, 2026-12-14): the brand and the link columns in one card, the signup and the badges each in a card under it, the cards' gap apart, then the legal bar. No lines.",
      "Four link columns at most, each under its heading, in the site's order.",
      "Certification badges are the ones in web/assets/badges, drawn in the muted text color.",
      "Social marks are outline icons in Lucide's style (lib/social-icons.tsx). A mark without a confirmed link has none.",
      "The signup is its heading over the email field, no paragraph (design lead, 2026-12-05).",
      "Its cards sit 128px under the section above, like any section; right under a call to action with a graphic, whose own room holds that gap.",
    ],
    anatomy: [
      { part: "Links card", note: "The logo and the social marks, then the link columns. Two per row on phones, spread across the card from lg." },
      { part: "Signup card", note: "A heading over an email field and Subscribe." },
      { part: "Badges card", note: "SOC 2, GDPR, HIPAA and heyData's Seal of Quality, Data Protection, under the heading Security and compliance." },
      { part: "Legal bar", note: "The copyright, the status link when given, and the legal links." },
    ],
    props: [
      { name: "variant", type: '"full" | "minimal"', note: "Minimal shows the legal bar only." },
      { name: "wordmark", type: '"none" | "dots" | "dust" | "fade"', note: "A wordmark band for the Home drafts; none on the site." },
      { name: "columns", type: "{ title, links }[]", note: "The link columns." },
      { name: "newsletter", type: "{ title }", note: "The signup's heading." },
      { name: "legal, copyright", type: "string[], string", note: "The legal bar." },
    ],
  },
  fields: [],
})
