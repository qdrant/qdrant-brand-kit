// The Qdrant Cloud Console's example content. Labels are the Console's own, read in the live app (cloud.qdrant.io,
// 2026-11-30) where it shows them, else as qdrant.tech's screenshots, the Resilience page's Figma and the docs'
// Console screenshots (/documentation/cloud/) show them; the values (names, IDs, sizes, dates, curves) are
// illustrative, one consistent set so every screen tells the same story. Never add a menu item, tab, field or feature
// the Console doesn't have.

export type Provider = "aws" | "google-cloud" | "azure" | "hybrid"
export type Status = "HEALTHY" | "UNKNOWN"

export const account = {
  name: "John Doe’s Account",
  user: "John Doe",
  email: "john.doe@example.com",
  initials: "JD",
}

// The side menu, as the live Console shows it (2026-11-30): one list under the account switcher, the user and Get
// Support at the bottom. `screen` is set where a screen is rebuilt; the other items are there, as in the Console,
// and don't respond.
export const consoleNav = [
  { label: "Get Started", icon: "rocket" },
  { label: "Clusters", icon: "server", screen: "clusters" },
  {
    label: "Serverless Spaces",
    icon: "database-zap",
    screen: "serverless-spaces",
  },
  { label: "Hybrid Cloud", icon: "cloud-sync", screen: "hybrid" },
  { label: "Backups", icon: "database-backup" },
  { label: "Access Management", icon: "users" },
  { label: "Billing", icon: "credit-card" },
  { label: "Settings", icon: "settings" },
] as const

// A cluster's tabs, as the live Console shows them (2026-11-30). Rebuilt: Overview, API Keys, Metrics, Backups,
// Configuration.
export const clusterTabs = [
  { value: "overview", label: "Overview" },
  { value: "api-keys", label: "API Keys" },
  { value: "metrics", label: "Metrics" },
  { value: "logs", label: "Logs" },
  { value: "backups", label: "Backups" },
  { value: "configuration", label: "Configuration" },
  { value: "inference", label: "Inference" },
  { value: "alerts", label: "Alerts" },
] as const
export type ClusterTab =
  "overview" | "api-keys" | "metrics" | "backups" | "configuration"

export type Cluster = {
  name: string
  id: string
  version: string
  status: Status
  provider: Provider
  // The cloud provider's region, or the Hybrid Cloud environment.
  region: string
  // The cluster's labels, key:value, shown under its name (the live Console: cost_center:search, env:staging).
  labels: string[]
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
    status: "HEALTHY",
    provider: "aws",
    region: "us-east-1",
    labels: ["cost_center:search", "env:production"],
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
    status: "HEALTHY",
    provider: "aws",
    region: "eu-central-1",
    labels: ["cost_center:search", "env:production"],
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
    status: "UNKNOWN",
    provider: "hybrid",
    region: "hc-environment",
    labels: ["cost_center:platform", "env:production"],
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
    status: "HEALTHY",
    provider: "google-cloud",
    region: "europe-west3",
    labels: ["cost_center:search", "env:testing"],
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
    status: "HEALTHY",
    provider: "hybrid",
    region: "hc-environment",
    labels: ["cost_center:platform", "env:testing"],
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
    status: "UNKNOWN",
    provider: "azure",
    region: "eastus",
    labels: ["cost_center:recommendations", "env:production"],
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
    status: "HEALTHY",
    provider: "hybrid",
    region: "hc-environment",
    labels: ["cost_center:platform", "env:testing"],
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
    status: "UNKNOWN",
    provider: "azure",
    region: "germanywestcentral",
    labels: ["cost_center:search", "env:production"],
    nodes: 2,
    disk: 16,
    ram: 4,
    vcpu: 1,
    gpu: 0,
  },
]

export const clusterById = (name: string) =>
  clusters.find((c) => c.name === name) ?? clusters[0]!

// The deployment type the list shows under a cluster's name: Dedicated (the live Console) or Hybrid (the create
// flow's Hybrid Cluster).
export const clusterType = (c: Cluster) =>
  c.provider === "hybrid" ? "Hybrid" : "Dedicated"

// A cluster's endpoint, in the live Console's form: its ID, region and provider's domain.
const domains: Record<Provider, string> = {
  aws: "aws",
  "google-cloud": "gcp",
  azure: "azure",
  hybrid: "hybrid",
}
export const endpointOf = (c: Cluster) =>
  `https://${c.id}.${c.region}-0.${domains[c.provider]}.cloud.qdrant.io`

// The cluster list's filters (the site's hybrid-cloud-hero.png).
export const clusterFilters = ["Labels", "Provider", "Status"] as const
export const providerNames: Record<Provider, string> = {
  aws: "AWS",
  "google-cloud": "Google Cloud",
  azure: "Azure",
  hybrid: "Hybrid Cloud",
}

