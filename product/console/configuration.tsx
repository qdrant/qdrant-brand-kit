"use client"

import * as React from "react"
import { ExternalLink, Plus, TriangleAlert, X } from "lucide-react"

import {
  Alert,
  AlertDescription,
} from "@qdrant/design-system/components/ui/alert"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@qdrant/design-system/components/ui/card"
import { Checkbox } from "@qdrant/design-system/components/ui/checkbox"
import { Field, FieldLabel } from "@qdrant/design-system/components/ui/field"
import { Input } from "@qdrant/design-system/components/ui/input"
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@qdrant/design-system/components/ui/select"
import { Separator } from "@qdrant/design-system/components/ui/separator"
import { Switch } from "@qdrant/design-system/components/ui/switch"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  auditRotations,
  configurationDefaults,
  configurationHelp as help,
  rebalanceStrategies,
  restartModes,
} from "../content/console"
import { indigoText, InfoLabel } from "../lib/parts"
import { SelectContent } from "../lib/select"

// A cluster's Configuration tab, as the live Console shows it (2026-11-30): Database Configuration (Collection
// Defaults, Advanced Optimizations, Audit Logging) and Cluster Configuration (Client IP Restrictions, Restart Mode,
// Shard Rebalance Strategy), each with its help beside it and its own Save and Discard Changes. Save and Discard
// light up once a field changes; Save keeps the change, Discard puts the last saved values back.

// A row: the fields on the left, their help on the right (under them on a narrow screen).
function Row({
  title,
  help,
  children,
}: {
  title?: React.ReactNode
  help?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_--spacing(72)] items-start gap-x-10 gap-y-2 @max-[48rem]:grid-cols-1">
      <div className="flex min-w-0 flex-col gap-3">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
      {help && <p className="pt-1 text-xs text-muted-foreground">{help}</p>}
    </div>
  )
}

// The help's closing "documentation" as a link, as in the Console.
function DocsHelp({ text }: { text: string }) {
  const [before] = text.split("documentation")
  return (
    <>
      {before}
      <span className={cn("inline-flex items-center gap-0.5", indigoText)}>
        documentation
        <ExternalLink aria-hidden className="size-3" />
      </span>
      .
    </>
  )
}

function SelectField({
  label,
  options,
  value,
  onChange,
  disabled,
  info,
  bare,
}: {
  // Bare: the row's title names it, so the field shows no label of its own.
  bare?: boolean
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  info?: boolean
}) {
  const items = options.map((o) => ({ value: o, label: o }))
  return (
    <Field data-disabled={disabled || undefined}>
      {bare ? null : info ? (
        <InfoLabel>{label}</InfoLabel>
      ) : (
        <FieldLabel>{label}</FieldLabel>
      )}
      <Select
        items={items}
        value={value}
        onValueChange={(v) => v && onChange(v as string)}
        disabled={disabled}
      >
        <SelectTrigger className="w-full" aria-label={label}>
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
    </Field>
  )
}

// A card's settings with their saved copy, for Save and Discard Changes.
function useSaved<T>(start: T) {
  const [saved, setSaved] = React.useState(start)
  const [value, setValue] = React.useState(start)
  const dirty = JSON.stringify(saved) !== JSON.stringify(value)
  return {
    value,
    set: (patch: Partial<T>) => setValue((v) => ({ ...v, ...patch })),
    dirty,
    save: () => setSaved(value),
    discard: () => setValue(saved),
  }
}

function Actions({
  dirty,
  onSave,
  onDiscard,
}: {
  dirty: boolean
  onSave: () => void
  onDiscard: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" disabled={!dirty} onClick={onSave}>
        Save
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive"
        onClick={onDiscard}
      >
        Discard Changes
      </Button>
    </div>
  )
}

