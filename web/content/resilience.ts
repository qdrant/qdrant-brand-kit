// qdrant.tech's /resilience/ (read 2026-12-10), word for word, for the page built from the library
// (pages/resilience.tsx); first built from its Figma (Qdrant Web Design, "Resilience-Subpage", node 19452:25124), whose
// cluster diagrams' data stays here. Visuals (the Console screens and cluster diagrams) are added by the page, from
// web/visuals. Left out: the Capabilities section's Start Free and Talk to the Team buttons (a section header holds one
// action, its docs link, and the closing call to action has the same two). The table's "RAutomatic Failover" and
// "Multi-A-Z" are the site's typos, written here as Automatic Failover and Multi-AZ.

import type { ClusterDiagramData } from "../visuals/cluster-diagram"
import type { Cell, TableColumn, TableGroup } from "./conversion"
import type { Feature } from "./sections"
import type { Link } from "./site"

export const resilienceHero = {
  kicker: "Qdrant Cloud",
  title: "Production-Ready Resilience, Managed on Qdrant Cloud",
  description:
    "Go from single-node to fully replicated high availability in the Console. Add Multi-AZ on the Premium tier for zone-level resilience and an uptime SLA of up to 99.95%, and the cluster stays available through a full availability-zone outage.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Read the Docs", href: "https://qdrant.tech/documentation/" },
  note: {
    text: "Need four or five nines with contractual guarantees?",
    link: { label: "Talk to our team", href: "https://qdrant.tech/contact-us/" },
    after: "about Enterprise and Private Cloud.",
  },
}

export const resilienceHowItWorks = {
  header: {
    title: "How Resilience Works on Qdrant Cloud",
    description: "Run at least 3 nodes with replication factor 2 or higher and the capabilities below apply to your cluster.",
    action: { label: "Configure a Replicated Cluster (Docs)", href: "https://qdrant.tech/documentation/cloud/configure-cluster/" },
  },
  items: [
    { icon: "Copy", title: "Replication", text: "Equal copies of every shard, kept across your nodes." },
    // Failover takes Route, as Automatic Failover does under Capabilities (design lead, 2026-12-10; FileX until then).
    { icon: "Route", title: "Failover", text: "Searches and writes continue when a node goes down." },
    { icon: "RefreshCw", title: "Rolling Upgrades", text: "Updates move through one node at a time while the rest serve traffic." },
    // The line under the three, as a wide cell closing the row.
    { title: "You set it, Qdrant runs it.", text: "You choose the replication factor, the platform maintains the replicas.", wide: true },
  ] as Feature[],
}

// The three properties, each with its diagram's data; the page draws the diagrams.
export const resilienceConfiguration = {
  header: {
    kicker: "Cluster Configuration",
    title: "Configure the Right Resilience for Your Workload",
    description:
      "Replication and node count give you high availability. Multi-AZ is the zone-resilience upgrade on top, for teams that need to survive a full availability-zone outage. These three properties define your cluster's resilience on Qdrant Cloud:",
  },
  items: [
    {
      title: "Replication Factor",
      points: [
        { label: "What Qdrant Cloud Does", text: "Keeps equal copies of every shard across your nodes" },
        { label: "What it Means", text: "Searches and writes continue when a node goes down." },
      ],
      diagram: {
        kind: "replicas",
        nodes: [
          { label: "N1", shards: ["SHARD A", "SHARD B"] },
          { label: "N2", shards: ["SHARD B", "SHARD C"] },
          { label: "N3", shards: ["SHARD C", "SHARD A"] },
        ],
      },
    },
    {
      title: "Node Count",
      points: [
        { label: "What Qdrant Cloud Does", text: "Distributes shard replicas across more nodes." },
        { label: "What it Means", text: "More headroom for your cluster to stay healthy." },
      ],
      diagram: {
        kind: "request",
        request: "CLIENT REQUEST",
        nodes: [
          { label: "N1", shards: ["SHARD A", "SHARD B"] },
          { label: "N2", shards: ["SHARD B", "SHARD C"], down: true },
          { label: "N3", shards: ["SHARD C", "SHARD A"] },
        ],
      },
    },
    {
      title: "Multi-AZ",
      points: [
        { label: "What Qdrant Cloud Does", text: "Spreads those nodes across three availability zones." },
        { label: "What it Means", text: "Your cluster stays up across a full zone outage." },
      ],
      diagram: {
        kind: "request",
        request: "CLIENT REQUEST",
        nodes: [
          { label: "AZ-A", shards: ["SHARD A", "SHARD B"] },
          { label: "AZ-B", shards: ["SHARD B", "SHARD C"], down: true },
          { label: "AZ-C", shards: ["SHARD C", "SHARD A"] },
        ],
      },
    },
  ] as (Feature & { diagram: ClusterDiagramData })[],
  // The Multi-AZ banner under the three properties: a wide card closing the grid.
  multiAz: {
    title: "Multi-AZ",
    icon: "Boxes",
    wide: true,
    visualPlacement: "center",
    // The icons are the library's choice; the Figma has none on these points.
    points: [
      { icon: "CirclePlus", text: "Enabled at cluster creation" },
      { icon: "Gem", text: "Available on the Premium tier" },
      { icon: "MapPin", text: "Changes where your replicas are placed, not how many" },
      { icon: "Box", text: "Without it, a multi-node cluster keeps all replicas in one zone" },
    ],
    link: { label: "Read Documentation", href: "https://qdrant.tech/documentation/scaling/distributed_deployment/" },
  } as Feature,
}

