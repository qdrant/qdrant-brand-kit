"use client"

import * as React from "react"
import { CloudSync } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import { Field, FieldLabel } from "@qdrant/design-system/components/ui/field"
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
import { Slider } from "@qdrant/design-system/components/ui/slider"
import { Switch } from "@qdrant/design-system/components/ui/switch"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  baseVcpu,
  clusterVersions,
  createTitles,
  diskMaxGib,
  type DiskTier,
  diskTiers,
  freeCluster,
  hybridEnvironment,
  nodeCounts,
  type Plan,
  plans,
  type Provider,
  providerNames,
  ramSteps,
  regions,
  serverlessNote,
  serverlessRegions,
  vcpuOptions,
} from "../content/console"
import { CloudLogo, K3sLogo } from "../lib/cloud-logo"
import {
  icons,
  indigoIcon,
  indigoText,
  InfoLabel,
  pressed,
  selectedTint,
  tint,
} from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"

// Creating a cluster or a space in the Console, as the live app shows it (cloud.qdrant.io, 2026-11-30): the three
// deployment types (Free Cluster, Dedicated Cluster, Serverless Space), then Cluster Details (or Space Details),
// Cluster Provider with its regions, and Cluster Settings, beside a summary that follows every control. RAM, vCPU,
// disk and Disk Speed follow the live form's rules (content/console.ts); the GPU option and Disk Speed are AWS's
// only, as live. Prices and Payment Information are left out: the site names no prices and the payment details are
// an account's. The flow has no side menu (the shell's bar has Cancel); Cancel and Create go back to the list.

type VcpuChoice = "base" | "more" | "gpu"

type Settings = {
  plan: Plan
  name: string
  version: string
  provider: Provider
  region: string
  ha: boolean
  nodes: string
  ram: number
  vcpu: VcpuChoice
  disk: number
  tier: DiskTier
  space: string
}

const start: Settings = {
  plan: "dedicated",
  name: "calm-violet-falcon",
  version: clusterVersions[0]!.value,
  provider: "aws",
  region: "us-east-1",
  ha: true,
  nodes: "3",
  ram: 8,
  vcpu: "base",
  disk: 32,
  tier: "Cost-Optimized",
  space: serverlessRegions[0]!.code,
}

const providers: Provider[] = ["aws", "google-cloud", "azure", "hybrid"]

export const gib = (n: number) =>
  n >= 1024 ? `${+(n / 1024).toFixed(1)} TiB` : `${n} GiB`

// The disk slider's steps: doubling from four times the RAM to 64 TiB.
export const diskSteps = (ram: number) => {
  const steps: number[] = []
  for (let n = ram * 4; n < diskMaxGib; n *= 2) steps.push(n)
  return [...steps, diskMaxGib]
}

const vcpuLabel = (s: Settings) => {
  const base = baseVcpu(s.ram)
  return s.vcpu === "base"
    ? `${base} vCPU`
    : s.vcpu === "more"
      ? `${base * 2} vCPU`
      : `${base * 2} vCPU + GPU`
}

// Keeps the settings valid when the RAM or the provider changes: the disk at least four times the RAM, and the vCPU
// options the RAM allows.
const fit = (s: Settings): Settings => {
  const steps = ramSteps[s.provider]
  const ram = steps.includes(s.ram) ? s.ram : steps[0]!
  const vcpu =
    (s.vcpu === "gpu" && (s.provider !== "aws" || ram < vcpuOptions.gpuFrom)) ||
    (s.vcpu === "more" && ram < vcpuOptions.moreFrom)
      ? "base"
      : s.vcpu
  const want = Math.max(s.disk, ram * 4)
  const disk = diskSteps(ram).find((step) => step >= want) ?? diskMaxGib
  return { ...s, ram, vcpu, disk }
}

export function Choice({
  checked,
  disabled,
  onSelect,
  className,
  children,
}: {
  checked: boolean
  disabled?: boolean
  onSelect: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onSelect()}
      className={cn(
        "flex flex-col items-start gap-1 rounded-lg border p-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        checked
          ? cn(selectedTint, "text-foreground")
          : disabled
            ? "cursor-default text-muted-foreground/60"
            : "text-muted-foreground hover:bg-muted/50",
        className
      )}
    >
      {children}
    </button>
  )
}