// A cluster's overview (the live Console, 2026-11-30; Update Cluster from the Resilience Figma and the docs'
// cluster-detail.png).
export const latestVersion = "v1.20.2"
// Each row's icon and color as the Console shows them (design lead, 2026-12-03).
export const accessTheCluster = [
  {
    title: "Manage Collections",
    description: "Create and view collections.",
    icon: "rectangle-ellipsis",
    tone: "teal",
  },
  {
    title: "Access Cluster",
    description: "Start working with your data.",
    icon: "lock-keyhole-open",
    tone: "blue",
  },
  {
    title: "Try Sample Datasets",
    description: "Explore ready-made datasets.",
    icon: "file-spreadsheet",
    tone: "indigo",
  },
  {
    title: "Explore Tutorials",
    description: "Learn Qdrant with interactive examples.",
    icon: "book-text",
    tone: "orange",
  },
] as const
export const useTheApi =
  "Use the Qdrant API to add, query, and manage vector data effortlessly."

// A cluster's Metrics tab (the live Console, 2026-11-30; the curves from the site's metrics.png): the observability
// banner, then Resources for one node over a week, RAM (System, Cache, Data) and CPU (System, Usage). The curves
// are fractions of the week (x) in the axis' unit (y).
export const metricsBanner = {
  title: "Integrate Qdrant cluster metrics into your observability stack.",
  text: "Qdrant Cloud exposes cluster metrics in OpenTelemetry format, making it easy to integrate with your existing Prometheus, Grafana, Datadog, or other monitoring setup.",
}
export const metricsDays = [
  "23 Nov 26 5:56 PM",
  "24 Nov 26 12:33 PM",
  "25 Nov 26 7:11 AM",
  "26 Nov 26 1:48 AM",
  "26 Nov 26 8:25 PM",
  "27 Nov 26 3:02 PM",
  "28 Nov 26 9:40 AM",
  "29 Nov 26 4:17 AM",
  "29 Nov 26 10:54 PM",
]
export const metricsRange = "23 Nov 2026, 17:58:58 – 30 Nov 2026, 17:58:58"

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
    name: "Usage",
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

// Creating a cluster or a space, as the live Console shows it (cloud.qdrant.io, 2026-11-30): the three deployment
// types, each provider's regions (with the region code the summary shows), and Cluster Settings. RAM, disk and the
// vCPU options follow the live form's steps; prices are left out, as the site names none.
export type Plan = "free" | "dedicated" | "serverless"
export const plans: {
  value: Plan
  title: string
  description: string
  icon: string
}[] = [
  {
    value: "free",
    title: "Free Cluster",
    description: "Best for learning, prototyping, and small projects.",
    icon: "box",
  },
  {
    value: "dedicated",
    title: "Dedicated Cluster",
    description:
      "For production workloads with predictable capacity with low latency and high search or write throughput.",
    icon: "rocket",
  },
  {
    value: "serverless",
    title: "Serverless Space",
    description:
      "For production workloads with variable or bursty traffic, and for multi-tenant applications.",
    icon: "database-zap",
  },
]
export const createTitles: Record<Plan, string> = {
  free: "Create Free Cluster",
  dedicated: "Create Dedicated Cluster",
  serverless: "Create Serverless Space",
}

export const clusterVersions = [
  { value: "v1.20.2", label: "v1.20.2 (default)" },
  { value: "v1.20.0", label: "v1.20.0" },
  { value: "v1.19.2", label: "v1.19.2" },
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
        { label: "🇺🇸 Ohio", code: "us-east-2" },
        { label: "🇨🇦 Canada", code: "ca-central-1" },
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
      name: "Asia Pacific",
      options: [
        { label: "🇯🇵 Tokyo", code: "ap-northeast-1" },
        { label: "🇸🇬 Singapore", code: "ap-southeast-1" },
        { label: "🇦🇺 Sydney", code: "ap-southeast-2" },
        { label: "🇮🇳 Mumbai", code: "ap-south-1" },
        { label: "🇰🇷 Seoul", code: "ap-northeast-2" },
      ],
    },
    {
      name: "South America",
      options: [{ label: "🇧🇷 São Paulo", code: "sa-east-1" }],
    },
  ],
  "google-cloud": [
    {
      name: "Europe",
      options: [
        { label: "🇩🇪 Frankfurt", code: "europe-west3" },
        { label: "🇨🇭 Zurich", code: "europe-west6" },
      ],
    },
    {
      name: "North America",
      options: [
        { label: "🇺🇸 N. Virginia", code: "us-east4" },
        { label: "🇺🇸 Iowa", code: "us-central1" },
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
      options: [
        { label: "🇺🇸 Virginia", code: "eastus" },
        { label: "🇺🇸 Washington", code: "westus2" },
      ],
    },
    {
      name: "Europe",
      options: [
        { label: "🇩🇪 Frankfurt", code: "germanywestcentral" },
        { label: "🇬🇧 London", code: "uksouth" },
      ],
    },
    {
      name: "Asia Pacific",
      options: [
        { label: "🇸🇬 Singapore", code: "southeastasia" },
        { label: "🇯🇵 Tokyo", code: "japaneast" },
      ],
    },
  ],
}

