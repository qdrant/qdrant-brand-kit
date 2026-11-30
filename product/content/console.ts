// The Qdrant Cloud Console's example content. Labels are the Console's own, as qdrant.tech's screenshots, the
// Resilience page's Figma and the docs' Console screenshots (/documentation/cloud/) show them; the values (names,
// IDs, sizes, dates, curves) are illustrative, one consistent set so every screen tells the same story. Never add a
// menu item, tab, field or feature the Console doesn't have.

export type Provider = "aws" | "google-cloud" | "azure" | "hybrid"
export type Status = "Healthy" | "Unknown"

export const account = {
  name: "John Doe’s Account",
  user: "John Doe",
  initials: "JD",
}

// The side menu, as the site's screenshots show it. `screen` is set where a screen is rebuilt; the other items are
// there, as in the Console, and don't respond.
export const consoleNav = [
  { label: "Get Started", icon: "rocket" },
  { label: "Clusters", icon: "server", screen: "clusters" },
  { label: "Hybrid Cloud", icon: "cloud-sync", screen: "hybrid" },
  { label: "Backups", icon: "database-backup" },
  { label: "API Keys", icon: "key-round" },
] as const

// Serverless Spaces is in the product's Figma (juan-serverless-2), not in the Console yet (qdrant.tech/serverless:
// "Coming Soon"). It shows only in the serverless preview of the Console.
export const serverlessNavItem = {
  label: "Serverless Spaces",
  icon: "database-zap",
  screen: "serverless-space",
} as const

export const accountNav = [
  { label: "Access Management", icon: "users" },
  { label: "Billing", icon: "credit-card" },
  { label: "Settings", icon: "settings" },
] as const

// A cluster's tabs (the docs' cluster-detail.png and the site's metrics.png). Rebuilt: Overview, API Keys, Metrics.
export const clusterTabs = [
  { value: "overview", label: "Overview" },
  { value: "api-keys", label: "API Keys" },
  { value: "metrics", label: "Metrics" },
  { value: "logs", label: "Logs" },
  { value: "backups", label: "Backups" },
  { value: "configuration", label: "Configuration" },
  { value: "inference", label: "Inference" },
] as const
export type ClusterTab = "overview" | "api-keys" | "metrics"

export type Cluster = {
  name: string
  id: string
  version: string
  status: Status
  provider: Provider
  // The cloud provider's region, or the Hybrid Cloud environment.
  region: string
  // The label the cluster list shows beside the provider (the site's screenshots: production, testing).
  env: string
  plan: "Premium" | "Free"
  tag: string
  nodes: number
  // Per node.
  disk: number
  ram: number
  vcpu: number
  gpu: number
}

export const clusters: Cluster[] = [
  {
    name: "ultimate-cluster-name",
    id: "417e7581-4aad-4627-8bf5-66c4fda3b364",
    version: "v1.19.2",
    status: "Healthy",
    provider: "aws",
    region: "us-east-1",
    env: "production",
    plan: "Premium",
    tag: "Premium",
    nodes: 1,
    disk: 8,
    ram: 2,
    vcpu: 0.5,
    gpu: 0,
  },
  {
    name: "specific-gecko-rose",
    id: "c36da2c8-4304-4c3f-b8c3-c8024ad4cbaf",
    version: "v1.20.0",
    status: "Healthy",
    provider: "aws",
    region: "eu-central-1",
    env: "production",
    plan: "Premium",
    tag: "Premium Multi AZ",
    nodes: 3,
    disk: 16,
    ram: 2,
    vcpu: 0.5,
    gpu: 0,
  },
  {
    name: "complex-cluster",
    id: "8d0b6c1e-2f4a-4b7e-9c55-0e3f1a7b2d90",
    version: "v1.20.0",
    status: "Unknown",
    provider: "hybrid",
    region: "hc-environment",
    env: "production",
    plan: "Premium",
    tag: "Hybrid",
    nodes: 2,
    disk: 16,
    ram: 4,
    vcpu: 0.5,
    gpu: 1,
  },
  {
    name: "test-cluster",
    id: "5a7e3f20-91c4-4d8b-a6f2-3b9e0c4d7f15",
    version: "v1.20.0",
    status: "Healthy",
    provider: "google-cloud",
    region: "europe-west3",
    env: "testing",
    plan: "Premium",
    tag: "Premium Multi AZ",
    nodes: 3,
    disk: 16,
    ram: 4,
    vcpu: 0.5,
    gpu: 1,
  },
  {
    name: "hc-testing",
    id: "b2f4c6d8-0a1e-4c3b-8d5f-7e9a1b3c5d70",
    version: "v1.20.0",
    status: "Healthy",
    provider: "hybrid",
    region: "hc-environment",
    env: "testing",
    plan: "Premium",
    tag: "Hybrid",
    nodes: 1,
    disk: 16,
    ram: 4,
    vcpu: 1,
    gpu: 0,
  },
  {
    name: "my-cluster",
    id: "e1d3c5b7-9f2a-4e6c-b8d0-2a4c6e8f0b13",
    version: "v1.19.2",
    status: "Unknown",
    provider: "azure",
    region: "eastus",
    env: "production",
    plan: "Premium",
    tag: "Premium",
    nodes: 3,
    disk: 32,
    ram: 8,
    vcpu: 2,
    gpu: 0,
  },
  {
    name: "environment-wt",
    id: "f0e2d4c6-b8a1-4c3e-9f5d-1b3d5f7a9c24",
    version: "v1.20.0",
    status: "Healthy",
    provider: "hybrid",
    region: "hc-environment",
    env: "testing",
    plan: "Premium",
    tag: "Hybrid",
    nodes: 1,
    disk: 16,
    ram: 2,
    vcpu: 0.5,
    gpu: 0,
  },
  {
    name: "hybrid-cloud",
    id: "a9c7e5d3-1b2f-4a8e-b6d4-c2e0f8a6b435",
    version: "v1.19.2",
    status: "Unknown",
    provider: "azure",
    region: "germanywestcentral",
    env: "production",
    plan: "Premium",
    tag: "Premium",
    nodes: 2,
    disk: 16,
    ram: 4,
    vcpu: 1,
    gpu: 0,
  },
]