function PlanPicker({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  return (
    <div
      data-anchor="type"
      role="radiogroup"
      aria-label="Deployment type"
      className="grid grid-cols-3 gap-3 @max-[36rem]:grid-cols-1"
    >
      {plans.map((plan) => {
        const Icon = icons[plan.icon]!
        return (
          <Choice
            key={plan.value}
            checked={s.plan === plan.value}
            onSelect={() => set({ plan: plan.value })}
            className="gap-2 p-4"
          >
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-md",
                tint,
                indigoIcon
              )}
            >
              <Icon aria-hidden className="size-3.5" />
            </span>
            <span className="font-medium text-foreground">{plan.title}</span>
            <span className="text-xs text-muted-foreground">
              {plan.description}
            </span>
          </Choice>
        )
      })}
    </div>
  )
}

function DetailsCard({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  const space = s.plan === "serverless"
  return (
    <Card data-anchor="details">
      <CardHeader>
        <CardTitle>{space ? "Space Details" : "Cluster Details"}</CardTitle>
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
        {space ? (
          <Field>
            <FieldLabel>Region</FieldLabel>
            <Select
              items={serverlessRegions.map((r) => ({
                value: r.code,
                label: r.label,
              }))}
              value={s.space}
              onValueChange={(v) => v && set({ space: v as string })}
            >
              <SelectTrigger className="w-full" aria-label="Region">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {serverlessRegions.map((r) => (
                  <SelectItem key={r.code} value={r.code}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : (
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
        )}
      </CardContent>
    </Card>
  )
}

function ProviderCard({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  // A Free Cluster runs on the cloud providers only.
  const shown = s.plan === "free" ? providers.slice(0, 3) : providers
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
        <CardTitle>Cluster Provider</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div
          role="radiogroup"
          aria-label="Cluster Provider"
          className="grid w-full grid-cols-4 gap-2"
        >
          {shown.map((p) => (
            <Button
              key={p}
              variant="outline"
              role="radio"
              aria-checked={s.provider === p}
              aria-pressed={s.provider === p}
              aria-label={providerNames[p]}
              title={providerNames[p]}
              onClick={() => choose(p)}
              className={cn(pressed, "h-11")}
            >
              {p === "hybrid" ? (
                // The Console's Hybrid Cloud icon is a cyan cloud, not Lucide: CloudSync, in blue (the palette has no cyan
                // since 2026-12-03).
                <CloudSync
                  aria-hidden
                  className="size-5 text-(--qd-color-blue-400) light:text-(--qd-color-blue-600)"
                />
              ) : (
                <CloudLogo provider={p} alt="" />
              )}
            </Button>
          ))}
        </div>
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
                <K3sLogo alt="" className="size-4" />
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
                className="grid grid-cols-[--spacing(28)_1fr] items-center gap-2 @max-[36rem]:grid-cols-1"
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
                      title={option.code}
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

// A slider over steps, with its marks under it and the value in a box beside it.
export function StepSlider({
  label,
  steps,
  value,
  onChange,
  marks,
}: {
  label: string
  steps: number[]
  value: number
  onChange: (value: number) => void
  marks: number[]
}) {
  const index = Math.max(0, steps.indexOf(value))
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-start gap-4">
      <div className="flex flex-col gap-2 pt-2">
        <Slider
          value={[index]}
          min={0}
          max={steps.length - 1}
          step={1}
          onValueChange={(v) => onChange(steps[(v as number[])[0] ?? 0]!)}
          aria-label={label}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          {/* On a phone only the ends are marked, so the steps never run together. */}
          {marks.map((mark, i) => (
            <span
              key={mark}
              className={cn(
                mark === value && "text-foreground",
                i > 0 && i < marks.length - 1 && "@max-[36rem]:hidden"
              )}
            >
              {gib(mark)}
            </span>
          ))}
        </div>
      </div>
      <InputGroup>
        <InputGroupInput
          inputMode="numeric"
          aria-label={`${label}, in GiB`}
          value={String(value)}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, "")) || 0
            const next = steps.find((step) => step >= n) ?? steps.at(-1)!
            onChange(next)
          }}
        />
        <InputGroupAddon align="inline-end">GiB</InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function SettingsCard({
  s,
  set,
}: {
  s: Settings
  set: (p: Partial<Settings>) => void
}) {
  const ram = ramSteps[s.provider]
  const disk = diskSteps(s.ram)
  const base = baseVcpu(s.ram)
  const aws = s.provider === "aws"
  const more = s.ram >= vcpuOptions.moreFrom
  const gpu = s.ram >= vcpuOptions.gpuFrom
  return (
    <Card data-anchor="settings">
      <CardHeader>
        <CardTitle>Cluster Settings</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-6 @max-[36rem]:grid-cols-1">
          <Field>
            <InfoLabel>High Availability</InfoLabel>
            <div className="flex items-center gap-2 pt-1">
              <Switch
                checked={s.ha}
                onCheckedChange={(ha) => set({ ha })}
                aria-label="High Availability"
              />
              <span className="w-6 text-sm">{s.ha ? "On" : "Off"}</span>
              <span className="text-sm text-muted-foreground">
                Enable zero-downtime upgrades.
              </span>
            </div>
          </Field>
          <Field>
            <InfoLabel>Nodes</InfoLabel>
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

        <Field>
          <InfoLabel>RAM per Node</InfoLabel>
          <StepSlider
            label="RAM per Node"
            steps={ram}
            value={s.ram}
            onChange={(v) => set({ ram: v })}
            marks={ram}
          />
        </Field>

        <Field>
          <InfoLabel>{aws ? "vCPU & GPU per Node" : "vCPU per Node"}</InfoLabel>
          <div
            role="radiogroup"
            aria-label={aws ? "vCPU & GPU per Node" : "vCPU per Node"}
            className="grid grid-cols-3 gap-3 @max-[36rem]:grid-cols-1"
          >
            <Choice
              checked={s.vcpu === "base"}
              onSelect={() => set({ vcpu: "base" })}
            >
              <span className="font-medium">{base} vCPU</span>
              <span className="text-xs text-muted-foreground">
                {vcpuOptions.base}
              </span>
            </Choice>
            <Choice
              checked={s.vcpu === "more"}
              disabled={!more}
              onSelect={() => set({ vcpu: "more" })}
            >
              <span className="font-medium">
                {more ? `${base * 2} vCPU` : "More vCPU"}
              </span>
              <span className="text-xs text-muted-foreground">
                {more ? vcpuOptions.more : vcpuOptions.base}
              </span>
              {!more && (
                <span className="text-xs">
                  Requires at least {vcpuOptions.moreFrom} GiB RAM per node
                </span>
              )}
            </Choice>
            {aws && (
              <Choice
                checked={s.vcpu === "gpu"}
                disabled={!gpu}
                onSelect={() => set({ vcpu: "gpu" })}
              >
                <span className="font-medium">
                  {gpu ? `${base * 2} vCPU + GPU` : "More vCPU + GPU"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {vcpuOptions.gpu}
                </span>
                {!gpu && (
                  <span className="text-xs">
                    Requires at least {vcpuOptions.gpuFrom} GiB RAM per node
                  </span>
                )}
              </Choice>
            )}
          </div>
        </Field>

        <Field>
          <InfoLabel>Disk Space per Node</InfoLabel>
          <StepSlider
            label="Disk Space per Node"
            steps={disk}
            value={s.disk}
            onChange={(v) => set({ disk: v })}
            marks={[disk[0]!, diskMaxGib]}
          />
        </Field>

        {aws && (
          <Field>
            <FieldLabel>Disk Speed</FieldLabel>
            <div
              role="radiogroup"
              aria-label="Disk Speed"
              className="grid grid-cols-3 gap-3 @max-[36rem]:grid-cols-1"
            >
              {diskTiers.map((tier) => (
                <Choice
                  key={tier.value}
                  checked={s.tier === tier.value}
                  onSelect={() => set({ tier: tier.value })}
                >
                  <span className="font-medium">{tier.value}</span>
                  <span className="text-xs text-muted-foreground">
                    {tier.description}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tier.speed}
                  </span>
                </Choice>
              ))}
            </div>
          </Field>
        )}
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
  const plan = plans.find((p) => p.value === s.plan)!
  const Icon = icons[plan.icon]!
  const hybrid = s.provider === "hybrid"
  const regionRow: [string, React.ReactNode] = [
    "Region",
    <span key="region" className="flex items-center gap-1.5">
      <CloudLogo provider={s.provider as Exclude<Provider, "hybrid">} alt="" />
      {s.region}
    </span>,
  ]
  const rows: [string, React.ReactNode][] =
    s.plan === "serverless"
      ? [
          [
            "Region",
            serverlessRegions.find((r) => r.code === s.space)?.label ?? "",
          ],
        ]
      : s.plan === "free"
        ? [
            regionRow,
            ["Nodes", "1"],
            ["High Availability", "No"],
            ["RAM", gib(freeCluster.ram)],
            ["vCPUs", `${freeCluster.vcpu} vCPU`],
            ["Disk Space", gib(freeCluster.disk)],
          ]
        : [
            ...(hybrid ? [] : [regionRow]),
            ["Nodes", s.nodes],
            ["High Availability", s.ha ? "Yes" : "No"],
            ["RAM", gib(s.ram)],
            ["vCPUs", vcpuLabel(s)],
            [
              s.provider === "aws" ? `Disk Space (${s.tier})` : "Disk Space",
              gib(s.disk),
            ],
          ]
  const title = s.plan === "dedicated" && hybrid ? "Hybrid Cluster" : plan.title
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
          <Icon aria-hidden className="size-3.5" />
        </span>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <dl className="flex flex-col gap-3 text-sm">
          {rows.map(([term, value]) => (
            <div key={term} className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        {s.plan === "serverless" && (
          <p className="text-sm text-muted-foreground">{serverlessNote}</p>
        )}
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={onCreate} disabled={!s.name.trim()}>
          {s.plan === "serverless" ? "Create Space" : "Create Cluster"}
        </Button>
      </CardFooter>
    </Card>
  )
}

export function CreateClusterScreen() {
  const { route, go } = useProduct()
  const from = route.screen === "create-cluster" ? route : undefined
  const [s, setS] = React.useState<Settings>(() =>
    fit({
      ...start,
      plan: from?.plan ?? start.plan,
      ...(from?.provider === "hybrid"
        ? { provider: "hybrid" as const, region: hybridEnvironment.name }
        : {}),
    })
  )
  const set = (patch: Partial<Settings>) =>
    setS((prev) => {
      const next = { ...prev, ...patch }
      // A Free Cluster can't run on Hybrid Cloud: back to the first provider.
      if (next.plan === "free" && next.provider === "hybrid")
        Object.assign(next, {
          provider: "aws",
          region: regions.aws[0]!.options[0]!.code,
        })
      return fit(next)
    })
  const back = () =>
    go({
      screen: s.plan === "serverless" ? "serverless-spaces" : "clusters",
    })
  return (
    <div className="flex flex-col gap-6 px-8 pt-6 pb-12 @max-[36rem]:px-4">
      <div className="mx-auto flex w-full max-w-[60rem] flex-col gap-5">
        <h1 className="text-2xl font-semibold">{createTitles[s.plan]}</h1>
        <div className="flex items-start gap-5 @max-[48rem]:flex-col">
          <div className="flex min-w-0 flex-1 flex-col gap-5 @max-[48rem]:w-full">
            <PlanPicker s={s} set={set} />
            <DetailsCard s={s} set={set} />
            {s.plan !== "serverless" && <ProviderCard s={s} set={set} />}
            {s.plan === "dedicated" && <SettingsCard s={s} set={set} />}
          </div>
          <div className="sticky top-6 self-start @max-[48rem]:static @max-[48rem]:w-full">
            <SummaryCard s={s} onCancel={back} onCreate={back} />
          </div>
        </div>
      </div>
    </div>
  )
}