// A Free Cluster's fixed size, as its summary shows it.
export const freeCluster = { ram: 1, vcpu: 0.5, disk: 4 }

// Cluster Settings. RAM per node in GiB, by provider; the base vCPU for each RAM step (the live form: 0.5 vCPU at
// 2 GiB, 1 at 4 and 8, 2 at 16), and "More vCPU" doubles it from 4 GiB; the GPU option (NVIDIA T4) only on AWS, from 16
// GiB. Disk per node starts at four times the RAM and ends at 64 TiB. Disk Speed only on AWS.
export const nodeCounts = ["1", "2", "3", "4", "5", "6"]
export const ramSteps: Record<Provider, number[]> = {
  aws: [2, 4, 8, 16, 32, 64, 128, 256],
  "google-cloud": [2, 4, 8, 16, 32, 64, 128],
  azure: [4, 8, 16, 32, 64, 128],
  hybrid: [2, 8, 32, 128, 256, 974, 3891],
}
export const baseVcpu = (ram: number) => (ram <= 2 ? 0.5 : Math.max(1, ram / 8))
export const vcpuOptions = {
  base: "Base write performance",
  more: "Improved write performance",
  gpu: "GPU-accelerated indexing with NVIDIA T4",
  moreFrom: 4,
  gpuFrom: 16,
}
export const diskMaxGib = 64 * 1024
export const diskTiers = [
  {
    value: "Cost-Optimized",
    description: "For test and small production clusters",
    speed: "3.000 IOPS, 125 MiB/s",
  },
  {
    value: "Balanced",
    description: "For medium sized clusters",
    speed: "10.000 IOPS, 600 MiB/s",
  },
  {
    value: "Performance",
    description: "For large clusters with a high write load",
    speed: "16.000 IOPS, 1.000 MiB/s",
  },
] as const
export type DiskTier = (typeof diskTiers)[number]["value"]

// A Serverless Space's regions (the live form lists Frankfurt).
export const serverlessRegions: Region[] = [
  { label: "🇩🇪 Frankfurt", code: "eu-central" },
]
export const serverlessNote =
  "Creating a Serverless Space is free. You will be charged per usage once you create collections."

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

// Database API keys: the collections Collection Access can pick (illustrative, the Web UI's collections).
export const apiKeyCollections = [
  "midjourney_images",
  "star_charts",
  "ecommerce_products",
]

// "Set up Backup Schedule" and a cluster's Backups tab (the live Console, 2026-11-30).
export const backupFrequencies = [
  { value: "30m", label: "Every 30 minutes" },
  { value: "hourly", label: "Hourly" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
]
export const backupName = "daily-backup"
export const backupNameHelp =
  "Use 4 to 72 letters, digits, hyphens or underscores. Every backup this schedule creates is named after it."
export const backupStartTime = "1:00 AM (UTC)"
export const backupRetention = "30"
export const backupSchedule = {
  schedule: "Daily · At 12:00 AM (UTC)",
  retention: "30 Days",
  status: "Active",
  last: "Nov 30, 2026, 12:00 AM (UTC)",
  next: "1 hour",
}
// Available Backups: one a day, the newest first (sizes illustrative).
export const availableBackups = [
  { date: "Nov 30, 2026", size: "403.4 KiB" },
  { date: "Nov 29, 2026", size: "404.9 KiB" },
  { date: "Nov 28, 2026", size: "405.6 KiB" },
  { date: "Nov 27, 2026", size: "408.1 KiB" },
  { date: "Nov 26, 2026", size: "410.6 KiB" },
]

// A cluster's Configuration tab (the live Console, 2026-11-30): its fields' help, word for word, and the selects'
// options.
export const configurationHelp = {
  collectionDefaults:
    "If set, these values will be applied to all newly created collections by default. Existing collections will not be affected. You can change these values on a per-collection basis when creating a collection or updating its configuration.",
  advanced:
    "These advanced settings will have an impact on performance and reliability. We recommend using the default values unless you are confident they are required for your use case.",
  auditLogging:
    "When enabled, all interactions with the cluster are recorded for security and compliance purposes. File logs are rotated automatically based on the configured schedule and retention policy.",
  restart:
    "Database configuration changes will result in a rolling restart of your cluster.",
  ipRestrictions:
    "If configured, only requests from the specified CIDRs will be able to access the cluster.",
  restartMode:
    "Configure how nodes in the cluster should be restarted during a manual restart or a version upgrade. For more information see the documentation.",
  rebalance:
    "Configure the rebalancing strategy ensuring shards are evenly distributed across nodes. For more information see the documentation.",
}
export const restartModes = ["Rolling", "Parallel", "Automatic"]
export const rebalanceStrategies = [
  "By Count",
  "By Size",
  "By Count and Size",
  "Disabled",
]
export const auditRotations = ["Daily"]
export const configurationDefaults = {
  replicationFactor: "2",
  maxLogFiles: "7",
  cidrs: [] as string[],
}
