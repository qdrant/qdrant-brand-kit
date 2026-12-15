import { Bento, type BentoProps } from "../sections/bento"
import { relaunchEnterprise } from "../content/home-relaunch"
import { composableSearch, enterprise } from "../content/sections"
import { ComplianceBadgesAll, MonitoringSteps, SsoProviders, TenantKeys } from "../visuals/home-relaunch"
import { ZoneGlobePolygon } from "../visuals/zone-globe-polygon"
import { defineSection } from "./types"

export const bento = defineSection<BentoProps>({
  id: "bento",
  name: "Bento",
  category: "features",
  summary: "Tiles of different sizes in one grid: a checklist tile beside captioned media tiles, or 4 to 6 cards arranged by count.",
  file: "bento",
  component: Bento,
  variants: [
    {
      id: "enterprise",
      name: "Security and tiles",
      description:
        "The home page: the Security tile, its SSO providers on a bridge under Space's indigo horizon, beside four tiles, each with its graphic in Home A's polygon style.",
      props: {
        compact: true,
        header: { title: relaunchEnterprise.title, description: relaunchEnterprise.description, action: relaunchEnterprise.action },
        list: { ...relaunchEnterprise.security, visual: <SsoProviders />, visualFirst: true, pattern: "space-horizon", patternHold: 60 },
        tiles: relaunchEnterprise.tiles.map((tile, i) => ({
          ...tile,
          visual: [<TenantKeys key="tenants" />, <ComplianceBadgesAll key="compliance" />, <MonitoringSteps key="monitoring" />, <ZoneGlobePolygon key="zones" />][i],
        })),
      },
    },
    {
      id: "checklist",
      name: "Checklist and tiles",
      description: "A list of capabilities with three proof tiles (the qdrant.tech home until 2026-12-14, Enterprise-ready tooling).",
      props: {
        header: { title: enterprise.title, description: enterprise.description, action: enterprise.action },
        list: { items: enterprise.list },
        tiles: enterprise.tiles,
      },
    },
    {
      id: "cards-4",
      name: "Four cards",
      description: "Wide and narrow, then narrow and wide; the wide cards hold media (Cloud capabilities).",
      props: { layout: "cards", header: { kicker: composableSearch.kicker, title: composableSearch.title, description: composableSearch.description }, cards: composableSearch.items.slice(0, 4) },
    },
    {
      id: "cards-5",
      name: "Five cards",
      description: "Two halves with media, then three thirds (Cloud capabilities).",
      props: { layout: "cards", header: { kicker: composableSearch.kicker, title: composableSearch.title, description: composableSearch.description }, cards: composableSearch.items.slice(0, 5) },
    },
    {
      id: "cards-6",
      name: "Six cards",
      description: "A tall card, a wide one beside it over two small ones, then a wide card and a small one; every card has media (Cloud capabilities, design lead, 2026-12-02).",
      props: { layout: "cards", header: { kicker: composableSearch.kicker, title: composableSearch.title, description: composableSearch.description }, cards: composableSearch.items.slice(0, 6) },
    },
  ],
  docs: {
    use: [
      "A group of related capabilities where one is a list and the rest are best shown, like enterprise features.",
      "Cards: 4 to 6 capabilities of different weight, when a plain grid would make them all look equal.",
    ],
    rules: [
      "Checklist: one large tile and three small ones. Cards: 4, 5 or 6, arranged by count; for more, use the feature grid. Every tile is a plate.",
      "In the cards layout, the first cards are the large ones: put the most important first. Four and five cards: the large cards hold media above their text. Six (design lead, 2026-12-02): every card holds media, the tall one above its text, the wide ones to the right of it (under it below 1024px), the small ones under it, and the three rows are the same height.",
      "A card's icon sits beside its title, centered on it: the icon alone, no tile, in its color family, at the title's size (20px) (design lead, 2026-12-01).",
      "Media slots hold real screenshots or diagrams; the placeholder is for review only.",
      "Captions are short labels, not sentences.",
    ],
    anatomy: [
      { part: "Heading", note: "With an action on the right." },
      { part: "Checklist tile", note: "Spans two rows." },
      { part: "Media tiles", note: "A media slot and a caption each; the first spans two columns." },
      { part: "Cards", note: "Cards layout: a bare icon beside the title, a line of text, and media on the large ones (on all six with six cards)." },
    ],
    props: [
      { name: "header", type: "{ kicker?, title, description?, action? }", note: "The heading block. Optional: left out where the site's section has none (the Security page's enterprise cards)." },
      { name: "label", type: "string", note: "With no header, an H2 for screen readers only, so the cards' H3s don't fall under the section before." },
      { name: "layout", type: '"checklist" | "cards"', note: "A checklist beside media tiles, or cards arranged by count." },
      { name: "list", type: "{ title?, items }", note: "Checklist: the checklist." },
      { name: "tiles", type: "string[]", note: "Checklist: three captions." },
      { name: "cards", type: "{ title, text?, icon?, tone?, tag?, link?, visual? }[]", note: "Cards: 4 to 6. tag: a line in mono caps above the title. link: an arrow link under the text. visual: the card's own visual in its media slot." },
      { name: "media", type: "boolean", note: "false: no placeholder in a large card's media slot, only a card's own visual. Default true." },
    ],
  },
  fields: [{ prop: "layout", label: "Layout", kind: "select", options: [{ value: "checklist", label: "Checklist" }, { value: "cards", label: "Cards" }] }],
})
