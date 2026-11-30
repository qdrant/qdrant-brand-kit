"use client"

import type * as React from "react"
import {
  ArrowUpRight,
  Box,
  ChevronDown,
  CircuitBoard,
  Copy,
  Cpu,
  Crown,
  ExternalLink,
  HardDrive,
  LayoutGrid,
  List,
  MemoryStick,
  Plus,
  Search,
  ShipWheel,
} from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@qdrant/design-system/components/ui/input-group"
import {
  Select,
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

import { CloudLogo } from "../lib/cloud-logo"
import { BrowserWindow } from "./browser-window"
import { ConsoleTabs, indigoText, StatusBadge } from "./console-parts"

// A Hybrid Cloud environment in the Console (Hybrid Cloud page hero; design lead, 2026-11-27), rebuilt from the
// design system's components the way the site's screenshot shows it (hybrid-cloud-hero.png): the environment's
// details and its Kubernetes cluster's status, then the clusters running in it, in a browser window that fades into
// the page. The names, IDs and figures are the screenshot's. The screenshot's k3s mark has no Lucide icon, so a
// ship's wheel on the mark's yellow (orange in the palette) stands in for it.

export function K8sMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-sm bg-(--qd-color-orange-400) text-(--qd-color-neutral-950) light:bg-(--qd-color-orange-500)",
        className
      )}
    >
      <ShipWheel className="size-3.5" />
    </span>
  )
}

// The Console's tags: a small uppercase pill on the 16% indigo tint (HYBRID) or gray (a plan).
function Tag({
  tone = "neutral",
  dot,
  children,
}: {
  tone?: "indigo" | "neutral"
  dot?: boolean
  children: React.ReactNode
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        tone === "indigo"
          ? cn("bg-(--qd-color-indigo-400)/16 light:bg-(--qd-color-indigo-600)/10", indigoText)
          : "bg-muted text-muted-foreground"
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </Badge>
  )
}

function Detail({ label, small, children }: { label: string; small?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className={cn("text-muted-foreground", small ? "text-xs whitespace-nowrap" : "text-sm")}>{label}</dt>
      <dd className="flex items-center gap-2 text-sm">{children}</dd>
    </div>
  )
}

const states = ["Operator State", "Agent State", "Cluster Manager State", "Prometheus State"]

const statIcon = "size-4 text-(--qd-color-blue-400) light:text-(--qd-color-blue-600)"

const clusters = [
  {
    name: "complex-cluster",
    version: "v 1.17",
    status: "Unknown",
    provider: <K8sMark />,
    env: "production",
    tag: "Hybrid",
    nodes: 2,
    disk: ["12 GB", "16 / node"],
    ram: ["12 GB", "4 / node"],
    cpu: ["1 vCPU", "0.5 / node"],
    gpu: ["1 GPU", "1 / node"],
  },
  {
    name: "test-cluster",
    version: "v1.17",
    status: "Healthy",
    provider: <CloudLogo provider="google-cloud" alt="" className="size-5" />,
    env: "testing",
    tag: "Premium Multi AZ",
    nodes: 3,
    disk: ["48 GB", "16 / node"],
    ram: ["24 GB", "4 / node"],
    cpu: ["3 vCPU", "0.5 / node"],
    gpu: ["3 GPU", "1 / node"],
  },
]

function Resource({ icon: Icon, value }: { icon: typeof Cpu; value: string[] }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1.5">
        <Icon aria-hidden className={statIcon} />
        {value[0]}
      </span>
      <span className="pl-5.5 text-xs text-muted-foreground">{value[1]}</span>
    </div>
  )
}

