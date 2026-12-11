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
      id: "centered",
      name: "Centered",
      description: "The page's closing statement, with room around it.",
      props: { layout: "centered", ...closingCta },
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
      description: "One slim line between sections, between two hairlines.",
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
      "Centered once, at the end of a page, before the footer.",
      "Panel or band in the middle of a long page, after the section that earns the click.",
      "Command to close a page whose closing line speaks like a console, as Engines Ready. Awaiting Your Command. does (approved by the design lead, 2026-12-04).",
    ],
    rules: [
      "One primary action, never two side by side. A second action is the secondary button. When one of them is to sign up, contact us or log in, it's the primary, ranked sign up, then contact, then log in, and the other steps down to secondary (design lead, 2026-12-04).",
      "No glows or patterns for now (design lead, 2026-11-21); they come in a later style stage.",
    ],
    anatomy: [
      { part: "Heading", note: "A statement: 56px from lg in the centered layout, a section title in the panel, a card title in the band." },
      { part: "Description", note: "Optional, one line." },
      { part: "Actions", note: "Primary, then an optional secondary button." },
      { part: "Command", note: "Optional, centered: a line to copy under the buttons, like Edge's install command." },
    ],
    props: [
      { name: "layout", type: '"centered" | "panel" | "band" | "command"', note: "Closing, framed, slim, or a command in a terminal." },
      { name: "title, description", type: "string", note: "title is required." },
      { name: "primary, secondary", type: "{ label, href }", note: "primary is required." },
      { name: "command", type: "string", note: "Centered: a command to run, under the buttons as a line to copy, never a button's label (design lead, 2026-12-09)." },
    ],
  },
  fields: [
    {
      prop: "layout",
      label: "Layout",
      kind: "select",
      options: [
        { value: "centered", label: "Centered" },
        { value: "panel", label: "Panel" },
        { value: "band", label: "Band" },
        { value: "command", label: "Command" },
      ],
    },
    { prop: "title", label: "Heading", kind: "textarea" },
    { prop: "description", label: "Description", kind: "textarea" },
  ],
})
