"use client"

import * as React from "react"
import {
  ArrowUpDown,
  Box,
  Copy,
  Cpu,
  Ellipsis,
  HardDrive,
  MemoryStick,
  SquareCode,
} from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import {
  Item,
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
  latestVersion,
  migrationSources,
} from "../content/console"
import { CloudLogo } from "../lib/cloud-logo"
import {
  icons,
  indigoIcon,
  indigoText,
  K8sMark,
  ProductTabs,
  Stat,
  StatusBadge,
  statIcon,
  tint,
} from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"
import { ApiKeysTab } from "./api-keys"
import { MetricsTab } from "./metrics"

// A cluster's page (the docs' cluster-detail.png, the site's metrics.png and the Resilience Figma): its name and
// health, Scale Cluster and Cluster UI, then its tabs. Overview, API Keys and Metrics are rebuilt; Cluster UI opens
// the cluster's Web UI.

const builtTabs: ClusterTab[] = ["overview", "api-keys", "metrics"]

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
        <h1 className="text-2xl font-semibold">{cluster.name}</h1>
        <StatusBadge
          tone={cluster.status === "Healthy" ? "success" : "neutral"}
        >
          {cluster.status}
        </StatusBadge>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline">
            Scale Cluster
            <ArrowUpDown aria-hidden />
          </Button>
          <Button
            onClick={() => go({ screen: "collections", cluster: cluster.name })}
          >
            Cluster UI
            <SquareCode aria-hidden />
          </Button>
          <Button variant="ghost" size="icon" aria-label="More actions">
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
      {tab === "metrics" && <MetricsTab />}
      {tab === "api-keys" && <ApiKeysTab cluster={cluster} />}
    </div>
  )
}

function Region({ cluster }: { cluster: Cluster }) {
  return (
    <>
      {cluster.provider === "hybrid" ? (
        <K8sMark />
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

// Illustrative usage per node, as fractions of the node's RAM, disk and vCPUs.
const usage: [number, number, number][] = [
  [0.06, 0.06, 0.05],
  [0.42, 0.31, 0.24],
  [0.38, 0.29, 0.21],
]

function NodesTable({ cluster }: { cluster: Cluster }) {
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>node</TableHead>
            <TableHead>ram</TableHead>
            <TableHead>cpu</TableHead>
            <TableHead>disk</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: cluster.nodes }, (_, i) => {
            const [ram, cpu, disk] = usage[i % usage.length]!
            const meters = [
              {
                label: `${(cluster.ram * ram).toFixed(2)} GiB of ${cluster.ram.toFixed(2)} GiB`,
                value: ram,
              },
              {
                label: `${(cluster.vcpu * cpu).toFixed(2)} vCPUs of ${cluster.vcpu.toFixed(2)} vCPUs`,
                value: cpu,
              },
              {
                label: `${(cluster.disk * disk).toFixed(2)} GiB of ${cluster.disk.toFixed(2)} GiB`,
                value: disk,
              },
            ]
            return (
              <TableRow key={i}>
                <TableCell>
                  <div className="flex items-start gap-2">
                    <Box
                      aria-hidden
                      className="size-4 text-(--qd-color-teal-400) light:text-(--qd-color-teal-600)"
                    />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">#{i}</span>
                        <StatusBadge
                          tone={
                            cluster.status === "Healthy" ? "success" : "neutral"
                          }
                        >
                          {cluster.status}
                        </StatusBadge>
                      </div>
                      <span className="text-muted-foreground">
                        {cluster.version}
                      </span>
                    </div>
                  </div>
                </TableCell>
                {meters.map((meter) => (
                  <TableCell key={meter.label}>
                    <div className="flex w-36 flex-col gap-1">
                      <span className="text-muted-foreground">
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
                <TableCell>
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
        <dl className="flex flex-wrap gap-6">
          <Stat label="Nodes">
            <Box aria-hidden className={statIcon} />
            {cluster.nodes}
          </Stat>
          <Stat label="Disk">
            <HardDrive aria-hidden className={statIcon} />
            {cluster.disk}GiB
          </Stat>
          <Stat label="RAM">
            <MemoryStick aria-hidden className={statIcon} />
            {cluster.ram}GiB
          </Stat>
          <Stat label="vCPU">
            <Cpu aria-hidden className={statIcon} />
            {cluster.vcpu}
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
          <Button variant="outline">Update</Button>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

function GetStartedCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Get Started with Your Data</CardTitle>
        <CardAction className="flex gap-2 @max-[36rem]:col-start-1 @max-[36rem]:row-span-1 @max-[36rem]:row-start-2 @max-[36rem]:justify-self-start @max-[36rem]:pt-2">
          <Button size="sm">Create Collection</Button>
          <Button size="sm" variant="outline">
            Migrate Your Data
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-muted-foreground">
          Create a new collection to start storing vectors and metadata. Or
          migrate existing data using our Migration Tool from sources like:
        </p>
        <div className="flex flex-wrap gap-2">
          {migrationSources.map((source) => (
            <Badge key={source} variant="secondary">
              {source}
            </Badge>
          ))}
        </div>
      </CardContent>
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
          {accessTheCluster.map(({ title, description, icon }) => {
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
                  className={cn("size-10 rounded-full", tint, indigoIcon)}
                >
                  <Icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{title}</ItemTitle>
                  <ItemDescription>{description}</ItemDescription>
                </ItemContent>
              </Item>
            )
          })}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

export function OverviewTab({ cluster }: { cluster: Cluster }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_--spacing(80)] items-start gap-4 pt-2 @max-[64rem]:grid-cols-1">
      <div className="flex min-w-0 flex-col gap-4">
        <ClusterDetails cluster={cluster} />
        {cluster.version !== latestVersion && <UpdateCard />}
        <GetStartedCard />
        <NodesTable cluster={cluster} />
      </div>
      <AccessCard cluster={cluster} />
    </div>
  )
}
