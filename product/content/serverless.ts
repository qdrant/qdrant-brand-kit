// A serverless space's example content, from the product's Figma (juan-serverless-2, "Space-Details-B", node
// 18501:11790): its copy word for word. Serverless is coming soon on qdrant.tech, so this screen previews the
// product's design; the chart lines follow the shapes drawn in the Figma: they're placeholders, not data.

export const serverlessTabs = [
  "Overview",
  "API Keys",
  "Console",
  "Collections",
  "Datasets",
  "Metrics",
  "Logs",
  "Backups",
  "Inference",
  "Configuration",
]

export const serverlessLabels = [
  "cost_allocation: search",
  "env: staging",
  "cost_center: search",
]

export const serverlessStats: {
  label: string
  value: string
  color: string
  curve: "monotone" | "linear"
  points: number[]
}[] = [
  {
    label: "Vectors",
    value: "4.2M",
    color: "var(--chart-3)",
    curve: "monotone",
    points: [8, 10, 18, 20, 21, 21, 22, 24, 23, 22, 21, 22, 23, 24, 26, 30],
  },
  {
    label: "Storage used",
    value: "8.4 GiB",
    color: "var(--chart-1)",
    curve: "monotone",
    points: [
      10, 11, 12, 13, 14, 14, 14, 14, 14, 15, 17, 19, 20, 20, 21, 21, 22,
    ],
  },
  {
    label: "Search Requests · 30d",
    value: "1.2M",
    color: "var(--chart-2)",
    curve: "linear",
    points: [
      20, 14, 22, 12, 24, 18, 10, 26, 16, 24, 12, 22, 10, 16, 20, 14, 14, 20,
      26, 14,
    ],
  },
  {
    label: "Write Requests · 30d",
    value: "340K",
    color: "var(--chart-4)",
    curve: "linear",
    points: [30, 30, 24, 20, 20, 20, 20, 20, 20, 20, 19, 18, 17, 16, 14],
  },
]

export type Tone = "success" | "warning" | "neutral"

export const serverlessCollections: {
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

export const serverlessGettingStarted = [
  {
    title: "Open the Console",
    description: "Run requests directly.",
    icon: "code-xml",
  },
  {
    title: "View Quickstart Guide",
    description: "Start working with your data.",
    icon: "book-marked",
  },
  {
    title: "Explore Tutorials",
    description: "Learn Qdrant with interactive examples.",
    icon: "book-text",
  },
] as const

export const serverlessSpace = {
  name: "extra-brown-leech",
  endpoint: "https://serverless.eu-central.cloud.qdrant.io",
  connectEndpoint: "https://417e7581-4aad-4627-8bf5-66c4fda3b364.eu-...",
  region: "🇩🇪 Frankfurt",
}
