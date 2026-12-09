"use client"

import * as React from "react"
import {
  ArrowRight,
  ArrowUpDown,
  Box,
  Copy,
  Cpu,
  Ellipsis,
  HardDrive,
  MemoryStick,
  SquareCode,
  Tag,
} from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@qdrant/design-system/components/ui/item"
import { Label } from "@qdrant/design-system/components/ui/label"
import { Progress } from "@qdrant/design-system/components/ui/progress"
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
import { cn } from "@qdrant/design-system/lib/utils"

import {
  accessTheCluster,
  type Cluster,
  clusterById,
  type ClusterTab,
  clusterTabs,
  clusterVersions,
  endpointOf,
  latestVersion,
  useTheApi,
} from "../content/console"
import { CloudLogo, K3sLogo } from "../lib/cloud-logo"
import {
  icons,
  iconTones,
  indigoIcon,
  indigoText,
  ProductTabs,
  Stat,
  StatusBadge,
  statIcon,
} from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"
import { ApiKeysTab } from "./api-keys"
import { BackupsTab } from "./backups"
import { ConfigurationTab } from "./configuration"
import { MetricsTab } from "./metrics"

// A cluster's page, as the live Console shows it (2026-11-30): its name, health and labels, Scale Cluster and
// Cluster UI, then its tabs. Overview, API Keys, Metrics, Backups and Configuration are rebuilt; Scale Cluster opens
// Scale Your Cluster and Cluster UI the cluster's Web UI. Update Cluster (for an older version) comes from the Resilience Figma and the docs' cluster-detail.png.

const builtTabs: ClusterTab[] = [
  "overview",
  "api-keys",
  "metrics",
  "backups",
  "configuration",
]

export function ClusterScreen({
  cluster: name,
  tab,
}: {
  cluster: string
  tab: ClusterTab
}) {
  const { go } = useProduct()
  const cluster = clusterById(name)
  return (
    <div className="flex flex-col gap-4 px-6 pt-6 pb-10 @max-[36rem]:px-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{cluster.name}</h1>
            <StatusBadge
              tone={cluster.status === "HEALTHY" ? "success" : "neutral"}
            >
              {cluster.status}
            </StatusBadge>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag aria-hidden className="size-3.5 text-muted-foreground" />
            {cluster.labels.map((label) => (
              <Badge key={label} variant="secondary">
                {label}
              </Badge>
            ))}
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              go({ screen: "scale-cluster", cluster: cluster.name })
            }
          >
            Scale Cluster
            <ArrowUpDown aria-hidden />
          </Button>
          <Button
            size="sm"
            onClick={() => go({ screen: "collections", cluster: cluster.name })}
          >
            Cluster UI
            <SquareCode aria-hidden />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="More actions">
            <Ellipsis aria-hidden />
          </Button>
        </div>
      </div>
      <ProductTabs
        tabs={clusterTabs}
        value={tab}
        enabled={builtTabs}
        onValueChange={(t) =>
          go({ screen: "cluster", cluster: cluster.name, tab: t })
        }
      />
      {tab === "overview" && <OverviewTab cluster={cluster} />}
      {tab === "metrics" && <MetricsTab nodes={cluster.nodes} />}
      {tab === "api-keys" && <ApiKeysTab cluster={cluster} />}
      {tab === "backups" && <BackupsTab cluster={cluster} />}
      {tab === "configuration" && <ConfigurationTab />}
    </div>
  )
}

function Region({ cluster }: { cluster: Cluster }) {
  return (
    <>
      {cluster.provider === "hybrid" ? (
        <K3sLogo className="size-4" />
      ) : (
        <CloudLogo provider={cluster.provider} className="size-4" />
      )}
      {cluster.region}
    </>
  )
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={copied ? "Copied" : label}
      onClick={() => {
        void navigator.clipboard?.writeText(value)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1500)
      }}
    >
      <Copy className={copied ? indigoIcon : "text-muted-foreground"} />
    </Button>
  )
}

// Illustrative usage per node, as fractions of the node's disk, RAM and vCPUs.
const usage: [number, number, number][] = [
  [0.021, 0.198, 0.09],
  [0.022, 0.146, 0.1],
  [0.015, 0.144, 0.09],
]

// A size in GiB as the live table shows it: MiB under 1 GiB, two decimals.
const size = (gib: number) =>
  gib < 1 ? `${(gib * 1024).toFixed(2)} MiB` : `${gib.toFixed(2)} GiB`

