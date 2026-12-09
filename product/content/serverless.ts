// Serverless Spaces' example content. Labels from the live Console (cloud.qdrant.io, 2026-11-30): the list, a
// space's tabs and its Overview; the values (names, counts, rates, curves) are illustrative. The sparklines' shapes
// come from the product's Figma (juan-serverless-2, "Space-Details-B"): placeholders, not data.

export type SpaceStatus = "READY"

export type Space = {
  name: string
  id: string
  status: SpaceStatus
  region: string
  endpoint: string
}

// Six spaces (design lead, 2026-12-03). All in Frankfurt and READY: the only Serverless region and status the live
// Console showed. The names and IDs are illustrative.
export const spaces: Space[] = [
  {
    name: "extra-brown-leech",
    id: "4f8a2c61-7d3e-4b9a-a1c5-2e6f8b0d4a37",
    status: "READY",
    region: "🇩🇪 Frankfurt",
    endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  },
  {
    name: "quiet-silver-heron",
    id: "9b1d3f5a-2c4e-4a6b-8d0f-1e3a5c7b9d42",
    status: "READY",
    region: "🇩🇪 Frankfurt",
    endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  },
  {
    name: "bold-amber-otter",
    id: "096f5b0f-29f7-46b5-914e-7b442c80ad1c",
    status: "READY",
    region: "🇩🇪 Frankfurt",
    endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  },
  {
    name: "calm-indigo-finch",
    id: "44117c30-fc4e-4509-960b-f3e2016b400f",
    status: "READY",
    region: "🇩🇪 Frankfurt",
    endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  },
  {
    name: "swift-copper-lynx",
    id: "fa764740-01b1-48b3-88cd-c7e0a47b63ad",
    status: "READY",
    region: "🇩🇪 Frankfurt",
    endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  },
  {
    name: "gentle-jade-crane",
    id: "fd706a53-c555-47ca-814b-142ab0036696",
    status: "READY",
    region: "🇩🇪 Frankfurt",
    endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  },
]
export const spaceByName = (name: string) =>
  spaces.find((s) => s.name === name) ?? spaces[0]!

// The list's filters (the live Console: search by name, Labels and Status).
export const spaceFilters = ["Labels", "Status"] as const

// A space's tabs. Rebuilt: Overview.
export const spaceTabs = [
  { value: "overview", label: "Overview" },
  { value: "collections", label: "Collections" },
  { value: "datasets", label: "Datasets" },
  { value: "console", label: "Console" },
  { value: "api-keys", label: "API Keys" },
  { value: "metrics", label: "Metrics" },
  { value: "backups", label: "Backups" },
  { value: "alerts", label: "Alerts" },
  { value: "configuration", label: "Configuration" },
] as const

export const spaceStats: {
  label: string
  value: string
  average?: string
  color: string
  curve: "monotone" | "linear"
  points: number[]
}[] = [
  {
    label: "Collections",
    value: "3",
    color: "var(--chart-5)",
    curve: "linear",
    points: [2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3],
  },
  {
    label: "Points",
    value: "4.2M",
    color: "var(--chart-3)",
    curve: "monotone",
    points: [8, 10, 18, 20, 21, 21, 22, 24, 23, 22, 21, 22, 23, 24, 26, 30],
  },
  {
    label: "Storage Used",
    value: "8.4 GiB",
    color: "var(--chart-1)",
    curve: "monotone",
    points: [
      10, 11, 12, 13, 14, 14, 14, 14, 14, 15, 17, 19, 20, 20, 21, 21, 22,
    ],
  },
  {
    label: "Indexed Storage",
    value: "6.1 GiB",
    color: "var(--chart-1)",
    curve: "monotone",
    points: [8, 9, 10, 10, 11, 11, 11, 12, 12, 13, 14, 15, 16, 16, 17, 17],
  },
  {
    label: "Search Requests",
    value: "14 req/s",
    average: "24h avg: 11 req/s",
    color: "var(--chart-2)",
    curve: "linear",
    points: [
      20, 14, 22, 12, 24, 18, 10, 26, 16, 24, 12, 22, 10, 16, 20, 14, 14, 20,
      26, 14,
    ],
  },
  {
    label: "Write Requests",
    value: "3 req/s",
    average: "24h avg: 4 req/s",
    color: "var(--chart-4)",
    curve: "linear",
    points: [30, 30, 24, 20, 20, 20, 20, 20, 20, 20, 19, 18, 17, 16, 14],
  },
]

export type Tone = "success" | "warning" | "neutral"

// Top Collections. The live Console shows none for an empty space; the columns are the Cluster UI's collection list.
export const spaceCollections: {
  name: string
  status: string
  tone: Tone
  points: string
}[] = [
  {
    name: "midjourney_images",
    status: "Green",
    tone: "success",
    points: "5417",
  },
  { name: "star_charts", status: "Yellow", tone: "warning", points: "9999999" },
  {
    name: "ecommerce_products",
    status: "Gray",
    tone: "neutral",
    points: "143456452",
  },
]

export const useTheApi =
  "Use the Qdrant API to add, query, and manage vector data effortlessly."

export const spaceGettingStarted = [
  {
    title: "View Quickstart Guide",
    description: "Start working with your data.",
    icon: "book-marked",
    // Access Cluster's color, the row with the same line in a cluster's overview.
    tone: "blue",
  },
  {
    title: "Explore Tutorials",
    description: "Learn Qdrant with interactive examples.",
    icon: "book-text",
    tone: "orange",
  },
] as const