export const clusterById = (name: string) =>
  clusters.find((c) => c.name === name) ?? clusters[0]!

// The cluster list's filters (the site's hybrid-cloud-hero.png).
export const clusterFilters = ["Labels", "Provider", "Status"] as const
export const providerNames: Record<Provider, string> = {
  aws: "AWS",
  "google-cloud": "Google Cloud",
  azure: "Azure",
  hybrid: "Hybrid Cloud",
}

// A cluster's overview (the Resilience Figma and the docs' cluster-detail.png).
export const latestVersion = "v1.20.0"
export const migrationSources = [
  "Other Qdrant instances",
  "Pinecone",
  "Elastic",
  "MongoDB",
  "And more",
]
export const accessTheCluster = [
  {
    title: "Access Cluster",
    description: "Use your API key to start working with your data.",
    icon: "lock-open",
  },
  {
    title: "Try Sample Datasets",
    description: "Explore ready-made datasets in the Cluster UI.",
    icon: "file-text",
  },
  {
    title: "Explore Tutorials",
    description: "Learn the Qdrant API with interactive examples.",
    icon: "notebook-text",
  },
] as const

// A cluster's Metrics tab (the site's metrics.png): a week of RAM and CPU. The curves are the screenshot's, as
// fractions of the week (x) and in the axis' unit (y).
export const metricsDays = [
  "3 Jul 26 10:47 AM",
  "4 Jul 26 10:44 AM",
  "5 Jul 26 10:40 AM",
  "6 Jul 26 10:37 AM",
  "7 Jul 26 10:33 AM",
  "8 Jul 26 10:30 AM",
  "9 Jul 26 10:26 AM",
]
export const metricsRange = "03 Jul 2026, 10:43:33 - 10 Jul 2026, 10:43:33"

export type SeriesTone = "orange" | "red" | "blue"
export type Series = {
  name: string
  tone: SeriesTone
  points: [number, number][]
}

export const ramSeries: Series[] = [
  {
    name: "Data",
    tone: "blue",
    points: [
      [0, 1.7],
      [0.22, 1.7],
      [0.225, 1.65],
      [0.265, 1.65],
      [0.27, 1.69],
      [0.276, 1.66],
      [0.282, 0.3],
      [0.29, 0.28],
      [0.3, 0.35],
      [0.33, 0.45],
      [0.36, 0.55],
      [0.37, 0.5],
      [0.4, 0.65],
      [0.42, 0.68],
      [0.45, 0.8],
      [0.48, 0.85],
      [0.5, 0.92],
      [0.52, 1.05],
      [0.55, 1.1],
      [0.58, 1.2],
      [0.6, 1.25],
      [0.625, 1.5],
      [1, 1.5],
    ],
  },
  {
    name: "Cache",
    tone: "red",
    points: [
      [0, 0.62],
      [0.22, 0.62],
      [0.226, 0.85],
      [0.27, 0.85],
      [0.278, 0.27],
      [0.286, 0.25],
      [0.32, 0.35],
      [0.35, 0.45],
      [0.37, 0.4],
      [0.4, 0.48],
      [0.43, 0.46],
      [0.45, 0.52],
      [0.48, 0.58],
      [0.5, 0.52],
      [0.53, 0.58],
      [0.55, 0.55],
      [0.6, 0.62],
      [1, 0.62],
    ],
  },
  {
    name: "System",
    tone: "orange",
    points: [
      [0, 0.15],
      [1, 0.15],
    ],
  },
]

