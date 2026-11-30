"use client"

import * as React from "react"
import { Check, ChevronRight, CloudSync, Crown, Rocket } from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@qdrant/design-system/components/ui/field"
import { Input } from "@qdrant/design-system/components/ui/input"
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
import { Separator } from "@qdrant/design-system/components/ui/separator"
import { Slider } from "@qdrant/design-system/components/ui/slider"
import { Switch } from "@qdrant/design-system/components/ui/switch"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@qdrant/design-system/components/ui/toggle-group"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  clusterVersions,
  dedicatedFeatures,
  diskMax,
  diskTiers,
  hybridEnvironment,
  nodeCounts,
  type Provider,
  providerNames,
  ramSteps,
  regions,
  vcpuOptions,
} from "../content/console"
import { CloudLogo } from "../lib/cloud-logo"
import {
  indigoIcon,
  indigoText,
  InfoLabel,
  K8sMark,
  pressed,
  selectedTint,
  tint,
} from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"

// "Create a Cluster" in the Console: the plan, Cluster Details (the Resilience Figma), Cloud Provider and Region
// (the Figma and the docs' create-cluster.png), and Cluster Settings with its Dedicated Cluster summary (the site's
// qdrant-cloud.png). Every control works and the summary follows it. The disk tiers are the docs' (Cost-Optimized,
// the default, Balanced and Performance). No prices: the site names none. The flow has no side menu, as in the
// site's screenshot; Clusters in the breadcrumb, Cancel and Create Cluster go back to the list.

type Settings = {
  name: string
  version: string
  provider: Provider
  region: string
  ha: boolean
  nodes: string
  ram: number
  vcpu: number
  disk: number
  tier: (typeof diskTiers)[number]
}

const start: Settings = {
  name: "test",
  version: clusterVersions[0]!.value,
  provider: "aws",
  region: "us-east-1",
  ha: true,
  nodes: "3",
  ram: 2,
  vcpu: 2,
  disk: 0,
  tier: "Cost-Optimized",
}

