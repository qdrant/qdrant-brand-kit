"use client"

import * as React from "react"
import { Calendar, Info, X } from "lucide-react"

import {
  Alert,
  AlertDescription,
} from "@qdrant/design-system/components/ui/alert"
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
  backupFrequencies,
  backupRetention,
  backupStartTime,
  clusters,
} from "../content/console"
import { SelectContent } from "../lib/select"

// "Set up Backup Schedule" (the Resilience page's Figma, 20034:36655): a dialog, its info alert in blue (the
// Figma's #0C2029 tint with #B8E7FB text and a #29B6F6 icon; light: 800 text on 50, the icon at 600). The
// retention checks its range, as the field's helper text says.

export function BackupScheduleCard({ onClose }: { onClose?: () => void }) {
  const [cluster, setCluster] = React.useState<string | null>(null)
  const [retention, setRetention] = React.useState(backupRetention)
  const days = Number(retention)
  const invalid =
    retention !== "" && (!Number.isInteger(days) || days < 1 || days > 365)
  const clusterItems = [
    { value: null, label: "Select cluster" },
    ...clusters.map((c) => ({ value: c.name, label: c.name })),
  ]
  return (
    <Card className="w-128 max-w-full">
      <CardHeader>
        <CardTitle>Set up Backup Schedule</CardTitle>
        <CardDescription>
          Setting a backup schedule will enable backups for your cluster.
          Scheduled backups are retained for 1 year.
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
        <Alert className="border-transparent bg-(--qd-color-blue-950) text-(--qd-color-blue-400) light:bg-(--qd-color-blue-50) light:text-(--qd-color-blue-600)">
          <Info aria-hidden />
          <AlertDescription className="text-(--qd-color-blue-200) light:text-(--qd-color-blue-800)">
            Scheduling backups will cause additional charges to your account
            that depend on the cloud provider and region.{" "}
            <a className="underline underline-offset-4">Learn more</a>
          </AlertDescription>
        </Alert>
        <div className="grid grid-cols-2 gap-x-2 gap-y-3 @max-[36rem]:grid-cols-1">
          <Field>
            <FieldLabel htmlFor="backup-name">Backup Name</FieldLabel>
            <Input id="backup-name" placeholder="Name" />
          </Field>
          <Field>
            <FieldLabel>Cluster</FieldLabel>
            <Select
              items={clusterItems}
              value={cluster}
              onValueChange={(v) => setCluster(v as string | null)}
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
          <Field>
            <FieldLabel>Frequency</FieldLabel>
            <Select
              items={backupFrequencies}
              defaultValue={backupFrequencies[0]!.value}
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
          <Field>
            <FieldLabel htmlFor="backup-start">Start Time</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="backup-start"
                defaultValue={backupStartTime}
              />
              <InputGroupAddon align="inline-end">
                <Calendar aria-hidden />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field
            className="col-span-2 @max-[36rem]:col-span-1"
            data-invalid={invalid || undefined}
          >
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
              <FieldError>
                Retention period must be between 1 and 365 days.
              </FieldError>
            ) : (
              <FieldDescription>
                Retention period must be between 1 and 365 days.
              </FieldDescription>
            )}
          </Field>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={!cluster || invalid || !retention} onClick={onClose}>
          Set Backup Schedule
        </Button>
      </CardFooter>
    </Card>
  )
}
