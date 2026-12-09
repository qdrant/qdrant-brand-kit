import { SignupForm, type SignupFormProps } from "../sections/signup-form"
import { serverless, startups } from "../content/conversion"
import { defineSection } from "./types"

export const signupForm = defineSection<SignupFormProps>({
  id: "signup-form",
  name: "Sign-up form",
  category: "forms",
  summary: "An application or a waitlist: what joining gets you beside the site's form.",
  file: "signup-form",
  component: SignupForm,
  variants: [
    {
      id: "application",
      name: "Application",
      description: "The program's benefits on hairlines, each with its icon's tile, beside the application form (Qdrant for Startups).",
      props: {
        layout: "application",
        header: { title: startups.title, description: startups.description },
        benefitsTitle: startups.benefitsTitle,
        benefits: startups.benefits,
        form: startups.form,
      },
    },
    {
      id: "waitlist",
      name: "Waitlist",
      description: "Numbered reasons to join beside the waitlist form (Qdrant Serverless).",
      props: {
        layout: "waitlist",
        header: { kicker: serverless.kicker, title: serverless.title, description: serverless.description },
        benefitsTitle: serverless.benefitsTitle,
        benefitsDescription: serverless.benefitsDescription,
        benefits: serverless.benefits,
        aside: serverless.aside,
        form: serverless.form,
      },
    },
  ],
  docs: {
    use: ["A program application (startups, partners) or a waitlist for a product in early access. For general questions, use Contact."],
    rules: [
      "Fields, labels and options exactly as the site's form, in its order.",
      "Benefits are the program's own; icons on tiles in color (application) or numbers in mono (waitlist).",
      "Application: the benefits sit on hairlines like the waitlist's reasons, each icon's tile where the waitlist has its number, never on plates, so they don't compete with the form's plate (design lead, 2026-12-05).",
      "Waitlist: each number in mono is centered on its title's first line (design lead, 2026-12-05).",
      "The form sits 96px from the content beside it from lg (the benefits, or the heading when there are none), wider than the website's 64px between blocks side by side (design lead, 2026-12-05).",
      "The form isn't wired: a page connects it.",
    ],
    anatomy: [
      { part: "Heading", note: "Kicker, title and line." },
      { part: "Benefits", note: "A title and line, then the benefits on hairlines, each with its icon tile or its number." },
      { part: "Form", note: "The site's fields, fine print and the submit button, on a plate in a tray." },
    ],
    props: [
      { name: "layout", type: '"application" | "waitlist"', note: "Icons on hairlines, or numbers on hairlines." },
      { name: "header", type: "{ kicker?, title, description? }", note: "The heading block." },
      { name: "benefits", type: "{ title, text?, icon? }[]", note: "What joining gets you. Optional: without benefits, the heading sits beside the form." },
      { name: "benefitsTitle, benefitsDescription, aside", type: "string", note: "Text around the benefits." },
      { name: "form", type: "{ title?, fields, submit, note? }", note: "The form, as in Contact." },
    ],
  },
  fields: [{ prop: "layout", label: "Layout", kind: "select", options: [{ value: "application", label: "Application" }, { value: "waitlist", label: "Waitlist" }] }],
})