// The capabilities, as in-page anchors for the tab row, then the capabilities themselves. The first three have a
// Console screen beside them; support and Multi-AZ placement follow as two cards.
export const resilienceCapabilities = {
  header: {
    kicker: "Capabilities",
    title: "What Qdrant Cloud Manages, By Tier",
    description:
      "These capabilities apply to replicated collections. See cluster configuration above for the node count and replication factor requirements.",
    action: { label: "Configure a Cluster (Docs)", href: "https://qdrant.tech/documentation/cloud/configure-cluster/" },
  },
  tabs: [
    { label: "Automatic Failover", href: "#automatic-failover" },
    { label: "Zero-Downtime Upgrades", href: "#zero-downtime-upgrades" },
    { label: "Backup & Recovery", href: "#backup-recovery" },
    { label: "Support", href: "#support" },
    { label: "Multi-AZ Placement", href: "#multi-az-placement" },
  ] as Link[],
  // Each capability's icon says what it does, from its copy (design lead, 2026-12-10; the Figma's repeated Copy and
  // the tier icons, DollarSign, Phone and Trophy, until then): Route for traffic routed around unhealthy nodes,
  // RefreshCw for rolling upgrades (as in How Resilience Works), DatabaseBackup, LifeBuoy for support, Globe for
  // replicas placed across zones.
  rows: [
    {
      id: "automatic-failover",
      tag: "All replicated clusters",
      icon: "Route",
      tone: "indigo",
      title: "Automatic Failover",
      points: [
        {
          label: "Mechanics",
          text: "Qdrant Cloud runs health checks across nodes and routes around unhealthy nodes, so queries continue from healthy nodes. Every replica is equal, so there is no primary to promote.",
        },
        {
          label: "Guarantees",
          text: "Qdrant Cloud detects failures and keeps serving traffic from healthy nodes. No client-side changes required.",
        },
      ],
      link: { label: "Set Up a Replicated Cluster (Docs)", href: "https://qdrant.tech/documentation/cloud/create-cluster/" },
    },
    {
      id: "zero-downtime-upgrades",
      tag: "All replicated clusters",
      icon: "RefreshCw",
      tone: "blue",
      title: "Zero-Downtime Upgrades",
      points: [
        {
          label: "Mechanics",
          text: "When a new version is available, you choose when to upgrade. Qdrant Cloud upgrades in a rolling fashion. If you are several versions behind, the required intermediate updates run automatically.",
        },
        {
          label: "Guarantees",
          text: "Multi-node clusters where all collections have replication factor 2 or higher stay fully available throughout the upgrade.",
        },
      ],
      link: { label: "Update Your Cluster (Docs)", href: "https://qdrant.tech/documentation/cloud/cluster-upgrades/" },
    },
    {
      id: "backup-recovery",
      tag: "All paid clusters",
      icon: "DatabaseBackup",
      tone: "teal",
      title: "Backups and Disaster Recovery",
      points: [
        {
          label: "Mechanics",
          text: "Schedule backups, set days of retention, or take an on-demand backup any time. Backups restore into the same cluster or a new one.",
        },
        {
          label: "Guarantees",
          text: "Restore your cluster to the exact state of any backup within your retention window, including its configuration. No recovery scripts needed, so your team can focus on getting back online.",
        },
      ],
      link: { label: "Back Up Your Cluster (Docs)", href: "https://qdrant.tech/documentation/cloud/backups/" },
    },
  ] as Feature[],
  cards: [
    {
      id: "support",
      tag: "Tier-dependent",
      icon: "LifeBuoy",
      tone: "blue",
      title: "Engineering Support",
      points: [
        {
          label: "Mechanics",
          text: "Premium support covers production incidents 24/7, with severity-based response-time SLAs. Standard covers business hours.",
        },
        {
          label: "Guarantees",
          text: "Faster response times and around-the-clock coverage on Premium, with SLAs defined per severity level in the Qdrant Cloud SLA.",
        },
      ],
      link: { label: "See Support SLAs", href: "https://cloud.qdrant.io/sla" },
    },
    {
      id: "multi-az-placement",
      tag: "Premium-tier",
      icon: "Globe",
      tone: "orange",
      title: "Multi-AZ Placement",
      points: [
        {
          label: "Mechanics",
          text: "Qdrant Cloud places your shard replicas across three availability zones, so each shard has a replica in a different zone. Traffic is routed between zones automatically, so the cluster stays available if one zone goes down. Enable Multi-AZ Deployment when you create the cluster.",
        },
        {
          label: "Guarantees",
          text: "An uptime SLA of up to 99.95% on the Premium tier with Multi-AZ enabled. Traffic reroutes across zones automatically, with no client-side changes.",
        },
      ],
      link: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
      button: true,
    },
  ] as Feature[],
}

