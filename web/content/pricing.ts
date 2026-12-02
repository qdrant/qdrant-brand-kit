// qdrant.tech's /pricing/ (read 2026-12-02), word for word. The hero, the tiers, Support & Reliability and the FAQs
// are the library's (content/site.ts pricingHero, content/conversion.ts pricingTiers, supportPlans and pricingFaq,
// checked against the page). This file adds "Features by Tier", its buttons and the closing call to action, whose
// button differs from the home page's.

import type { TableColumn, TableGroup } from "./conversion"
import type { Link } from "./site"

export const featuresByTier = {
  title: "Features by Tier",
  action: {
    label: "Compare All Features",
    href: "/pricing/comparison/",
  } as Link,
  columns: [
    {
      label: "OSS",
    },
    {
      label: "Free Tier",
    },
    {
      label: "Standard Tier",
      highlight: true,
    },
    {
      label: "Premium Tier",
    },
  ] as TableColumn[],
  groups: [
    {
      rows: [
        {
          label: "Cloud Inference",
          values: [false, "Only free and external models", true, true],
        },
        {
          label: "Cloud Providers",
          values: [
            "Depends on chosen infrastructure",
            "AWS, Azure, GCP",
            "AWS, Azure, GCP",
            "AWS, Azure, GCP",
          ],
        },
        {
          label: "Uptime SLA",
          values: [false, false, "99.5", "Single AZ: 99.9, Multi AZ: 99.95"],
        },
        {
          label: "Automation",
          values: [
            false,
            "API, Terraform, Pulumi, CLI",
            "API, Terraform, Pulumi, CLI",
            "API, Terraform, Pulumi, CLI",
          ],
        },
        {
          label: "Vertical Up & Downscaling",
          values: ["No resource usage safe guards", false, true, true],
        },
        {
          label: "Horizontal Up & Downscaling",
          values: ["No automated shard rebalancing", false, true, true],
        },
        {
          label: "Topology Aware Multi AZ Setup",
          values: [false, false, false, true],
        },
        {
          label: "Backup & Disaster Recovery",
          values: ["Custom automation", false, true, true],
        },
        {
          label: "Shard Splitting",
          values: [false, false, true, true],
        },
        {
          label: "GPU Indexing",
          values: [true, false, true, true],
        },
        {
          label: "Support Level",
          values: ["Community", "Community", "Standard", "Premium"],
        },
        {
          label: "Support Response Times",
          values: [false, "Best effort", "10x5", "24x7"],
        },
        {
          label: "Encryption at Rest and in Transit",
          values: ["Depends on chosen infrastructure", true, true, true],
        },
        {
          label: "Disk Encryption with Custom Key",
          values: ["Depends on chosen infrastructure", false, false, true],
        },
        {
          label: "Private VPC Links",
          values: ["N/A", false, false, true],
        },
        {
          label: "Enterprise SSO Authentication",
          values: [
            false,
            false,
            false,
            true,
            null,
            "Start Free",
            "Start Free",
            "Deploy on Cloud",
            "Deploy on Cloud",
          ],
        },
      ],
    },
  ] as TableGroup[],
  actions: [
    {
      label: "Start Free",
      href: "https://cloud.qdrant.io",
    },
    {
      label: "Start Free",
      href: "https://cloud.qdrant.io",
    },
    {
      label: "Deploy on Cloud",
      href: "https://cloud.qdrant.io",
    },
    {
      label: "Deploy on Cloud",
      href: "/contact-us/",
    },
  ] as Link[],
}

export const pricingCta = {
  title: "Engines Ready. Awaiting Your Command.",
  description: "Cloud Quickstart - spin up a cluster in seconds.",
  primary: {
    label: "Start Building for Free",
    href: "https://cloud.qdrant.io",
  } as Link,
}
