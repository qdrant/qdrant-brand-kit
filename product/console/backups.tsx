"use client"

import * as React from "react"
import { Ellipsis, Plus, X } from "lucide-react"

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
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@qdrant/design-system/components/ui/field"
import { Input } from "@qdrant/design-system/components/ui/input"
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
  availableBackups,
  backupFrequencies,
  backupName,
  backupNameHelp,
  backupRetention,
  backupSchedule,
  backupStartTime,
  type Cluster,
  clusters,
} from "../content/console"
import { StatusBadge, Tag } from "../lib/parts"
import { SelectContent } from "../lib/select"
import { ProductDialog } from "./api-keys"
import { ProviderMark } from "./clusters"

// Backups in the Console, as the live app shows them (2026-11-30). "Set up Backup Schedule": from the Backups
// page it asks for the cluster; from a cluster's Backups tab it names where the backup is stored instead. The
// retention checks its range, and the note under it counts the backups the schedule keeps. Backup Pricing is left
// out, as the site names no prices. A cluster's Backups tab: Schedules, Available Backups and Restores.

// How many backups a frequency keeps over the retention, in days.
const perDay: Record<string, number> = {
  "30m": 48,
  hourly: 24,
  daily: 1,
  weekly: 1 / 7,
  monthly: 1 / 30,
}

