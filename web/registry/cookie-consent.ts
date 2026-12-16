import { CookieConsent, type CookieConsentProps } from "../sections/cookie-consent"
import { cookieConsent } from "../content/site"
import { defineSection } from "./types"

export const cookieConsentSection = defineSection<CookieConsentProps>({
  id: "cookie-consent",
  name: "Cookie consent",
  category: "utility",
  summary: "The cookie consent banner along the bottom edge and its preference center, the design OneTrust is styled to on qdrant.tech.",
  file: "cookie-consent",
  component: CookieConsent,
  variants: [
    {
      id: "banner",
      name: "Banner",
      description: "The bar along the bottom of the window. Cookies Settings opens the preference center.",
      props: { ...cookieConsent, layout: "banner", inline: true },
    },
    {
      id: "preferences",
      name: "Preference center",
      description: "The dialog Cookies Settings opens: each category with its switch, folded descriptions, and the choices at the foot.",
      props: { ...cookieConsent, layout: "preferences" },
    },
  ],
  docs: {
    use: [
      "On every page, until the visitor makes a choice. The footer's Cookie Consent opens the preference center again.",
      "The copy is the site's OneTrust settings, word for word. Change it there, then here.",
    ],
    rules: [
      "The popover surface along the bottom edge, a line on top, the content in the 1200px container (2026-12-16).",
      "Three buttons: Accept All Cookies is the primary, Reject All the secondary, Cookies Settings the outline. No close X: the banner closes through a choice.",
      "On phones it stays short so the page shows: the title for screen readers only, the text at 12px, the small buttons in one row.",
      "The preference center is a dialog on the same surface. Each category's switch is the accent when on; Strictly Necessary is Always Active, with no switch.",
    ],
    anatomy: [
      { part: "Title", note: "16px, the heading weight. Hidden on phones, still read." },
      { part: "Text", note: "14px muted (12px on phones), ending in the Learn more link to the privacy policy's cookies section." },
      { part: "Buttons", note: "Cookies Settings (outline), Reject All (secondary), Accept All Cookies (primary)." },
      { part: "Preference center", note: "Title and close, the intro, More information, Allow All, then the categories, then Reject All and Confirm My Choices." },
      { part: "Category", note: "A plus that unfolds its description, its name, and a switch or Always Active." },
    ],
    props: [
      { name: "layout", type: '"banner" | "preferences"', note: "The banner, or the preference center on its own." },
      { name: "inline", type: "boolean", note: "The banner in the flow instead of fixed to the window's bottom edge." },
      { name: "title, text, policy", type: "string, string, { label, href }", note: "The banner's copy and its policy link." },
      { name: "accept, reject, settings", type: "string", note: "The three buttons." },
      { name: "preferences", type: "CookiePreferences", note: "The preference center's copy and its categories." },
    ],
  },
  fields: [
    { prop: "title", label: "Title", kind: "text" },
    { prop: "text", label: "Text", kind: "text" },
  ],
})
