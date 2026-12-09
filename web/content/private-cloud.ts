// The Qdrant Private Cloud page of qdrant.tech (/private-cloud/, read 2026-11-26 from the site's source), word for
// word, for web/pages/private-cloud.tsx. The page is short: a hero, one statement beside an image, the customer
// logos and a line to contact the team.

import type { Link } from "./site"
import type { Feature } from "./sections"

export const privateHero = {
  title: "Qdrant Private Cloud. Run Qdrant On-Premise.",
  description:
    "Effortlessly deploy and manage your enterprise-ready vector search fully on-premise, enhancing security for AI-driven applications.",
  primary: { label: "Contact us", href: "/contact-us/" } as Link,
}

export const privateAbout: Feature = {
  title:
    "Qdrant Private Cloud offers a dedicated, on-premise solution that guarantees supreme data privacy and sovereignty.",
  text: "Designed for enterprise-grade demands, it provides a seamless management experience for your vector workloads, ensuring optimal performance and security for vector search and AI applications.",
}

// The shared customer list (headless/customer-list), in the site's order.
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
  { name: "HRS Group", logo: "hrs-group" },
  { name: "Kaufland", logo: "kaufland" },
  { name: "Deloitte", logo: "deloitte" },
  { name: "Hewlett Packard Enterprise", logo: "hewlett-packard-enterprise" },
]

export const privateContact = {
  title: "To learn more about Qdrant Private Cloud, please contact our team.",
  primary: { label: "Contact us", href: "/contact-us/" } as Link,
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
  title: "Run Qdrant Entirely on Your Own Infrastructure",
  description: "Private Cloud adds the Qdrant Operator and Qdrant Enterprise Support Services to the open source engine, in any Kubernetes cluster.",
  action: { label: "Read the Private Cloud Docs", href: "/documentation/private-cloud/" } as Link,
  cards: [
    { icon: "Lock", title: "Keep Every Connection Inside Your Network", text: "Mirror the images and Helm charts into your own registry, and the cluster runs with no outbound connection to Qdrant. Your databases, data, API keys, backups, and logs stay with you.", link: { label: "Read the Setup Docs", href: "/documentation/private-cloud/private-cloud-setup/" } },
    { icon: "Boxes", title: "Manage Clusters With the Kubernetes API", text: "Create and change clusters as `QdrantCluster` resources. The same Qdrant Operator that powers Managed Cloud and Hybrid Cloud carries out the changes.", link: { label: "Read About Managing a Cluster", href: "/documentation/private-cloud/qdrant-cluster-management/" } },
    { icon: "CircleArrowUp", title: "Upgrade With Zero Downtime and Scale as You Grow", text: "Upgrade Qdrant with zero downtime on replicated clusters, and scale up, down, or out with automatic shard rebalancing." },
    { icon: "DatabaseBackup", title: "Back Up and Restore in Your Own Account", text: "Create snapshots, schedules, and restores as Kubernetes resources. Each backup is a volume snapshot in your own Kubernetes cluster and cloud account.", link: { label: "Read the Backup Docs", href: "/documentation/private-cloud/backups/" } },
    { icon: "Activity", title: "Monitor With the Tools You Already Run", text: "The cluster exporter exposes metrics in Prometheus format, and logs go to kubectl or your own log tooling.", link: { label: "Read the Monitoring Docs", href: "/documentation/private-cloud/logging-monitoring/" } },
    { icon: "KeyRound", title: "Set Authentication, TLS, and Audit Logging per Cluster", text: "Configure authentication, TLS, and audit logging on each `QdrantCluster` resource." },
  ] as Feature[],
}
