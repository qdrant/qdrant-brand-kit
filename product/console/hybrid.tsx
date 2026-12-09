"use client"

import type * as React from "react"
import { ChevronDown, Copy, Plus } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  clusters,
  hybridEnvironment as env,
  hybridTabs,
} from "../content/console"
import { K3sLogo } from "../lib/cloud-logo"
import { ProductTabs, StatusBadge, Tag } from "../lib/parts"
import { useProduct } from "../lib/route"
import { ClusterBrowser } from "./clusters"

// A Hybrid Cloud environment (the site's hybrid-cloud-hero.png): its details and its Kubernetes cluster's status,
// then the clusters running in it, with the cluster list's search, filters and views. A row opens its cluster;
// Create opens "Create a Cluster" (Hybrid Cloud is one of its providers).

function Detail({
  label,
  small,
  children,
}: {
  label: string
  small?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt
        className={cn(
          "text-muted-foreground",
          small ? "text-xs whitespace-nowrap" : "text-sm"
        )}
      >
        {label}
      </dt>
      <dd className="flex items-center gap-2 text-sm">{children}</dd>
    </div>
  )
}

export function EnvironmentDetails() {
  return (
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-5 @max-[48rem]:grid-cols-1">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Environment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-4 gap-x-4 gap-y-5 @max-[36rem]:grid-cols-2">
            <div className="col-span-4 @max-[36rem]:col-span-2">
              <Detail label="Name ID">
                <span className="truncate">{env.id}</span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Copy ID"
                  onClick={() => void navigator.clipboard?.writeText(env.id)}
                >
                  <Copy className="text-muted-foreground" />
                </Button>
              </Detail>
            </div>
            <div className="col-span-2">
              <Detail label="Created by">{env.createdBy}</Detail>
            </div>
            <div className="col-span-2">
              <Detail label="Last Updated at:">{env.updated}</Detail>
            </div>
            {env.states.map((state) => (
              <Detail key={state} label={state} small>
                <StatusBadge>HEALTHY</StatusBadge>
              </Detail>
            ))}
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kubernetes Cluster Status</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
            <div className="col-span-2">
              <Detail label="Cluster Type">
                <K3sLogo />
                <Tag tone="indigo" dot>
                  HYBRID
                </Tag>
              </Detail>
            </div>
            <Detail label="Kubernetes Version">{env.kubernetesVersion}</Detail>
            <Detail label="Available Nodes">{env.availableNodes}</Detail>
            <div className="col-span-2 flex flex-col gap-1.5">
              <dt className="text-sm text-muted-foreground">Capabilities</dt>
              <dd className="grid grid-cols-2 gap-4 text-sm">
                {env.capabilities.map((c) => (
                  <span key={c}>
                    {c}{" "}
                    <span className="text-(--qd-color-red-400) light:text-(--qd-color-red-700)">
                      No
                    </span>
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}

export function HybridEnvironmentScreen() {
  const { go } = useProduct()
  return (
    <div className="flex flex-col gap-6 px-12 pt-8 pb-10 @max-[48rem]:px-6 @max-[36rem]:px-4">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-semibold">{env.name}</h1>
        <StatusBadge>{env.status}</StatusBadge>
        <Button size="sm" className="ml-auto">
          Actions
          <ChevronDown aria-hidden />
        </Button>
      </div>
      <ProductTabs
        tabs={hybridTabs}
        value="overview"
        enabled={["overview"]}
        className="-mt-2"
      />
      <EnvironmentDetails />
      <div className="flex items-center justify-between pt-2">
        <p className="text-xl font-semibold">Settings</p>
        <Button
          size="sm"
          onClick={() =>
            go({
              screen: "create-cluster",
              focus: "provider",
              provider: "hybrid",
            })
          }
        >
          Create
          <Plus aria-hidden />
        </Button>
      </div>
      <ClusterBrowser
        clusters={clusters.filter((c) => c.region === env.name)}
      />
    </div>
  )
}
