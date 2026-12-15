import { FeatureTabs, type FeatureTabsProps } from "../sections/feature-tabs"
import { performance } from "../content/sections"
import { LAYERS, engineCore, engineLayers } from "../content/vector-search-relaunch"
import { defineSection } from "./types"

export const featureTabs = defineSection<FeatureTabsProps>({
  id: "feature-tabs",
  name: "Feature tabs",
  category: "features",
  summary: "A list of features on the left that switches the media on the right.",
  file: "feature-tabs",
  component: FeatureTabs,
  variants: [
    {
      id: "vertical",
      name: "Vertical list",
      description: "Four features, one visual at a time (home, Performance by Design).",
      props: { header: { title: performance.title }, items: performance.items },
    },
    {
      id: "top",
      name: "Tabs on top",
      description: "The titles as a row of tabs on a tray, the active one's text under them, the media across the page.",
      props: { header: { title: performance.title }, items: performance.items, layout: "top" },
    },
    {
      id: "stack",
      name: "Stack",
      description: "The items as a stack of rows on the left that is itself the tabs, the active one lit; its title, text and links on the right.",
      proposal: "PMM, 2026-12-10 (Meina): the vector search page's engine layers, Query to Rust Core, as a clickable stack that advances on its own (autoplay) until clicked. Each row takes the item's icon, tag and detail.",
      // The vector search page's own stack (its draft), since the rows are short tags with an icon and a detail line.
      props: {
        header: { title: engineCore.title, description: engineCore.description },
        axis: engineCore.axis,
        items: engineLayers.map((layer) => {
          const row = LAYERS.find((l) => l.name === layer.title)
          return { tag: layer.title, icon: row?.icon, detail: row?.detail, title: layer.heading, text: layer.text, link: layer.link }
        }),
        layout: "stack",
        autoplay: 7500,
      },
    },
  ],
  docs: {
    use: [
      "Three to five features that share one visual space, read one at a time.",
      "Tabs on top when the media matters more than the list: the titles become one row of tabs on a tray, the active one's line under them, and the media takes the full width.",
    ],
    rules: [
      "The active item shows its text and an indigo node on the line; the others show their title only, their nodes a softer indigo (design lead, 2026-12-02).",
      "Keep titles to one line at 1200px.",
    ],
    anatomy: [
      { part: "Heading", note: "Stacked." },
      { part: "List", note: "Titles on a line with a node each; the active one expands." },
      { part: "Media", note: "On a plate in a tray; it changes with the active item." },
    ],
    props: [
      { name: "layout", type: '"vertical" | "top" | "stack"', note: "List beside the media, tabs above it, or (proposal) a stack of rows as the tabs beside the active item's text." },
      { name: "visual", type: "ReactNode", note: "Proposal (2026-12-10): the section's own visual, centered under the header above the tabs (the vector search page's HNSW graph)." },
      { name: "header", type: "{ kicker?, title, description? }", note: "The heading block." },
      { name: "items", type: "{ title, text?, link?, visual?, visualFrame? }[]", note: "The features. The active one shows its text and link, and its visual (web/visuals) in a frame that hugs it, or a placeholder until a page gives one (2026-11-26)." },
    ],
  },
  fields: [
    {
      prop: "layout",
      label: "Layout",
      kind: "select",
      options: [
        { value: "vertical", label: "Vertical list" },
        { value: "top", label: "Tabs on top" },
        { value: "stack", label: "Stack (proposal)" },
      ],
    },
  ],
})