function DatabaseConfiguration() {
  const db = useSaved({
    replication: configurationDefaults.replicationFactor,
    consistency: "",
    onDisk: false,
    cpuBudget: "",
    audit: false,
    rotation: auditRotations[0]!,
    maxLogFiles: configurationDefaults.maxLogFiles,
  })
  const v = db.value
  const digits = (s: string) => s.replace(/\D/g, "")
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Database Configuration</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Row title="Collection Defaults" help={help.collectionDefaults}>
          <div className="grid grid-cols-[1fr_1fr_auto] items-start gap-3 @max-[36rem]:grid-cols-1">
            <Field>
              <InfoLabel htmlFor="config-replication">
                Replication Factor
              </InfoLabel>
              <Input
                id="config-replication"
                inputMode="numeric"
                value={v.replication}
                onChange={(e) =>
                  db.set({ replication: digits(e.target.value) })
                }
              />
            </Field>
            <Field>
              <InfoLabel htmlFor="config-consistency">
                Write Consistency Factor
              </InfoLabel>
              <Input
                id="config-consistency"
                inputMode="numeric"
                value={v.consistency}
                onChange={(e) =>
                  db.set({ consistency: digits(e.target.value) })
                }
              />
            </Field>
            <Field>
              <InfoLabel>On Disk</InfoLabel>
              <Field orientation="horizontal" className="h-9">
                <Checkbox
                  id="config-on-disk"
                  checked={v.onDisk}
                  onCheckedChange={(c) => db.set({ onDisk: c === true })}
                />
                <FieldLabel htmlFor="config-on-disk" className="font-normal">
                  Active
                </FieldLabel>
              </Field>
            </Field>
          </div>
        </Row>

        <Row title="Advanced Optimizations" help={help.advanced}>
          <Field className="max-w-64">
            <InfoLabel htmlFor="config-cpu-budget">
              Optimizer CPU Budget
            </InfoLabel>
            <Input
              id="config-cpu-budget"
              inputMode="numeric"
              value={v.cpuBudget}
              onChange={(e) => db.set({ cpuBudget: digits(e.target.value) })}
            />
          </Field>
        </Row>

        <Row
          title={
            <span className="flex items-center gap-2">
              Audit Logging
              <Switch
                size="sm"
                checked={v.audit}
                onCheckedChange={(audit) => db.set({ audit })}
                aria-label="Audit Logging"
              />
            </span>
          }
          help={help.auditLogging}
        >
          <div className="grid grid-cols-2 gap-3 @max-[36rem]:grid-cols-1">
            <SelectField
              label="Rotation"
              options={auditRotations}
              value={v.rotation}
              onChange={(rotation) => db.set({ rotation })}
              disabled={!v.audit}
              info
            />
            <Field data-disabled={!v.audit || undefined}>
              <InfoLabel htmlFor="config-max-logs">Max Log Files</InfoLabel>
              <Input
                id="config-max-logs"
                inputMode="numeric"
                disabled={!v.audit}
                value={v.maxLogFiles}
                onChange={(e) =>
                  db.set({ maxLogFiles: digits(e.target.value) })
                }
              />
            </Field>
          </div>
        </Row>

        <Alert className="border-transparent bg-(--qd-color-orange-500)/12 text-(--qd-color-orange-400) light:bg-(--qd-color-orange-50) light:text-(--qd-color-orange-600)">
          <TriangleAlert aria-hidden />
          <AlertDescription className="text-foreground">
            {help.restart}
          </AlertDescription>
        </Alert>
        <Actions dirty={db.dirty} onSave={db.save} onDiscard={db.discard} />
      </CardContent>
    </Card>
  )
}

function ClusterConfiguration() {
  const cluster = useSaved({
    cidrs: configurationDefaults.cidrs,
    restart: restartModes[0]!,
    rebalance: "By Count and Size",
  })
  const v = cluster.value
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Cluster Configuration</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Row title="Client IP Restrictions" help={help.ipRestrictions}>
          {v.cidrs.map((cidr, i) => (
            <div key={i} className="flex max-w-80 items-center gap-2">
              <Input
                aria-label={`CIDR ${i + 1}`}
                // A new row takes the cursor, so the CIDR can be typed at once.
                autoFocus={cidr === "" && i === v.cidrs.length - 1}
                value={cidr}
                onChange={(e) =>
                  cluster.set({
                    cidrs: v.cidrs.map((c, j) =>
                      j === i ? e.target.value : c
                    ),
                  })
                }
              />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove CIDR ${i + 1}`}
                onClick={() =>
                  cluster.set({ cidrs: v.cidrs.filter((_, j) => j !== i) })
                }
              >
                <X />
              </Button>
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className={cn("self-start", indigoText)}
            onClick={() => cluster.set({ cidrs: [...v.cidrs, ""] })}
          >
            <Plus aria-hidden />
            Add CIDR
          </Button>
        </Row>
        <Separator />
        <Row title="Restart Mode" help={<DocsHelp text={help.restartMode} />}>
          <SelectField
            label="Restart Mode"
            bare
            options={restartModes}
            value={v.restart}
            onChange={(restart) => cluster.set({ restart })}
          />
        </Row>
        <Row
          title="Shard Rebalance Strategy"
          help={<DocsHelp text={help.rebalance} />}
        >
          <SelectField
            label="Shard Rebalance Strategy"
            bare
            options={rebalanceStrategies}
            value={v.rebalance}
            onChange={(rebalance) => cluster.set({ rebalance })}
          />
        </Row>
        <Actions
          dirty={cluster.dirty}
          onSave={cluster.save}
          onDiscard={cluster.discard}
        />
      </CardContent>
    </Card>
  )
}

export function ConfigurationTab() {
  return (
    <div className="flex flex-col gap-4 pt-2">
      <DatabaseConfiguration />
      <ClusterConfiguration />
    </div>
  )
}
