import { PricingTiers, type PricingTiersProps } from "../sections/pricing-tiers"
import { pricingTiers as content } from "../content/conversion"
import { defineSection } from "./types"

const onPremise = content.groups.filter((g) => g.label === "On-Premise")

export const pricingTiers = defineSection<PricingTiersProps>({
  id: "pricing-tiers",
  name: "Pricing tiers",
  category: "pricing",
  summary: "The plans side by side in a grid of cards, with a toggle between groups, or wide cards for enterprise options.",
  file: "pricing-tiers",
  component: PricingTiers,
  variants: [
    {
      id: "grid",
      name: "Tier grid",
      description: "Free, Standard and Premium as cards side by side, with the Managed / On-Premise toggle (Pricing).",
      props: {
        layout: "grid",
        header: { title: content.title, description: content.description, action: content.action, secondaryAction: content.secondaryAction },
        groups: content.groups,
        calculator: content.calculator,
      },
    },
    {
      id: "enterprise",
      name: "Enterprise cards",
      description: "Hybrid and Private Cloud as wide cards with what they're best for and their benefits (Pricing, On-Premise).",
      props: { layout: "enterprise", groups: onPremise, calculator: content.calculator },
    },
  ],
  docs: {
    use: [
      "The tier grid at the top of the pricing page. Enterprise cards for options sold through sales, under the grid or on an enterprise page.",
    ],
    rules: [
      "Price lines exactly as the site writes them. Never a number for the layout.",
      "Tiers are cards side by side, the cards' gap apart (split by hairlines until 2026-12-14). One tier is highlighted: an indigo mark on its top edge and the primary button; the rest have secondary buttons, even one to sign up or contact us (design lead, 2026-12-04).",
      "Feature checks are small teal marks, the sign of success (design lead, 2026-12-04); no other icons.",
      "In the grid, every tier's button sits on one line, and its list starts on one line, whatever the text above (design lead, 2026-12-04).",
      "The toggle shows only with two or more groups.",
    ],
    anatomy: [
      { part: "Heading", note: "Centered, with the main action and a second one." },
      { part: "Toggle", note: "One tab per group, the active one on a plate." },
      { part: "Tier", note: "Name, price line, who it's for, the button, then the features." },
      { part: "Calculator line", note: "A question and a link to the calculator." },
    ],
    props: [
      { name: "layout", type: '"grid" | "enterprise"', note: "Hairline grid or wide cards." },
      { name: "groups", type: "{ label, tiers: { name, price?, description?, features?, featureGroups?, note?, cta, highlight? }[] }[]", note: "One group per tab." },
      { name: "header", type: "{ kicker?, title, description?, action?, secondaryAction? }", note: "Optional." },
      { name: "calculator", type: "{ text, prefix?, link }", note: "The line under the tiers." },
    ],
  },
  fields: [{ prop: "layout", label: "Layout", kind: "select", options: [{ value: "grid", label: "Tier grid" }, { value: "enterprise", label: "Enterprise cards" }] }],
})
