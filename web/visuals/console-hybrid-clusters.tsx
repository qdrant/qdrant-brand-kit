"use client"

import { ArrowUpRight, Crown } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"

import { CloudLogo } from "../lib/cloud-logo"
import { StatusBadge } from "./console-parts"
import { K8sMark } from "./console-hybrid-environment"

// The Console's cluster list, Hybrid Cloud clusters among the others (Hybrid Cloud page, "Provision, scale, and
// monitor from one console"; design lead, 2026-11-27), rebuilt from the design system the way the site's card shows
// it (hybrid-cloud-card-visual.png): the list floating on the card, one row lifted out of it as if picked up, its
// clusters in Hybrid Cloud environments (the k3s mark) and on Azure. The names and states are the card's. One image
// for assistive tech. Product UI, so its accent is indigo.

const rows = [
  { name: "hc-testing", healthy: true, provider: "k3s", env: "testing" },
  { name: "my-cluster", healthy: false, provider: "azure", env: "production", lifted: true },
  { name: "environment-wt", healthy: true, provider: "k3s", env: "testing" },
  { name: "hybrid-cloud", healthy: false, provider: "azure", env: "production" },
] as const

const columns = "grid grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.15fr)] items-center gap-4"

export function ConsoleHybridClusters({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Qdrant Cloud Console: the cluster list, with clusters in Hybrid Cloud environments and on Azure, one picked up from the list"
      data-context="product"
      className={cn("w-[36rem] max-w-full px-6 py-10 text-foreground max-sm:px-3", className)}
    >
      <div inert className="rounded-xl border bg-card shadow-lg">
        <div className={cn(columns, "border-b px-6 py-4 text-xs tracking-wide text-muted-foreground uppercase")}>
          <span>Name</span>
          <span>Status</span>
          <span>Provider</span>
        </div>
        {rows.map((row, i) => (
          <div
            key={row.name}
            className={cn(
              columns,
              "px-6 py-4",
              i > 0 && "border-t",
              "lifted" in row &&
                "relative z-10 -mx-3 rounded-lg border bg-popover px-6 shadow-xl max-sm:-mx-1.5"
            )}
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-base">{row.name}</span>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Crown aria-hidden className="size-3.5 text-(--qd-color-orange-400) light:text-(--qd-color-orange-600)" />
                Premium
              </span>
            </div>
            <span>
              <StatusBadge tone={row.healthy ? "success" : "neutral"}>
                {row.healthy ? "Healthy" : "Unknown"}
              </StatusBadge>
            </span>
            <span className="flex min-w-0 items-center gap-2">
              {row.provider === "k3s" ? (
                <K8sMark />
              ) : (
                <CloudLogo provider="azure" alt="" className="size-5 shrink-0" />
              )}
              <span className="truncate">{row.env}</span>
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
