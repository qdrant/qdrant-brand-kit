import { Cta, type CtaProps } from "../sections/cta"
import { closingCta, navActions } from "../content/site"
import { defineSection } from "./types"

export const cta = defineSection<CtaProps>({
  id: "cta",
  name: "Call to action",
  category: "cta",
  summary: "A heading and one or two actions, to close a page or break up a long one.",
  file: "cta",
  component: Cta,
  variants: [
    {
      id: "closing",
      name: "Closing",
      description: "The home's closing call to action: the text and buttons on the left, the dust planet in the right corner, its ring running past the rails.",
      props: { layout: "closing", ...closingCta },
    },
    {
      id: "closing-dust",
      name: "Closing, dust",
      description: "The secondary closing call to action: the same text and buttons, over the dust pattern the hero had (the vector flow in dust) instead of the planet.",
      props: { layout: "closing", backdrop: "dust", ...closingCta },
    },
    {
      id: "panel",
      name: "Panel",
      description: "A framed card inside a page: heading on the left, actions on the right.",
      props: { layout: "panel", ...closingCta, secondary: navActions.contact },
    },
    {
      id: "band",
      name: "Band",
      description: "One slim card between sections: the title on the left, the actions on the right.",
      props: { layout: "band", ...closingCta },
    },
    {
      id: "command",
      name: "Command",
      description: "The title as a command at a prompt, in a terminal window, with a blinking caret.",
      props: { layout: "command", ...closingCta, secondary: navActions.contact },
    },
  ],
  docs: {
    use: [
      "Closing once, at the end of a page, right before the footer.",
      "Panel or band in the middle of a long page, after the section that earns the click.",
      "Command to close a page whose closing line speaks like a console, as Engines Ready. Awaiting Your Command. does (approved by the design lead, 2026-12-04).",
    ],
    rules: [
      "One primary action, never two side by side. A second action is the secondary button. When one of them is to sign up, contact us or log in, it's the primary, ranked sign up, then contact, then log in, and the other steps down to secondary (design lead, 2026-12-04).",
      "Closing is the home's, on every page (design lead, 2026-12-14; a centered statement until then): the text and buttons on the left, in the left half at most, 104px above and below, and the footer's cards right under it. From lg, the dust planet sits in the right corner, its ring running past the rails, cropped at the section's top and bottom (design lead, 2026-12-15; Home A's polygon vector globe until then). A page can give its own graphic (visual), or none (visual={null}) when its footer has no cards, like a landing page's minimal footer.",
    ],
    anatomy: [
      { part: "Heading", note: "A statement: 56px from lg in the closing layout, a section title in the panel, a card title in the band." },
      { part: "Description", note: "Optional, one line." },
      { part: "Actions", note: "Primary, then an optional secondary button." },
      { part: "Command", note: "Optional, closing: a line to copy under the buttons, like Edge's install command." },
      { part: "Graphic", note: "Closing, from lg: the dust planet on the right unless the page gives its own, or none; the dust version has the hero's dust pattern behind it instead." },
    ],
    props: [
      { name: "layout", type: '"closing" | "panel" | "band" | "command"', note: "Closing (the default), framed, slim, or a command in a terminal." },
      { name: "title, description", type: "string", note: "title is required." },
      { name: "primary, secondary", type: "{ label, href }", note: "primary is required." },
      { name: "command", type: "string", note: "Closing: a command to run, under the buttons as a line to copy, never a button's label (design lead, 2026-12-09)." },
      { name: "visual", type: "ReactNode | null", note: "Closing: the graphic on the right. Left out, the dust planet; null for none." },
      { name: "backdrop", type: '"planet" | "dust"', note: "Closing: planet (the default), or dust, the secondary version: the hero's dust pattern behind the section instead of the planet (design lead, 2026-12-15)." },
    ],
  },
  fields: [
    {
      prop: "layout",
      label: "Layout",
      kind: "select",
      options: [
        { value: "closing", label: "Closing" },
        { value: "panel", label: "Panel" },
        { value: "band", label: "Band" },
        { value: "command", label: "Command" },
      ],
    },
    { prop: "title", label: "Heading", kind: "textarea" },
    { prop: "description", label: "Description", kind: "textarea" },
  ],
})