export const resilienceDeployment = {
  header: {
    kicker: "Deployment Models",
    title: "What Resilience You Get on Each Deployment Model",
    description:
      "The capabilities above apply to Qdrant Cloud. The same resilience primitives run across every deployment model.",
    action: { label: "Compare Deployment Models (Docs)", href: "https://qdrant.tech/documentation/cloud/" },
  },
  // The Figma has no icons on the models; these are the library matrix's, as on the Security page.
  columns: [
    { label: "Managed Cloud", icon: "Cloud" },
    { label: "Hybrid Private", icon: "Layers" },
    { label: "Self-Hosted OSS", icon: "Server" },
  ] as TableColumn[],
  groups: [
    {
      rows: [
        { label: "Replication Factor (Set in Console)", values: [true, true, true] as Cell[] },
        { label: "Automatic Failover (with RF 2+)", values: [true, true, true] as Cell[] },
        {
          label: "Multi-AZ",
          values: [
            "Premium, Enabled at creation",
            "Your Kubernetes placement",
            "Customer operated, no topology aware shard distribution",
          ] as Cell[],
        },
        { label: "Zero-downtime Upgrades", values: ["Replicated", "Replicated", "Manual"] as Cell[] },
        { label: "Auto Rebalance", values: [true, true, false] as Cell[] },
        {
          label: "Backups",
          values: ["Scheduled + on-demand (all paid)", "Scheduled + on-demand (all paid)", "Snapshot API"] as Cell[],
        },
        {
          label: "Uptime SLA",
          values: ["99.5% / 99.9% Premium / 99.95% Premium + Multi-AZ", "Your Infrastructure", false] as Cell[],
        },
      ],
    },
  ] as TableGroup[],
}

export const resilienceCaseStudy = {
  header: { kicker: "Resilience in Production", title: "How Teams Maintain Uptime at Scale" },
  story: {
    company: "Sapu Bioscience",
    logo: "sapu",
    summary: "Sapu migrated from self-hosted to Qdrant Cloud Premium, indexing 28 million PubMed abstracts in a single collection.",
    link: { label: "Read the Case Study", href: "https://qdrant.tech/blog/case-study-sapu/" },
  },
}