export function ConsoleHybridEnvironment({ className }: { className?: string }) {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: a Hybrid Cloud environment, its Kubernetes cluster's status and the clusters running in it"
      width={1200}
      height={800}
      maxWidth={1000}
      className={className}
    >
      <div className="flex flex-col gap-6 px-12 pt-8">
        <div className="flex items-center gap-4">
          <p className="text-2xl font-semibold">hc-environment</p>
          <StatusBadge>READY</StatusBadge>
          <Button className="ml-auto">
            Actions
            <ChevronDown aria-hidden />
          </Button>
        </div>
        <ConsoleTabs tabs={["Overview", "Configuration", "Metrics"]} active="Overview" className="-mt-2" />

        <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Environment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-4 gap-x-4 gap-y-5">
                <div className="col-span-4">
                  <Detail label="Name ID">
                    29ac2f78-54a2-4f14-80da-de4bacaf9971
                    <Copy aria-hidden className="size-4 text-muted-foreground" />
                  </Detail>
                </div>
                <div className="col-span-2">
                  <Detail label="Created by">testing@mail.com</Detail>
                </div>
                <div className="col-span-2">
                  <Detail label="Last Updated at:">3 hours ago</Detail>
                </div>
                {states.map((state) => (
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
                    <K8sMark />
                    <Tag tone="indigo" dot>
                      HYBRID
                    </Tag>
                  </Detail>
                </div>
                <Detail label="Kubernetes Version">v1.30.6+k3s1</Detail>
                <Detail label="Available Nodes">4</Detail>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <dt className="text-sm text-muted-foreground">Capabilities</dt>
                  <dd className="grid grid-cols-2 gap-4 text-sm">
                    <span>
                      Volume Snapshot{" "}
                      <span className="text-(--qd-color-red-400) light:text-(--qd-color-red-700)">No</span>
                    </span>
                    <span>
                      Volume Expansion{" "}
                      <span className="text-(--qd-color-red-400) light:text-(--qd-color-red-700)">No</span>
                    </span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xl font-semibold">Settings</p>
          <Button>
            Create
            <Plus aria-hidden />
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <InputGroup className="flex-1">
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search..." />
          </InputGroup>
          {["Labels", "Provider", "Status"].map((filter) => (
            <Select key={filter} items={[{ label: filter, value: filter }]} defaultValue={filter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
            </Select>
          ))}
          <div className="flex rounded-md border">
            <span className="flex size-9 items-center justify-center rounded-l-md bg-(--qd-color-indigo-400)/16 text-(--qd-color-indigo-400) light:bg-(--qd-color-indigo-600)/10 light:text-(--qd-color-indigo-600)">
              <LayoutGrid aria-hidden className="size-4" />
            </span>
            <span className="flex size-9 items-center justify-center text-muted-foreground">
              <List aria-hidden className="size-4" />
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="text-xs uppercase">
                {["Name", "Status", "Provider", "Nodes", "Disk", "RAM", "CPU", "GPU"].map((h) => (
                  <TableHead key={h} className="h-12 px-4 font-normal text-muted-foreground">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {clusters.map((c) => (
                <TableRow key={c.name}>
                  <TableCell className="px-4 py-4">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-base">{c.name}</span>
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 text-(--qd-color-orange-400) light:text-(--qd-color-orange-700)">
                          <Crown aria-hidden className="size-3" />
                          <span className="text-muted-foreground">Premium</span>
                        </span>
                        ·
                        <span className={cn("flex items-center gap-1", indigoText)}>
                          <ExternalLink aria-hidden className="size-3" />
                          Open Cluster UI
                        </span>
                        · {c.version}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4">
                    <StatusBadge tone={c.status === "Healthy" ? "success" : "neutral"}>{c.status}</StatusBadge>
                  </TableCell>
                  <TableCell className="px-4">
                    <div className="flex flex-col items-start gap-1.5">
                      <span className="flex items-center gap-2">
                        {c.provider}
                        {c.env}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </span>
                      <Tag>{c.tag}</Tag>
                    </div>
                  </TableCell>
                  <TableCell className="px-4">
                    <span className="flex items-center gap-1.5">
                      <Box aria-hidden className={statIcon} />
                      {c.nodes}
                    </span>
                  </TableCell>
                  <TableCell className="px-4"><Resource icon={HardDrive} value={c.disk} /></TableCell>
                  <TableCell className="px-4"><Resource icon={MemoryStick} value={c.ram} /></TableCell>
                  <TableCell className="px-4"><Resource icon={Cpu} value={c.cpu} /></TableCell>
                  <TableCell className="px-4"><Resource icon={CircuitBoard} value={c.gpu} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </BrowserWindow>
  )
}
