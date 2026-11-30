"use client"

import type * as React from "react"
import { Crown, Info, Rocket } from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@qdrant/design-system/components/ui/field"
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
import { Separator } from "@qdrant/design-system/components/ui/separator"
import { Slider } from "@qdrant/design-system/components/ui/slider"
import { Switch } from "@qdrant/design-system/components/ui/switch"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@qdrant/design-system/components/ui/toggle-group"
import { cn } from "@qdrant/design-system/lib/utils"

import { CloudLogo } from "../lib/cloud-logo"
import { BrowserWindow } from "./browser-window"
import { AccountBar, indigoText, selectedTint } from "./console-parts"

// The Console creating a dedicated cluster (Cloud page hero; design lead, 2026-11-27), rebuilt from the design
// system's components the way the site's screenshot shows it (qdrant-cloud.png): the whole app in a browser window,
// the account bar across the top, the cluster's settings on the left and its summary on the right, fading into the
// page. The labels are the screenshot's; where it shows a placeholder (a bare "GiB", "Helper text") the values are
// examples in the units /documentation/cloud/create-cluster/ uses, and the disk tiers are the docs' (Cost-Optimized,
// the default, Balanced and Performance). No prices: the page names none.

const ramSteps = ["2", "4", "8", "16", "32", "64", "128"]
const tiers = ["Cost-Optimized", "Balanced", "Performance"]

const summary: [string, React.ReactNode][] = [
  [
    "Region",
    <span key="region" className="flex items-center gap-1.5">
      <CloudLogo provider="aws" alt="" className="size-4" />
      us-east-1
    </span>,
  ],
  ["Nodes", "3"],
  ["High Availability", "Yes"],
  ["Multi AZ", "No"],
  ["RAM", "8 GiB"],
  ["vCPUs", "2 vCPU"],
  ["GPU", "None"],
  ["Disk Speed", "Cost-Optimized"],
]

function Label({ children }: { children: React.ReactNode }) {
  return (
    <FieldLabel>
      {children}
      <Info aria-hidden className="size-3.5 text-muted-foreground" />
    </FieldLabel>
  )
}

// The selected option: an indigo border over the 16% tint (visuals/console.tsx).
const pressed = cn(
  "text-muted-foreground aria-pressed:text-foreground",
  "aria-pressed:border-(--qd-color-indigo-400) aria-pressed:bg-(--qd-color-indigo-400)/16 light:aria-pressed:border-(--qd-color-indigo-600) light:aria-pressed:bg-(--qd-color-indigo-600)/10"
)

function SettingsCard() {
  return (
    <Card className="min-w-0 flex-1">
      <CardHeader>
        <CardTitle className="text-base">Cluster Settings</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-6">
          <Field>
            <Label>High Availability</Label>
            <FieldDescription>Create a highly available Qdrant Cluster</FieldDescription>
            <div className="flex items-center gap-2 pt-1">
              <Switch defaultChecked />
              <span className="text-sm text-muted-foreground">
                Qdrant Cluster with zero-downtime upgrades.
              </span>
            </div>
          </Field>
          <Field>
            <Label>Nodes</Label>
            <FieldDescription>Choose the number of Nodes</FieldDescription>
            <Select items={[{ label: "3", value: "3" }]} defaultValue="3">
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
            </Select>
          </Field>
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-6">
          <Field>
            <Label>RAM</Label>
            <FieldDescription>Set RAM per Node, in GiB</FieldDescription>
            <Slider defaultValue={[2]} min={0} max={6} step={1} className="pt-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              {ramSteps.map((step) => (
                <span key={step}>{step}</span>
              ))}
            </div>
          </Field>
          <Field>
            <Label>vCPU</Label>
            <FieldDescription>
              Select the number of virtual CPUs per Node
            </FieldDescription>
            <ToggleGroup
              variant="outline"
              defaultValue={["2"]}
              className="grid w-full grid-cols-2"
            >
              <ToggleGroupItem value="2" className={pressed}>
                2 vCPU
              </ToggleGroupItem>
              <ToggleGroupItem value="4" className={pressed}>
                4 vCPU
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>
        </div>

        <Separator />

        <div className="grid grid-cols-[minmax(0,1fr)_10rem] items-start gap-6">
          <Field>
            <Label>Disk Space</Label>
            <FieldDescription>
              Allow more data, Backups, and Hybrid mode storage
            </FieldDescription>
            <Slider defaultValue={[0]} min={0} max={16} step={1} className="pt-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 GiB</span>
              <span>16 TB</span>
            </div>
          </Field>
          <Field className="pt-6">
            <InputGroup>
              <InputGroupInput defaultValue="0" />
              <InputGroupAddon align="inline-end">GiB</InputGroupAddon>
            </InputGroup>
            <FieldDescription className="text-xs">Additional disk</FieldDescription>
          </Field>
        </div>

        <Separator />

        <Field>
          <Label>Disk Speed</Label>
          <FieldDescription>
            Faster disks speed up search, indexing, and startup
          </FieldDescription>
          <div className="grid grid-cols-3 gap-3">
            {tiers.map((tier, i) => (
              <div
                key={tier}
                className={cn(
                  "flex h-16 flex-col justify-center gap-0.5 rounded-lg border px-3 text-sm",
                  i === 0 ? cn(selectedTint, "text-foreground") : "text-muted-foreground"
                )}
              >
                <span className="font-medium">{tier}</span>
                {i === 0 && <span className="text-xs text-muted-foreground">Default</span>}
              </div>
            ))}
          </div>
        </Field>
      </CardContent>
    </Card>
  )
}

function SummaryCard() {
  return (
    <Card className="w-72 shrink-0 self-start">
      <CardHeader className="flex flex-row items-center gap-2 border-b">
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-md bg-(--qd-color-indigo-400)/12 light:bg-(--qd-color-indigo-600)/10",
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
        <Button variant="outline" size="sm">
          Cancel
        </Button>
        <Button size="sm">Create Cluster</Button>
      </CardFooter>
    </Card>
  )
}

export function ConsoleClusterSettings({ className }: { className?: string }) {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: creating a dedicated cluster, with its settings (high availability, nodes, RAM, vCPU, disk space and disk speed) and its summary"
      width={1200}
      height={700}
      maxWidth={1000}
      className={className}
    >
      <div className="flex h-full flex-col">
        <AccountBar className="h-14 px-5" />
        <div className="mx-auto flex w-full max-w-[57rem] gap-5 pt-8">
          <SettingsCard />
          <SummaryCard />
        </div>
      </div>
    </BrowserWindow>
  )
}
