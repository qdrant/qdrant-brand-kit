"use client"

import * as React from "react"
import { Info, Rocket } from "lucide-react"

import {
  Alert,
  AlertDescription,
} from "@qdrant/design-system/components/ui/alert"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@qdrant/design-system/components/ui/select"
import { Separator } from "@qdrant/design-system/components/ui/separator"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  baseVcpu,
  clusterById,
  diskMaxGib,
  nodeCounts,
  ramSteps,
  vcpuOptions,
} from "../content/console"
import { indigoText, InfoLabel, tint } from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"
import { ProviderMark } from "./clusters"
import { Choice, diskSteps, gib, StepSlider } from "./create-cluster"

// "Scale Your Cluster", as the live Console shows it (2026-11-30): Cluster Settings (Nodes, RAM per Node, the vCPU
// options and Disk Space per Node, which can only grow) beside the cluster's summary, each total with its per-node
// line. It opens from a cluster's Scale Cluster and starts on the cluster's size; Scale Cluster lights up once
// something changes, and Cancel or Scale Cluster go back to the cluster. Prices and Payment Information are left
// out, as in Create a Cluster.

type Scale = {
  nodes: string
  ram: number
  more: boolean
  gpu: boolean
  disk: number
}

export function ScaleClusterScreen({ cluster: name }: { cluster: string }) {
  const { go } = useProduct()
  const cluster = clusterById(name)
  const aws = cluster.provider === "aws"
  const steps = ramSteps[cluster.provider]
  const start: Scale = {
    nodes: String(cluster.nodes),
    ram: cluster.ram,
    more: cluster.vcpu > baseVcpu(cluster.ram),
    gpu: cluster.gpu > 0,
    disk: cluster.disk,
  }
  const [s, setS] = React.useState(start)
  // The disk starts at the cluster's own size or four times the RAM, whichever is larger: it can only grow.
  const diskFloor = (ram: number) => Math.max(cluster.disk, ram * 4)
  const disk = diskSteps(1)
    .concat(cluster.disk)
    .filter((n) => n >= diskFloor(s.ram))
    .sort((a, b) => a - b)
    .filter((n, i, all) => all.indexOf(n) === i)
  const set = (patch: Partial<Scale>) =>
    setS((prev) => {
      const next = { ...prev, ...patch }
      if (next.ram < vcpuOptions.moreFrom) next.more = false
      if (next.ram < vcpuOptions.gpuFrom) next.gpu = false
      next.disk = Math.max(next.disk, diskFloor(next.ram))
      return next
    })
  const base = baseVcpu(s.ram)
  const vcpu = s.more || s.gpu ? base * 2 : base
  const n = Number(s.nodes)
  const times = `x ${n} ${n === 1 ? "node" : "nodes"}`
  const changed = JSON.stringify(s) !== JSON.stringify(start)
  const back = () => go({ screen: "cluster", cluster: name, tab: "overview" })

  const summary: [string, React.ReactNode, string?][] = [
    [
      "Region",
      <span key="region" className="flex items-center gap-1.5">
        <ProviderMark provider={cluster.provider} className="size-4" />
        {cluster.region}
      </span>,
    ],
    ["Nodes", s.nodes],
    ["High Availability", n >= 3 ? "Yes" : "No"],
    ["RAM", gib(s.ram * n), `${gib(s.ram)} ${times}`],
    [
      "vCPUs",
      `${+(vcpu * n).toFixed(1)} vCPU${s.gpu ? " + GPU" : ""}`,
      `${vcpu} vCPU ${times}`,
    ],
    ["Disk Space", gib(s.disk * n), `${gib(s.disk)} ${times}`],
  ]

  return (
    <div className="flex flex-col gap-6 px-8 pt-6 pb-12 @max-[36rem]:px-4">
      <div className="mx-auto flex w-full max-w-[60rem] flex-col gap-5">
        <h1 className="text-2xl font-semibold">Scale Your Cluster</h1>
        <div className="flex items-start gap-5 @max-[48rem]:flex-col">
          <Card className="min-w-0 flex-1 @max-[48rem]:w-full">
            <CardHeader>
              <CardTitle>Cluster Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <InfoLabel>Nodes</InfoLabel>
                <Select
                  items={nodeCounts.map((c) => ({ value: c, label: c }))}
                  value={s.nodes}
                  onValueChange={(v) => v && set({ nodes: v as string })}
                >
                  <SelectTrigger className="w-48" aria-label="Nodes">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {nodeCounts.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex flex-col gap-2">
                <InfoLabel>RAM per Node</InfoLabel>
                <StepSlider
                  label="RAM per Node"
                  steps={steps}
                  value={s.ram}
                  onChange={(ram) => set({ ram })}
                  marks={steps}
                />
              </div>
              <div className="flex flex-col gap-2">
                <InfoLabel>
                  {aws ? "vCPU & GPU per Node" : "vCPU per Node"}
                </InfoLabel>
                <div
                  role="radiogroup"
                  aria-label={aws ? "vCPU & GPU per Node" : "vCPU per Node"}
                  className="grid grid-cols-3 gap-3 @max-[36rem]:grid-cols-1"
                >
                  <Choice
                    checked={!s.more && !s.gpu}
                    onSelect={() => set({ more: false, gpu: false })}
                  >
                    <span className="font-medium">{base} vCPU</span>
                    <span className="text-xs text-muted-foreground">
                      {vcpuOptions.base}
                    </span>
                  </Choice>
                  <Choice
                    checked={s.more && !s.gpu}
                    disabled={s.ram < vcpuOptions.moreFrom}
                    onSelect={() => set({ more: true, gpu: false })}
                  >
                    <span className="font-medium">
                      {s.ram < vcpuOptions.moreFrom
                        ? "More vCPU"
                        : `${base * 2} vCPU`}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {vcpuOptions.base}
                    </span>
                    {s.ram < vcpuOptions.moreFrom && (
                      <span className="text-xs">
                        Requires at least {vcpuOptions.moreFrom} GiB RAM per
                        node
                      </span>
                    )}
                  </Choice>
                  {aws && (
                    <Choice
                      checked={s.gpu}
                      disabled={s.ram < vcpuOptions.gpuFrom}
                      onSelect={() => set({ more: false, gpu: true })}
                    >
                      <span className="font-medium">
                        {s.ram < vcpuOptions.gpuFrom
                          ? "More vCPU + GPU"
                          : `${base * 2} vCPU + GPU`}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {vcpuOptions.gpu}
                      </span>
                      {s.ram < vcpuOptions.gpuFrom && (
                        <span className="text-xs">
                          Requires at least {vcpuOptions.gpuFrom} GiB RAM per
                          node
                        </span>
                      )}
                    </Choice>
                  )}
                </div>
              </div>
              <Separator />
              <div className="flex flex-col gap-2">
                <InfoLabel>Disk Space per Node</InfoLabel>
                <StepSlider
                  label="Disk Space per Node"
                  steps={disk}
                  value={s.disk}
                  onChange={(d) => set({ disk: d })}
                  marks={[disk[0]!, diskMaxGib]}
                />
                <Alert className="border-transparent bg-(--qd-color-blue-500)/12 text-(--qd-color-blue-400) light:bg-(--qd-color-blue-50) light:text-(--qd-color-blue-600)">
                  <Info aria-hidden />
                  <AlertDescription className="text-foreground">
                    Cluster disk space can only be increased.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          <Card className="sticky top-6 w-72 shrink-0 self-start @max-[48rem]:static @max-[48rem]:w-full">
            <CardHeader className="flex flex-row items-center gap-2 border-b">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-md",
                  tint,
                  indigoText
                )}
              >
                <Rocket aria-hidden className="size-3.5" />
              </span>
              <CardTitle className="text-base">Dedicated Cluster</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-3 text-sm">
                {summary.map(([term, value, perNode]) => (
                  <div key={term} className="flex flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">{term}</dt>
                      <dd className="text-foreground">{value}</dd>
                    </div>
                    {perNode && (
                      <span className="text-xs text-muted-foreground">
                        {perNode}
                      </span>
                    )}
                  </div>
                ))}
              </dl>
            </CardContent>
            <CardFooter className="justify-end gap-2 border-t">
              <Button variant="outline" size="sm" onClick={back}>
                Cancel
              </Button>
              <Button size="sm" disabled={!changed} onClick={back}>
                Scale Cluster
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