export const resilienceFaq = {
  header: { title: "FAQs" },
  items: [
    {
      question: "What's the uptime SLA?",
      answer: "Up to 99.95% uptime on the Premium tier with Multi-AZ enabled. Full SLA terms are in the Qdrant Cloud SLA.",
    },
    {
      question: "What's the difference between Standard, Premium, and Premium Multi-AZ SLAs?",
      answer: "Standard offers a 99.5% uptime SLA. Premium raises it to 99.9%. Premium with Multi-AZ enabled reaches 99.95%. Each tier also differs on support coverage and response times.",
    },
    {
      question: "How is uptime measured?",
      answer: "Please refer to our Qdrant Cloud SLA.",
    },
    {
      question: "What if I need a higher SLA than 99.95%?",
      answer: "Talk to us. We arrange bespoke SLAs for specific deployments.",
    },
    {
      question: "What happens during a zone failure?",
      answer: "On Multi-AZ clusters, reads and writes continue from the surviving zones automatically, and you do not need to take any action.",
    },
    {
      question: "Do I need to change my client code for failover?",
      answer: "Failover happens server-side, so all clients behave the same way. For transient errors during a failover, retry with backoff, the standard production pattern.",
    },
    {
      question: "Is Multi-AZ the same as failover?",
      answer: "No. Multi-AZ is continuous cross-zone replication that keeps the cluster available across availability zones. Node-level failover, where unhealthy nodes drop from rotation, is a separate mechanism.",
    },
    {
      question: "Does a multi-node cluster spread across availability zones automatically?",
      answer: "No. A multi-node cluster gives you replication across nodes, but those nodes can sit in the same availability zone. Zone distribution only happens when you enable Multi-AZ at cluster creation. Replication factor and zone placement are two independent properties.",
    },
    {
      question: "What do I need to get these resilience capabilities?",
      answer: "Run replicated collections. Your cluster should have at least 3 nodes, and each collection should have a replication factor of at least 2 (3 recommended for Multi-AZ). On Qdrant Cloud, Qdrant adds or drops shard replicas automatically to match the replication factor you set.",
    },
    {
      question: "How do I enable Multi-AZ?",
      answer: "Check the Multi-AZ Deployment checkbox when you create the cluster. Multi-AZ clusters need a minimum of 3 nodes and scale in multiples of 3. Multi-AZ is available on the Premium tier.",
    },
    {
      question: "Can I add Multi-AZ to an existing cluster?",
      answer: "No. Multi-AZ can't be added to an existing cluster. To move an existing workload onto Multi-AZ, create a new Multi-AZ cluster and migrate your data. Talk to the team if you need help.",
    },
    {
      question: "Is Qdrant replication primary/secondary?",
      answer: "There is no primary, no leader, and no write hot spot. Every replica is equal and any node accepts reads and writes. You set a replication factor and Qdrant keeps that many copies of each shard across your nodes. Write consistency is governed by the consistency factor you configure.",
    },
    {
      question: "Are backups automatic?",
      answer: "Backups are under your control. Choose a schedule in the Console Backups tab and set how long to keep each one with days of retention, or take an on-demand backup any time. You only pay for the backups you configure.",
    },
    {
      question: "Can I restore a backup to a different cluster?",
      answer: "Yes. Restore a backup into the same cluster to revert it, or restore into a new cluster.",
    },
    {
      question: "What does a restore actually recover to?",
      answer: "A restore returns your cluster to the exact state captured in the backup, including its CPU, memory, node count, and Qdrant version at that time. Any changes made after the backup date are lost. The cluster is unavailable while the restore is in progress, and restore time depends on the size of your data. For recovery-time guidance on your workload, talk to the team.",
    },
    {
      question: "Are upgrades really zero downtime?",
      answer: "For collections with a replication factor of at least 2, yes. Qdrant Cloud uses a rolling restart, updating nodes one at a time while peers serve traffic. If all collections have replication factor of 1, it uses a parallel restart, which causes a short downtime.",
    },
    {
      question: "Do I control when upgrades happen?",
      answer: "Yes. When a new version is available, Qdrant Cloud shows an update notification on the Cluster Details page. Choose the version and click Update. You can update at any time, and if you are several versions behind, Qdrant Cloud performs the required intermediate updates for you.",
    },
    {
      question: "Does my cluster get all of these capabilities, or just some?",
      answer: "Run replicated collections (3 or more nodes, replication factor 2 or more) to get automatic failover, scheduled backups, and zero-downtime upgrades. Multi-AZ replication across three availability zones, and the 99.95% uptime SLA, are on the Premium tier.",
    },
    {
      question: "How do you handle data residency?",
      answer: "Choose your data-center region when you create the cluster, across AWS, Azure, and Google Cloud. For physical isolation, see Private and Hybrid Cloud.",
    },
  ],
}

export const resilienceCta = {
  title: "Build on Qdrant Cloud",
  description: "Replication, failover, and scheduled backups on every replicated cluster.",
  primary: { label: "Start Free", href: "https://cloud.qdrant.io/signup" },
  secondary: { label: "Talk to the Team", href: "https://qdrant.tech/contact-us/" },
}
