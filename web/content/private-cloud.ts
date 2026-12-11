// The Qdrant Private Cloud page. v3 (PMM, 2026-12-09) is hand-built: the hero, the statement and the contact line are
// rewritten from the Private Cloud docs, replacing the live site's copy (read 2026-11-26). The FPO engine's page
// replaces this one when its run is clean.

import type { Link } from "./site"
import type { Feature } from "./sections"

export const privateHero = {
  title: "Run Qdrant Private Cloud in Your Own Kubernetes Cluster",
  description:
    "Deploy and manage Qdrant clusters on premises or in your own cloud account through the Kubernetes API, air-gapped inside your network.",
  primary: { label: "Talk to Us", href: "/contact-us/" } as Link,
}

export const privateAbout: Feature = {
  title: "Bring Vector Search to Data That Stays On-Premises",
  text: "Private Cloud fits when policy keeps your data on premises or in an isolated account and a platform team runs Kubernetes. Your team operates the clusters, and Qdrant Enterprise Support Services are included.",
}

// Proposal (PMM, 2026-12-09): what the team takes on, from the Private Cloud docs (read 2026-12-09) and the limits
// the FPO engine bound on run 3. Each line states what this deployment includes; the Console, CLI, and API belong to
// the managed deployments, which the chooser below this section lists.
export const privateFit: Feature = {
  tag: "What You Operate",
  title: "Private Cloud Puts Every Operation in Your Team's Hands",
  text: "Your team runs every operation as a Kubernetes resource. The Qdrant Cloud Console, CLI, and API come with Managed Cloud and Hybrid Cloud.",
  points: [
    { text: "Plan capacity for the cluster exporter, which ships in the Private Cloud Helm chart and runs with every installation." },
    { text: "Scale volumes vertically when your CSI driver and StorageClass allow volume expansion." },
    { text: "Set replication and availability-zone spreading separately, since each has its own configuration." },
    { text: "Start the Operator on its default scope, the least permissions it needs in your Kubernetes cluster." },
  ],
}

// The shared customer list (headless/customer-list), in the site's order. Sixteen of the site's seventeen, so the grid
// fills two rows of eight: HRS Group, with no case study, is left out (design lead, 2026-12-09).
export const privateCustomers = [
  { name: "AlphaSense", logo: "alphasense" },
  { name: "Deutsche Telekom", logo: "telekom" },
  { name: "HubSpot", logo: "hubspot" },
  { name: "Disney", logo: "disney" },
  { name: "BCG X", logo: "bcg-x" },
  { name: "CB Insights", logo: "cb-insights" },
  { name: "Vivendi", logo: "vivendi" },
  { name: "GitBook", logo: "gitbook" },
  { name: "Microsoft", logo: "microsoft" },
  { name: "Dust", logo: "dust" },
  { name: "GLG", logo: "glg" },
  { name: "Mozilla", logo: "mozilla" },
  { name: "Johnson & Johnson", logo: "johnson-and-johnson" },
  { name: "Kaufland", logo: "kaufland" },
  { name: "Deloitte", logo: "deloitte" },
  { name: "Hewlett Packard Enterprise", logo: "hewlett-packard-enterprise" },
]

export const privateContact = {
  title: "Plan Your Private Cloud Deployment With Qdrant's Team",
  primary: { label: "Talk to Us", href: "/contact-us/" } as Link,
}

// Proposal (PMM, 2026-12-09, from the 1:1 with Daniel): Private Cloud customers as result cards, anonymized, since
// none has a published case study. Each card is one won Private Cloud deal in Salesforce (Deployment Type), named by
// vertical only. Private Cloud sends Qdrant no usage data, so "biggest usage" can't be measured: the order follows
// contract value where Salesforce has one. The lines come from deal notes, which a rep wrote: TO CHECK with each
// account's AE before this ships (that the customer accepts the anonymized line, and that it's still true). Figures
// held back until then: the workflow automation company's vector count (a 2024 forecast).
export const privateUseCases = {
  title: "See What Teams Run on Qdrant Private Cloud",
  cards: [
    { company: "Global pharmaceutical company", value: "A self-service RAG platform", text: "Employees upload documents and query them, on infrastructure the company runs." },
    { company: "Workflow automation software company", value: "A customer-facing knowledge base", text: "The team self-hosts on AWS to meet its customer contracts, with replicas across availability zones." },
    { company: "Defense and aerospace manufacturer", value: "Search over engineering documentation", text: "Engineers use advanced search and RAG to speed up new builds." },
    { company: "Public sector organization", value: "Call center answers from internal documents", text: "The platform runs on premises with a disaster recovery site." },
    { company: "Global education company", value: "Identity checks at test centers", text: "The system matches images on infrastructure the company controls." },
  ],
}

// Proposal (PMM, 2026-12-09): a bento of what Private Cloud includes, since the live page says little. The six cards
// follow what buyers ask about on calls (the FPO engine run of 2026-12-09: operator and deployment, management,
// support, data residency), and every fact is from the Private Cloud docs (overview, setup, backups, logging and
// monitoring, managing a cluster), read 2026-12-09. Left out, with no docs fact to rest on: licensing and pricing,
// and migration. UNREVIEWED.
export const privateIncluded = {
  title: "Operate Qdrant With the Tools Your Platform Team Already Uses",
  description: "Private Cloud adds the Qdrant Operator and Qdrant Enterprise Support Services to the open source engine, in any Kubernetes cluster.",
  action: { label: "Read the Private Cloud Docs", href: "/documentation/private-cloud/" } as Link,
  cards: [
    { icon: "Lock", title: "Keep Every Connection Inside Your Network", text: "Mirror the images and Helm charts into your own registry. Your databases, data, API keys, backups, and logs stay with you.", link: { label: "Read the Setup Docs", href: "/documentation/private-cloud/private-cloud-setup/" } },
    { icon: "Boxes", title: "Manage Clusters With the Kubernetes API", text: "Create and change clusters as `QdrantCluster` resources. The same Qdrant Operator that powers Managed Cloud and Hybrid Cloud carries out the changes.", link: { label: "Read About Managing a Cluster", href: "/documentation/private-cloud/qdrant-cluster-management/" } },
    { icon: "CircleArrowUp", title: "Upgrade With Zero Downtime and Scale as You Grow", text: "Upgrade Qdrant with zero downtime on replicated clusters, and scale up, down, or out with automatic shard rebalancing." },
    { icon: "DatabaseBackup", title: "Back Up and Restore in Your Own Account", text: "Create snapshots, schedules, and restores as Kubernetes resources. Each backup is a volume snapshot in your own Kubernetes cluster and cloud account.", link: { label: "Read the Backup Docs", href: "/documentation/private-cloud/backups/" } },
    { icon: "Activity", title: "Monitor With Prometheus and Your Own Log Tooling", text: "Scrape metrics in Prometheus format from the cluster exporter, and read logs with kubectl or your own log tooling.", link: { label: "Read the Monitoring Docs", href: "/documentation/private-cloud/logging-monitoring/" } },
    { icon: "KeyRound", title: "Set Authentication, TLS, and Audit Logging per Cluster", text: "Configure authentication, TLS, and audit logging on each `QdrantCluster` resource." },
  ] as Feature[],
}
