"use client"

import * as React from "react"
import {
  Box,
  CircuitBoard,
  Cpu,
  ExternalLink,
  HardDrive,
  LayoutGrid,
  List,
  MemoryStick,
  Plus,
  Search,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Card, CardContent } from "@qdrant/design-system/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@qdrant/design-system/components/ui/input-group"
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@qdrant/design-system/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@qdrant/design-system/components/ui/table"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@qdrant/design-system/components/ui/toggle-group"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  type Cluster,
  type Provider,
  clusters as allClusters,
  clusterType,
  providerNames,
} from "../content/console"
import { CloudLogo } from "../lib/cloud-logo"
import { indigoText, K8sMark, Stat, StatusBadge, statIcon } from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"

// The Console's clusters, as the live Console lists them (2026-11-30): search, filters and the grid or list switch
// over the clusters, each with its type, status, provider and region, and resources. A row opens its cluster. The
// GPU column shows only when a listed cluster has GPUs (the site's hybrid-cloud-hero.png has it).

export function ProviderMark({
  provider,
  className,
}: {
  provider: Provider
  className?: string
}) {
  return provider === "hybrid" ? (
    <K8sMark className={className} />
  ) : (
    <CloudLogo provider={provider} alt="" className={cn("size-5", className)} />
  )
}

const amount = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

function Resource({
  icon: Icon,
  total,
  perNode,
}: {
  icon: LucideIcon
  total: string
  perNode: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <Icon aria-hidden className={statIcon} />
        {total}
      </span>
      <span className="pl-5.5 text-xs whitespace-nowrap text-muted-foreground">
        {perNode} / node
      </span>
    </div>
  )
}

const resources = (c: Cluster, gpu: boolean) => [
  {
    key: "Disk",
    icon: HardDrive,
    total: `${c.disk * c.nodes} GiB`,
    perNode: amount(c.disk),
  },
  {
    key: "RAM",
    icon: MemoryStick,
    total: `${c.ram * c.nodes} GiB`,
    perNode: amount(c.ram),
  },
  {
    key: "CPU",
    icon: Cpu,
    total: `${amount(c.vcpu * c.nodes)} vCPU`,
    perNode: amount(c.vcpu),
  },
  ...(gpu
    ? [
        {
          key: "GPU",
          icon: CircuitBoard,
          total: `${c.gpu * c.nodes} GPU`,
          perNode: amount(c.gpu),
        },
      ]
    : []),
]
const hasGpu = (clusters: Cluster[]) => clusters.some((c) => c.gpu > 0)

function ClusterName({
  cluster,
  onOpenUi,
}: {
  cluster: Cluster
  onOpenUi: () => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-base">{cluster.name}</span>
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        {clusterType(cluster)} ·
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onOpenUi()
          }}
          className={cn("flex items-center gap-1 hover:underline", indigoText)}
        >
          <ExternalLink aria-hidden className="size-3" />
          Open Cluster UI
        </button>
        · {cluster.version}
      </span>
    </div>
  )
}

function ProviderCell({ cluster }: { cluster: Cluster }) {
  return (
    <span className="flex items-center gap-2">
      <ProviderMark provider={cluster.provider} />
      {cluster.region}
    </span>
  )
}

const columns = ["Name", "Status", "Provider", "Nodes", "Disk", "RAM", "CPU"]
// On a narrow screen the list keeps its name, status and provider, so it fits without scrolling sideways.
const narrowHidden = "@max-[48rem]:hidden"