function PlanCard() {
  return (
    <Card data-anchor="type" className={cn("border", selectedTint)}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-sm",
              tint,
              indigoIcon
            )}
          >
            <Rocket aria-hidden className="size-3" />
          </span>
          <CardTitle>Dedicated Cluster</CardTitle>
        </div>
        <CardDescription>
          A production-ready cluster with everything in free and:
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-2 gap-2 text-sm @max-[48rem]:grid-cols-1">
          {dedicatedFeatures.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <Check aria-hidden className="size-4 text-muted-foreground" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function DetailsCard({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  return (
    <Card data-anchor="details">
      <CardHeader>
        <CardTitle>Cluster Details</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4 @max-[36rem]:grid-cols-1">
        <Field>
          <FieldLabel htmlFor="create-cluster-name">Name</FieldLabel>
          <Input
            id="create-cluster-name"
            value={s.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>Cluster Version</FieldLabel>
          <Select
            items={clusterVersions}
            value={s.version}
            onValueChange={(v) => v && set({ version: v as string })}
          >
            <SelectTrigger className="w-full" aria-label="Cluster Version">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {clusterVersions.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  )
}

const providers: Provider[] = ["aws", "google-cloud", "azure", "hybrid"]

function ProviderCard({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  const choose = (provider: Provider) =>
    set({
      provider,
      region:
        provider === "hybrid"
          ? hybridEnvironment.name
          : regions[provider][0]!.options[0]!.code,
    })
  return (
    <Card data-anchor="provider">
      <CardHeader>
        <CardTitle>Cloud Provider</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <ToggleGroup
          variant="outline"
          value={[s.provider]}
          onValueChange={(v) => v[0] && choose(v[0] as Provider)}
          className="grid w-full grid-cols-4"
        >
          {providers.map((p) => (
            <ToggleGroupItem
              key={p}
              value={p}
              aria-label={providerNames[p]}
              className={cn(pressed, "h-12")}
            >
              {p === "hybrid" ? (
                <>
                  {/* The Console's Hybrid Cloud icon is a cyan cloud (nearest cyan-500), not Lucide: CloudSync. */}
                  <CloudSync
                    aria-hidden
                    className="text-(--qd-color-cyan-400) light:text-(--qd-color-cyan-600)"
                  />
                  Hybrid Cloud
                </>
              ) : (
                <CloudLogo provider={p} alt="" />
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex flex-col gap-3">
          <CardTitle>
            {s.provider === "hybrid" ? "Hybrid Cloud Environment" : "Region"}
          </CardTitle>
          {s.provider === "hybrid" ? (
            <Select
              items={[
                {
                  value: hybridEnvironment.name,
                  label: hybridEnvironment.name,
                },
              ]}
              value={s.region}
            >
              <SelectTrigger
                className="w-64"
                aria-label="Hybrid Cloud Environment"
              >
                <K8sMark className="size-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={hybridEnvironment.name}>
                  {hybridEnvironment.name}
                </SelectItem>
              </SelectContent>
            </Select>
          ) : (
            regions[s.provider].map((group) => (
              <div
                key={group.name}
                className="grid grid-cols-[--spacing(28)_1fr] items-center gap-2"
              >
                <span className="text-sm text-muted-foreground">
                  {group.name}
                </span>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((option) => (
                    <Button
                      key={option.code}
                      variant="outline"
                      size="sm"
                      aria-pressed={s.region === option.code}
                      onClick={() => set({ region: option.code })}
                      className={pressed}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function SettingsCard({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  const ramIndex = Math.max(0, ramSteps.indexOf(s.ram))
  return (
    <Card data-anchor="settings">
      <CardHeader>
        <CardTitle className="text-base">Cluster Settings</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-6 @max-[36rem]:grid-cols-1">
          <Field>
            <InfoLabel>High Availability</InfoLabel>
            <FieldDescription>
              Create a highly available Qdrant Cluster
            </FieldDescription>
            <div className="flex items-center gap-2 pt-1">
              <Switch
                checked={s.ha}
                onCheckedChange={(ha) => set({ ha })}
                aria-label="High Availability"
              />
              <span className="text-sm text-muted-foreground">
                Qdrant Cluster with zero-downtime upgrades.
              </span>
            </div>
          </Field>
          <Field>
            <InfoLabel>Nodes</InfoLabel>
            <FieldDescription>Choose the number of Nodes</FieldDescription>
            <Select
              items={nodeCounts.map((n) => ({ value: n, label: n }))}
              value={s.nodes}
              onValueChange={(v) => v && set({ nodes: v as string })}
            >
              <SelectTrigger className="w-full" aria-label="Nodes">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {nodeCounts.map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-6 @max-[36rem]:grid-cols-1">
          <Field>
            <InfoLabel>RAM</InfoLabel>
            <FieldDescription>Set RAM per Node, in GiB</FieldDescription>
            <Slider
              value={[ramIndex]}
              min={0}
              max={ramSteps.length - 1}
              step={1}
              onValueChange={(v) =>
                set({ ram: ramSteps[(v as number[])[0] ?? 0]! })
              }
              aria-label="RAM per node"
              className="pt-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              {ramSteps.map((step) => (
                <span
                  key={step}
                  className={cn(step === s.ram && "text-foreground")}
                >
                  {step}
                </span>
              ))}
            </div>
          </Field>
          <Field>
            <InfoLabel>vCPU</InfoLabel>
            <FieldDescription>
              Select the number of virtual CPUs per Node
            </FieldDescription>
            <ToggleGroup
              variant="outline"
              value={[String(s.vcpu)]}
              onValueChange={(v) => v[0] && set({ vcpu: Number(v[0]) })}
              className="grid w-full grid-cols-2"
            >
              {vcpuOptions.map((n) => (
                <ToggleGroupItem key={n} value={String(n)} className={pressed}>
                  {n} vCPU
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
        </div>

        <Separator />

        <div className="grid grid-cols-[minmax(0,1fr)_10rem] items-start gap-6">
          <Field>
            <InfoLabel>Disk Space</InfoLabel>
            <FieldDescription>
              Allow more data, Backups, and Hybrid mode storage
            </FieldDescription>
            <Slider
              value={[s.disk]}
              min={0}
              max={diskMax}
              step={1}
              onValueChange={(v) => set({ disk: (v as number[])[0] ?? 0 })}
              aria-label="Additional disk"
              className="pt-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 GiB</span>
              <span>{diskMax} TB</span>
            </div>
          </Field>
          <Field className="pt-6">
            <InputGroup>
              <InputGroupInput
                inputMode="numeric"
                aria-label="Additional disk, in GiB"
                value={String(s.disk * 1024)}
                onChange={(e) => {
                  const gib = Number(e.target.value.replace(/\D/g, "")) || 0
                  set({ disk: Math.min(diskMax, Math.round(gib / 1024)) })
                }}
              />
              <InputGroupAddon align="inline-end">GiB</InputGroupAddon>
            </InputGroup>
            <FieldDescription className="text-xs">
              Additional disk
            </FieldDescription>
          </Field>
        </div>

        <Separator />

        <Field>
          <InfoLabel>Disk Speed</InfoLabel>
          <FieldDescription>
            Faster disks speed up search, indexing, and startup
          </FieldDescription>
          <div
            role="radiogroup"
            aria-label="Disk Speed"
            className="grid grid-cols-3 gap-3"
          >
            {diskTiers.map((tier, i) => (
              <button
                key={tier}
                type="button"
                role="radio"
                aria-checked={s.tier === tier}
                onClick={() => set({ tier })}
                className={cn(
                  "flex h-16 flex-col items-start justify-center gap-0.5 rounded-lg border px-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  s.tier === tier
                    ? cn(selectedTint, "text-foreground")
                    : "text-muted-foreground hover:bg-muted/50"
                )}
              >
                <span className="font-medium">{tier}</span>
                {i === 0 && (
                  <span className="text-xs text-muted-foreground">Default</span>
                )}
              </button>
            ))}
          </div>
        </Field>
      </CardContent>
    </Card>
  )
}

export function SummaryCard({
  s,
  onCancel,
  onCreate,
}: {
  s: Settings
  onCancel?: () => void
  onCreate?: () => void
}) {
  const summary: [string, React.ReactNode][] = [
    [
      "Region",
      <span key="region" className="flex items-center gap-1.5">
        {s.provider === "hybrid" ? (
          <K8sMark className="size-4" />
        ) : (
          <CloudLogo provider={s.provider} alt="" className="size-4" />
        )}
        {s.region}
      </span>,
    ],
    ["Nodes", s.nodes],
    ["High Availability", s.ha ? "Yes" : "No"],
    ["Multi AZ", "No"],
    ["RAM", `${s.ram} GiB`],
    ["vCPUs", `${s.vcpu} vCPU`],
    ["GPU", "None"],
    ["Disk Speed", s.tier],
  ]
  return (
    <Card className="w-72 shrink-0 self-start @max-[48rem]:w-full">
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
        <Badge
          variant="outline"
          className="ml-auto border-transparent text-(--qd-color-orange-400) light:text-(--qd-color-orange-700)"
        >
          <Crown aria-hidden />
          Premium
        </Badge>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-3 text-sm">
          {summary.map(([term, value]) => (
            <div key={term} className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={onCreate} disabled={!s.name.trim()}>
          Create Cluster
        </Button>
      </CardFooter>
    </Card>
  )
}

export function CreateClusterScreen() {
  const { route, go } = useProduct()
  const preset = route.screen === "create-cluster" ? route.provider : undefined
  const [s, setS] = React.useState<Settings>(
    preset === "hybrid"
      ? { ...start, provider: "hybrid", region: hybridEnvironment.name }
      : start
  )
  const set = (patch: Partial<Settings>) =>
    setS((prev) => ({ ...prev, ...patch }))
  const back = () => go({ screen: "clusters" })
  return (
    <div className="flex flex-col gap-6 px-8 pt-6 pb-12 @max-[36rem]:px-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
        <button
          type="button"
          onClick={back}
          className={cn("underline underline-offset-4", indigoText)}
        >
          Clusters
        </button>
        <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" />
        <span>Create new cluster</span>
      </nav>
      <h1 className="text-2xl font-semibold">Create a Cluster</h1>
      <div className="mx-auto flex w-full max-w-[60rem] items-start gap-5 @max-[48rem]:flex-col">
        <div className="flex min-w-0 flex-1 flex-col gap-5 @max-[48rem]:w-full">
          <PlanCard />
          <DetailsCard s={s} set={set} />
          <ProviderCard s={s} set={set} />
          <SettingsCard s={s} set={set} />
        </div>
        <div className="sticky top-6 self-start @max-[48rem]:static @max-[48rem]:w-full">
          <SummaryCard s={s} onCancel={back} onCreate={back} />
        </div>
      </div>
    </div>
  )
}