export const cpuSeries: Series[] = [
  {
    name: "Data",
    tone: "blue",
    points: [
      [0, 0],
      [0.255, 0],
      [0.27, 0.42],
      [0.28, 0.46],
      [0.3, 0.45],
      [0.31, 0.47],
      [0.33, 0.46],
      [0.36, 0.46],
      [0.38, 0.45],
      [0.4, 0.47],
      [0.43, 0.45],
      [0.45, 0.46],
      [0.47, 0.44],
      [0.49, 0.46],
      [0.508, 0.45],
      [0.515, 0],
      [1, 0],
    ],
  },
  {
    name: "System",
    tone: "orange",
    points: [
      [0, 0.04],
      [1, 0.04],
    ],
  },
]

// "Create a Cluster" (the site's qdrant-cloud.png, the Resilience Figma and the docs' create-cluster.png). Regions
// are each provider's, with the region code the summary shows.
export const clusterVersions = [
  { value: "v1.20.0", label: "v1.20.0 (default)" },
  { value: "v1.19.2", label: "v1.19.2" },
]
export const dedicatedFeatures = [
  "High Availability with Unlimited Lifetime",
  "Standard Support & 99.5% Uptime SLA",
  "Horizontal & Vertical Scaling",
  "Backup and Disaster Recovery",
  "Inference in Cloud",
]

export type Region = { label: string; code: string }
export const regions: Record<
  Exclude<Provider, "hybrid">,
  { name: string; options: Region[] }[]
> = {
  aws: [
    {
      name: "North America",
      options: [
        { label: "🇺🇸 N. Virginia", code: "us-east-1" },
        { label: "🇺🇸 N. California", code: "us-west-1" },
        { label: "🇺🇸 Oregon", code: "us-west-2" },
      ],
    },
    {
      name: "Europe",
      options: [
        { label: "🇩🇪 Frankfurt", code: "eu-central-1" },
        { label: "🇮🇪 Ireland", code: "eu-west-1" },
        { label: "🇬🇧 London", code: "eu-west-2" },
      ],
    },
    {
      name: "Asia",
      options: [
        { label: "🇯🇵 Tokyo", code: "ap-northeast-1" },
        { label: "🇸🇬 Singapore", code: "ap-southeast-1" },
        { label: "🇮🇳 Mumbai", code: "ap-south-1" },
      ],
    },
    {
      name: "Australia",
      options: [{ label: "🇦🇺 Sydney", code: "ap-southeast-2" }],
    },
  ],
  "google-cloud": [
    {
      name: "North America",
      options: [{ label: "🇺🇸 N. Virginia", code: "us-east4" }],
    },
    {
      name: "Europe",
      options: [
        { label: "🇩🇪 Frankfurt", code: "europe-west3" },
        { label: "🇨🇭 Zurich", code: "europe-west6" },
      ],
    },
    {
      name: "Asia Pacific",
      options: [{ label: "🇦🇺 Sydney", code: "australia-southeast1" }],
    },
  ],
  azure: [
    {
      name: "North America",
      options: [{ label: "🇺🇸 Virginia", code: "eastus" }],
    },
    {
      name: "Europe",
      options: [{ label: "🇩🇪 Frankfurt", code: "germanywestcentral" }],
    },
  ],
}

// Cluster Settings: RAM per node in GiB, vCPUs per node, and the disk tiers of
// /documentation/cloud/create-cluster/ (Cost-Optimized is the default).
export const nodeCounts = ["1", "2", "3", "4", "5", "6"]
export const ramSteps = [2, 4, 8, 16, 32, 64, 128]
export const vcpuOptions = [2, 4]
export const diskTiers = ["Cost-Optimized", "Balanced", "Performance"] as const
export const diskMax = 16 // TB, the slider's end, as in the screenshot

// A Hybrid Cloud environment (the site's hybrid-cloud-hero.png).
export const hybridEnvironment = {
  name: "hc-environment",
  status: "READY",
  id: "29ac2f78-54a2-4f14-80da-de4bacaf9971",
  createdBy: "testing@mail.com",
  updated: "3 hours ago",
  states: [
    "Operator State",
    "Agent State",
    "Cluster Manager State",
    "Prometheus State",
  ],
  kubernetesVersion: "v1.30.6+k3s1",
  availableNodes: 4,
  capabilities: ["Volume Snapshot", "Volume Expansion"],
}
export const hybridTabs = [
  { value: "overview", label: "Overview" },
  { value: "configuration", label: "Configuration" },
  { value: "metrics", label: "Metrics" },
] as const

// Database API keys (/documentation/cloud/authentication/, its create-api-key.png and api-key.png).
export const apiKeyCollections = ["target_collection", "star_charts"]
export const apiKeyDefaultExpiration = "90"

// "Set up Backup Schedule" (the Resilience Figma).
export const backupFrequencies = [{ value: "daily", label: "Daily" }]
export const backupStartTime = "1:00 AM (UTC+05:21)"
export const backupRetention = "30"