function NodesTable({ cluster }: { cluster: Cluster }) {
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow className="text-xs uppercase hover:bg-transparent">
            <TableHead className="px-4">Node</TableHead>
            <TableHead>Disk</TableHead>
            <TableHead>RAM</TableHead>
            <TableHead>vCPU</TableHead>
            <TableHead className="pr-4 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: cluster.nodes }, (_, i) => {
            const [disk, ram, cpu] = usage[i % usage.length]!
            const meters = [
              {
                label: `${size(cluster.disk * disk)} of ${size(cluster.disk)}`,
                value: disk,
              },
              {
                label: `${size(cluster.ram * ram)} of ${size(cluster.ram)}`,
                value: ram,
              },
              {
                label: `${+(cluster.vcpu * cpu).toFixed(2)} vCPUs of ${cluster.vcpu} vCPUs`,
                value: cpu,
              },
            ]
            return (
              <TableRow key={i}>
                <TableCell className="px-4">
                  <div className="flex items-center gap-2">
                    <Box
                      aria-hidden
                      className="size-4 text-(--qd-color-teal-400) light:text-(--qd-color-teal-600)"
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">#{i}</span>
                      <span className="text-xs text-muted-foreground">
                        {cluster.version}
                      </span>
                    </div>
                  </div>
                </TableCell>
                {meters.map((meter) => (
                  <TableCell key={meter.label}>
                    <div className="flex min-w-20 flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        {meter.label}
                      </span>
                      <Progress
                        value={Math.max(4, meter.value * 100)}
                        aria-label={meter.label}
                        className="**:data-[slot=progress-indicator]:bg-(--qd-color-blue-400) light:**:data-[slot=progress-indicator]:bg-(--qd-color-blue-600)"
                      />
                    </div>
                  </TableCell>
                ))}
                <TableCell className="pr-4 text-right">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="More actions"
                  >
                    <Ellipsis />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}

export function ClusterDetails({ cluster }: { cluster: Cluster }) {
  const endpoint = endpointOf(cluster)
  const n = cluster.nodes
  return (
    <Card>
      <CardContent className="flex flex-col gap-5">
        <dl className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-10 gap-y-4 @max-[36rem]:grid-cols-1">
          <Stat label="Cluster ID">
            <span className="truncate">{cluster.id}</span>
            <CopyButton value={cluster.id} label="Copy cluster ID" />
          </Stat>
          <Stat label="Version">{cluster.version}</Stat>
          <Stat label="Cloud Provider">
            <Region cluster={cluster} />
          </Stat>
        </dl>
        <dl>
          <Stat label="Endpoint">
            <span className="truncate">{endpoint}</span>
            <CopyButton value={endpoint} label="Copy endpoint" />
          </Stat>
        </dl>
        <dl className="flex flex-wrap gap-6">
          <Stat label="Nodes">
            <Box aria-hidden className={statIcon} />
            {n}
          </Stat>
          <Stat label="Disk">
            <HardDrive aria-hidden className={statIcon} />
            {cluster.disk}GiB × {n} = {cluster.disk * n}GiB
          </Stat>
          <Stat label="RAM">
            <MemoryStick aria-hidden className={statIcon} />
            {cluster.ram}GiB × {n} = {cluster.ram * n}GiB
          </Stat>
          <Stat label="vCPU">
            <Cpu aria-hidden className={statIcon} />
            {cluster.vcpu} × {n} = {+(cluster.vcpu * n).toFixed(1)}
          </Stat>
        </dl>
      </CardContent>
    </Card>
  )
}

function UpdateCard() {
  const [version, setVersion] = React.useState(latestVersion)
  const items = clusterVersions.map((v) => ({ value: v.value, label: v.value }))
  return (
    <Card>
      <CardHeader>
        <CardTitle>Update Cluster</CardTitle>
        <CardDescription>
          A new Qdrant version is available!
          <br />
          Check out the release notes{" "}
          <span className={cn("underline underline-offset-4", indigoText)}>
            here
          </span>{" "}
          to discover what&apos;s new.
        </CardDescription>
        <CardAction className="flex items-end gap-2 @max-[36rem]:col-start-1 @max-[36rem]:row-span-1 @max-[36rem]:row-start-3 @max-[36rem]:justify-self-start @max-[36rem]:pt-2">
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground">Version</Label>
            <Select
              items={items}
              value={version}
              onValueChange={(v) => v && setVersion(v as string)}
            >
              <SelectTrigger className="w-28" aria-label="Version">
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
          </div>
          <Button size="sm" variant="outline">
            Update
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

function AccessCard({ cluster }: { cluster: Cluster }) {
  const { go } = useProduct()
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Access the Cluster</CardTitle>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-1">
          {accessTheCluster.map(({ title, description, icon, tone }) => {
            const Icon = icons[icon]!
            return (
              <Item
                key={title}
                render={<button type="button" />}
                onClick={() =>
                  title === "Access Cluster"
                    ? go({
                        screen: "cluster",
                        cluster: cluster.name,
                        tab: "api-keys",
                      })
                    : go({ screen: "collections", cluster: cluster.name })
                }
                className="-mx-3 px-3 text-left hover:bg-muted/60"
              >
                <ItemMedia
                  variant="icon"
                  className={cn("size-10 rounded-full", iconTones[tone])}
                >
                  <Icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{title}</ItemTitle>
                  <ItemDescription>{description}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-muted-foreground"
                  />
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function UseTheApiCard({ cluster }: { cluster: Cluster }) {
  const endpoint = endpointOf(cluster)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Use the API</CardTitle>
        <CardDescription>{useTheApi}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl>
          <Stat label="Endpoint">
            <span className="truncate">{endpoint}</span>
            <CopyButton value={endpoint} label="Copy endpoint" />
          </Stat>
        </dl>
      </CardContent>
      <CardFooter>
        <Button variant="outline" size="sm">
          Examples
        </Button>
      </CardFooter>
    </Card>
  )
}

export function OverviewTab({ cluster }: { cluster: Cluster }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_--spacing(80)] items-start gap-4 pt-2 @max-[64rem]:grid-cols-1">
      <div className="flex min-w-0 flex-col gap-4">
        <ClusterDetails cluster={cluster} />
        {cluster.version !== latestVersion && <UpdateCard />}
        <NodesTable cluster={cluster} />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <AccessCard cluster={cluster} />
        <UseTheApiCard cluster={cluster} />
      </div>
    </div>
  )
}
