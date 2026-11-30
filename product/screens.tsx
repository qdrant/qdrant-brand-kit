"use client"

import type * as React from "react"

import type { ProductRoute } from "./app"
import { ApiKeyCreatedCard, CreateApiKeyCard } from "./console/api-keys"
import { BackupScheduleCard } from "./console/backups"
import { ClusterDetails } from "./console/cluster"
import { ClusterPickCard } from "./console/clusters"
import { EnvironmentDetails } from "./console/hybrid"
import { RamChart } from "./console/metrics"
import { clusterById } from "./content/console"

// Every product screen and part in the library, for the studio's App tab and for agents: what it is, where its
// labels come from, and how to start it. A screen is the whole app opened on a route; a part is one section of the
// UI on its own, for a card. Add a screen or a part here when you build one.

export type ProductName = "Qdrant Cloud Console" | "Qdrant Web UI"

export type ScreenEntry = {
  id: string
  app: ProductName
  name: string
  description: string
  source: string
  start: ProductRoute
}

export type PartEntry = {
  id: string
  app: ProductName
  name: string
  description: string
  source: string
  // Its own width, in CSS px, for a card that hugs it.
  width: number
  render: () => React.ReactNode
  start?: ProductRoute
}

export const screens: ScreenEntry[] = [
  {
    id: "clusters",
    app: "Qdrant Cloud Console",
    name: "Clusters",
    description:
      "Every cluster with its status, provider and resources; search, filters, grid or list. A row opens it.",
    source: "qdrant.tech hybrid-cloud-hero.png",
    start: { screen: "clusters" },
  },
  {
    id: "cluster-overview",
    app: "Qdrant Cloud Console",
    name: "Cluster overview",
    description:
      "A cluster's details, Update Cluster, Get Started with Your Data, its nodes and Access the Cluster.",
    source: "Resilience Figma 20251:35732, docs cluster-detail.png",
    start: {
      screen: "cluster",
      cluster: "ultimate-cluster-name",
      tab: "overview",
    },
  },
  {
    id: "cluster-metrics",
    app: "Qdrant Cloud Console",
    name: "Cluster metrics",
    description:
      "Resources: RAM and CPU over a week. Hover reads every series; the legend hides one.",
    source: "qdrant.tech metrics.png",
    start: {
      screen: "cluster",
      cluster: "specific-gecko-rose",
      tab: "metrics",
    },
  },
  {
    id: "cluster-api-keys",
    app: "Qdrant Cloud Console",
    name: "Cluster API keys",
    description:
      "The cluster's Database API keys; Create opens Create API Key, then API Key Created.",
    source:
      "docs authentication: create-api-key.png, api-key.png; the table from the live Console, 2026-11-30",
    start: {
      screen: "cluster",
      cluster: "ultimate-cluster-name",
      tab: "api-keys",
    },
  },
  {
    id: "create-cluster",
    app: "Qdrant Cloud Console",
    name: "Create a Cluster",
    description:
      "Free Cluster, Dedicated Cluster or Serverless Space; details, provider and region, cluster settings, and the summary that follows them.",
    source: "Live Console (cloud.qdrant.io), 2026-11-30",
    start: { screen: "create-cluster" },
  },
  {
    id: "hybrid-environment",
    app: "Qdrant Cloud Console",
    name: "Hybrid Cloud environment",
    description:
      "An environment's details, its Kubernetes cluster's status and the clusters in it.",
    source: "qdrant.tech hybrid-cloud-hero.png",
    start: { screen: "hybrid" },
  },
  {
    id: "serverless-spaces",
    app: "Qdrant Cloud Console",
    name: "Serverless Spaces",
    description:
      "Every space with its status and region; search, filters, grid or list. A card opens the space.",
    source: "Live Console (cloud.qdrant.io), 2026-11-30",
    start: { screen: "serverless-spaces" },
  },
  {
    id: "serverless-space",
    app: "Qdrant Cloud Console",
    name: "Serverless space overview",
    description:
      "A space's stats, Details, Top Collections, Use the API and Getting Started.",
    source:
      "Live Console (cloud.qdrant.io), 2026-11-30; sparklines from the product Figma juan-serverless-2",
    start: { screen: "serverless-space" },
  },
  {
    id: "web-ui-collections",
    app: "Qdrant Web UI",
    name: "Collections",
    description:
      "The cluster's collections with their status and size. A row opens the collection.",
    source: "Product Figma Top Collections",
    start: { screen: "collections" },
  },
  {
    id: "web-ui-point",
    app: "Qdrant Web UI",
    name: "Collection and point",
    description:
      "A collection as a graph of its points, point 225 open in the Data Panel: image, payload, vector.",
    source: "qdrant.tech web-ui.png",
    start: {
      screen: "collection",
      collection: "midjourney_images",
      point: 225,
    },
  },
]

export const parts: PartEntry[] = [
  {
    id: "backup-schedule",
    app: "Qdrant Cloud Console",
    name: "Set up Backup Schedule",
    description: "The backup schedule dialog; the retention checks its range.",
    source: "Resilience Figma 20034:36655",
    width: 512,
    render: () => <BackupScheduleCard />,
  },
  {
    id: "create-api-key",
    app: "Qdrant Cloud Console",
    name: "Create API Key",
    description:
      "Name, expiration, access control, allowed operations and the data preview.",
    source: "docs create-api-key.png",
    width: 896,
    render: () => <CreateApiKeyCard />,
  },
  {
    id: "api-key-created",
    app: "Qdrant Cloud Console",
    name: "API Key Created",
    description: "The new key and the cluster endpoint, shown once.",
    source: "docs api-key.png",
    width: 576,
    render: () => (
      <ApiKeyCreatedCard cluster={clusterById("ultimate-cluster-name")} />
    ),
  },
  {
    id: "cluster-pick",
    app: "Qdrant Cloud Console",
    name: "Cluster list, one row picked up",
    description:
      "The cluster list floating, the row under the pointer lifted out of it.",
    source: "qdrant.tech hybrid-cloud-card-visual.png",
    width: 576,
    render: () => <ClusterPickCard />,
  },
  {
    id: "cluster-details",
    app: "Qdrant Cloud Console",
    name: "Cluster details",
    description:
      "A cluster's ID, version, provider, nodes, disk, RAM and vCPU.",
    source: "docs cluster-detail.png",
    width: 640,
    render: () => (
      <ClusterDetails cluster={clusterById("ultimate-cluster-name")} />
    ),
  },
  {
    id: "ram-chart",
    app: "Qdrant Cloud Console",
    name: "RAM chart",
    description:
      "A week of RAM by Data, Cache and System, with its hover readout and legend.",
    source: "qdrant.tech metrics.png",
    width: 880,
    render: () => <RamChart />,
  },
  {
    id: "environment-details",
    app: "Qdrant Cloud Console",
    name: "Hybrid environment details",
    description:
      "Environment Details and Kubernetes Cluster Status side by side.",
    source: "qdrant.tech hybrid-cloud-hero.png",
    width: 960,
    render: () => <EnvironmentDetails />,
  },
]