// The table of clusters, shared by the Clusters page and a Hybrid Cloud environment.
export function ClusterTable({ clusters }: { clusters: Cluster[] }) {
  const { go } = useProduct()
  const gpu = hasGpu(clusters)
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="text-xs uppercase hover:bg-transparent">
            {[...columns, ...(gpu ? ["GPU"] : [])].map((h, i) => (
              <TableHead
                key={h}
                className={cn(
                  "h-12 px-4 font-normal text-muted-foreground",
                  i > 2 && narrowHidden
                )}
              >
                {h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {clusters.map((c) => (
            <TableRow
              key={c.name}
              tabIndex={0}
              onClick={() =>
                go({ screen: "cluster", cluster: c.name, tab: "overview" })
              }
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  go({ screen: "cluster", cluster: c.name, tab: "overview" })
              }}
              className="cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none"
            >
              <TableCell className="px-4 py-4">
                <ClusterName
                  cluster={c}
                  onOpenUi={() =>
                    go({ screen: "collections", cluster: c.name })
                  }
                />
              </TableCell>
              <TableCell className="px-4">
                <StatusBadge
                  tone={c.status === "HEALTHY" ? "success" : "neutral"}
                >
                  {c.status}
                </StatusBadge>
              </TableCell>
              <TableCell className="px-4">
                <ProviderCell cluster={c} />
              </TableCell>
              <TableCell className={cn("px-4", narrowHidden)}>
                <span className="flex items-center gap-1.5">
                  <Box aria-hidden className={statIcon} />
                  {c.nodes}
                </span>
              </TableCell>
              {resources(c, gpu).map((r) => (
                <TableCell key={r.key} className={cn("px-4", narrowHidden)}>
                  <Resource icon={r.icon} total={r.total} perNode={r.perNode} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// The same clusters as cards, for the grid view.
function ClusterGrid({ clusters }: { clusters: Cluster[] }) {
  const { go } = useProduct()
  return (
    <div className="grid grid-cols-3 gap-4 @max-[48rem]:grid-cols-1">
      {clusters.map((c) => (
        <Card
          key={c.name}
          role="button"
          tabIndex={0}
          onClick={() =>
            go({ screen: "cluster", cluster: c.name, tab: "overview" })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter")
              go({ screen: "cluster", cluster: c.name, tab: "overview" })
          }}
          className="cursor-pointer gap-4 transition-colors hover:border-(--qd-color-indigo-400) light:hover:border-(--qd-color-indigo-600)"
        >
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <ClusterName
                cluster={c}
                onOpenUi={() => go({ screen: "collections", cluster: c.name })}
              />
              <StatusBadge
                tone={c.status === "HEALTHY" ? "success" : "neutral"}
              >
                {c.status}
              </StatusBadge>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-sm">
              <Stat label="Version">{c.version}</Stat>
              <Stat label="Provider">
                <ProviderCell cluster={c} />
              </Stat>
              <Stat label="Nodes">
                <Box aria-hidden className={statIcon} />
                {c.nodes}
              </Stat>
            </dl>
            <div className="grid grid-cols-3 gap-3 border-t pt-4 text-sm">
              {resources(c, false).map((r) => (
                <Resource
                  key={r.key}
                  icon={r.icon}
                  total={r.total}
                  perNode={r.perNode}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

const any = "any"

// Search, the three filters and the view switch, over a list of clusters. Provider and Status filter the list;
// Labels has none in this example.
export function ClusterBrowser({ clusters }: { clusters: Cluster[] }) {
  const [query, setQuery] = React.useState("")
  const [provider, setProvider] = React.useState<string>(any)
  const [status, setStatus] = React.useState<string>(any)
  const [view, setView] = React.useState<"grid" | "list">("list")

  const providers = [...new Set(clusters.map((c) => c.provider))]
  const shown = clusters.filter(
    (c) =>
      c.name.includes(query.trim().toLowerCase()) &&
      (provider === any || c.provider === provider) &&
      (status === any || c.status === status)
  )

  const filters = [
    {
      label: "Labels",
      value: any,
      set: () => {},
      options: [] as { value: string; label: string }[],
    },
    {
      label: "Provider",
      value: provider,
      set: setProvider,
      options: providers.map((p) => ({ value: p, label: providerNames[p] })),
    },
    {
      label: "Status",
      value: status,
      set: setStatus,
      options: ["HEALTHY", "UNKNOWN"].map((s) => ({ value: s, label: s })),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 @max-[48rem]:flex-wrap">
        <InputGroup className="min-w-48 flex-1">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search by name"
            aria-label="Search by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </InputGroup>
        {filters.map((f) => {
          const items = [{ value: any, label: f.label }, ...f.options]
          return (
            <Select
              key={f.label}
              items={items}
              value={f.value}
              onValueChange={(v) => f.set((v as string) ?? any)}
            >
              <SelectTrigger className="w-40" aria-label={f.label}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        })}
        <ToggleGroup
          variant="outline"
          value={[view]}
          onValueChange={(v) => v[0] && setView(v[0] as "grid" | "list")}
          aria-label="View"
        >
          <ToggleGroupItem
            value="grid"
            aria-label="Grid"
            className="aria-pressed:bg-(--qd-color-indigo-400)/16 aria-pressed:text-(--qd-color-indigo-400) light:aria-pressed:bg-(--qd-color-indigo-600)/10 light:aria-pressed:text-(--qd-color-indigo-600)"
          >
            <LayoutGrid />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="list"
            aria-label="List"
            className="aria-pressed:bg-(--qd-color-indigo-400)/16 aria-pressed:text-(--qd-color-indigo-400) light:aria-pressed:bg-(--qd-color-indigo-600)/10 light:aria-pressed:text-(--qd-color-indigo-600)"
          >
            <List />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {view === "list" ? (
        <ClusterTable clusters={shown} />
      ) : (
        <ClusterGrid clusters={shown} />
      )}
      {shown.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No clusters match.
        </p>
      )}
    </div>
  )
}

// The Clusters page.
export function ClustersScreen() {
  const { go } = useProduct()
  return (
    <div className="flex flex-col gap-6 px-8 pt-8 pb-10 @max-[36rem]:px-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Clusters</h1>
        <Button onClick={() => go({ screen: "create-cluster" })}>
          Create Cluster
          <Plus aria-hidden />
        </Button>
      </div>
      <ClusterBrowser clusters={allClusters} />
    </div>
  )
}

// The cluster list on a card (the Hybrid Cloud page's "Provision, scale, and monitor from one console", as the
// site's hybrid-cloud-card-visual.png shows it, with the live Console's type and region): the list floating, one row
// lifted out of it as if picked up. The row under the pointer lifts; with no pointer, my-cluster does, as on the site.
const cardRows = ["hc-testing", "my-cluster", "environment-wt", "hybrid-cloud"]
const cardColumns =
  "grid grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.15fr)] items-center gap-4"

export function ClusterPickCard({ className }: { className?: string }) {
  const [lifted, setLifted] = React.useState("my-cluster")
  const rows = cardRows.map((name) => allClusters.find((c) => c.name === name)!)
  return (
    <div
      className={cn(
        "rounded-xl border bg-card text-foreground shadow-lg",
        className
      )}
      onMouseLeave={() => setLifted("my-cluster")}
    >
      <div
        className={cn(
          cardColumns,
          "border-b px-6 py-4 text-xs tracking-wide text-muted-foreground uppercase"
        )}
      >
        <span>Name</span>
        <span>Status</span>
        <span>Provider</span>
      </div>
      {rows.map((row, i) => (
        <div
          key={row.name}
          onMouseEnter={() => setLifted(row.name)}
          className={cn(
            cardColumns,
            "px-6 py-4 transition-[margin,box-shadow,background-color] duration-200",
            i > 0 && "border-t",
            lifted === row.name &&
              "relative z-10 -mx-3 rounded-lg border bg-popover px-6 shadow-xl max-sm:-mx-1.5"
          )}
        >
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate text-base">{row.name}</span>
            <span className="text-sm text-muted-foreground">
              {clusterType(row)}
            </span>
          </div>
          <span>
            <StatusBadge
              tone={row.status === "HEALTHY" ? "success" : "neutral"}
            >
              {row.status}
            </StatusBadge>
          </span>
          <span className="flex min-w-0 items-center gap-2">
            <ProviderMark provider={row.provider} className="shrink-0" />
            <span className="truncate">{row.region}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