export function BackupScheduleCard({
  cluster,
  onClose,
}: {
  // The cluster whose Backups tab opened the dialog; without one, the dialog asks for it.
  cluster?: Cluster
  onClose?: () => void
}) {
  const [picked, setPicked] = React.useState<string | null>(null)
  const [frequency, setFrequency] = React.useState("daily")
  const [retention, setRetention] = React.useState(backupRetention)
  const days = Number(retention)
  const invalid =
    retention !== "" && (!Number.isInteger(days) || days < 1 || days > 365)
  const kept = Math.max(1, Math.ceil(days * (perDay[frequency] ?? 1)))
  const clusterItems = [
    { value: null, label: "Select a cluster" },
    ...clusters.map((c) => ({ value: c.name, label: c.name })),
  ]
  return (
    <Card className="w-128 max-w-full">
      <CardHeader>
        <CardTitle>Set up Backup Schedule</CardTitle>
        <CardDescription>
          Setting a backup schedule will enable backups for your cluster.
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            onClick={onClose}
          >
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="backup-name">Backup Name</FieldLabel>
          <Input id="backup-name" defaultValue={backupName} />
          <FieldDescription>{backupNameHelp}</FieldDescription>
        </Field>
        {cluster ? (
          <p className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            This backup is stored in
            <ProviderMark provider={cluster.provider} className="size-4" />
            <span>
              <span className="text-foreground">{cluster.region}</span>, the
              same region as{" "}
              <span className="font-semibold text-foreground">
                {cluster.name}
              </span>
              .
            </span>
          </p>
        ) : (
          <Field>
            <FieldLabel>Cluster</FieldLabel>
            <Select
              items={clusterItems}
              value={picked}
              onValueChange={(v) => setPicked(v as string | null)}
            >
              <SelectTrigger className="w-full" aria-label="Cluster">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {clusters.map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
        <Field>
          <FieldLabel>Frequency</FieldLabel>
          <Select
            items={backupFrequencies}
            value={frequency}
            onValueChange={(v) => v && setFrequency(v as string)}
          >
            <SelectTrigger className="w-full" aria-label="Frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {backupFrequencies.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3 @max-[36rem]:grid-cols-1">
          <Field>
            <FieldLabel htmlFor="backup-start">Start Time</FieldLabel>
            <Input id="backup-start" defaultValue={backupStartTime} />
          </Field>
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="backup-retention">
              Days of Retention
            </FieldLabel>
            <Input
              id="backup-retention"
              inputMode="numeric"
              aria-invalid={invalid || undefined}
              value={retention}
              onChange={(e) => setRetention(e.target.value.replace(/\D/g, ""))}
            />
            {invalid ? (
              <FieldError>Must be a number between 1 and 365</FieldError>
            ) : (
              <FieldDescription>
                Must be a number between 1 and 365
              </FieldDescription>
            )}
          </Field>
        </div>
        {!invalid && retention && (
          <p className="text-sm text-muted-foreground">
            With this schedule and retention period, {kept}{" "}
            {kept === 1 ? "backup" : "backups"} will exist at the same time.
          </p>
        )}
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button size="sm" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          size="sm"
          disabled={(!cluster && !picked) || invalid || !retention}
          onClick={onClose}
        >
          Set Backup Schedule
        </Button>
      </CardFooter>
    </Card>
  )
}

function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card className="gap-0 py-0">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <p className="text-lg font-semibold">{title}</p>
        {action}
      </div>
      {children}
    </Card>
  )
}

const Where = ({ cluster }: { cluster: Cluster }) => (
  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
    <ProviderMark provider={cluster.provider} className="size-4" />
    {cluster.region}
  </span>
)

// A cluster's Backups tab: its schedule, the backups it has made, and its restores.
export function BackupsTab({ cluster }: { cluster: Cluster }) {
  const [open, setOpen] = React.useState(false)
  const short = cluster.id.split("-")[0]
  return (
    <div className="flex flex-col gap-4 pt-2">
      <Section
        title="Schedules"
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus aria-hidden />
            Create Schedule
          </Button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow className="text-xs uppercase hover:bg-transparent">
              <TableHead className="px-4">Backup</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Retention</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Backup</TableHead>
              <TableHead>Next Backup</TableHead>
              <TableHead className="pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="px-4">
                <div className="flex flex-col gap-1">
                  <span>-</span>
                  <Where cluster={cluster} />
                </div>
              </TableCell>
              <TableCell>{backupSchedule.schedule}</TableCell>
              <TableCell>{backupSchedule.retention}</TableCell>
              <TableCell>
                <StatusBadge>{backupSchedule.status}</StatusBadge>
              </TableCell>
              <TableCell>{backupSchedule.last}</TableCell>
              <TableCell>{backupSchedule.next}</TableCell>
              <TableCell className="pr-4 text-right">
                <Button variant="ghost" size="icon-xs" aria-label="Actions">
                  <Ellipsis />
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Section>

      <Section
        title="Available Backups"
        action={
          <Button size="sm">
            <Plus aria-hidden />
            Create Manual Backup
          </Button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow className="text-xs uppercase hover:bg-transparent">
              <TableHead className="px-4">Backup</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Size</TableHead>
              <TableHead className="pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {availableBackups.map((b, i) => (
              <TableRow key={b.date}>
                <TableCell className="px-4">
                  <div className="flex max-w-72 flex-col gap-1">
                    <span className="truncate">
                      qdrant-{cluster.id}-{short}-snapshot-
                      {1795996800 - i * 86400}
                    </span>
                    <Where cluster={cluster} />
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge>Succeeded</StatusBadge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{b.date}, 12:00 AM (UTC)</span>
                    <span className="text-xs text-muted-foreground">
                      Kept {backupSchedule.retention}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Tag>Scheduled</Tag>
                </TableCell>
                <TableCell>{b.size}</TableCell>
                <TableCell className="pr-4 text-right">
                  <Button variant="ghost" size="icon-xs" aria-label="Actions">
                    <Ellipsis />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section title="Restores">
        <div className="flex flex-col items-center gap-1 px-4 py-10 text-center">
          <p className="font-medium">No restores available</p>
          <p className="text-sm text-muted-foreground">
            Your cluster has not been restored from a backup yet.
          </p>
        </div>
      </Section>

      {open && (
        <ProductDialog onClose={() => setOpen(false)} className="max-w-lg">
          <BackupScheduleCard
            cluster={cluster}
            onClose={() => setOpen(false)}
          />
        </ProductDialog>
      )}
    </div>
  )
}
