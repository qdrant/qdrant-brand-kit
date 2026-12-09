"use client"

import * as React from "react"
import {
  Copy,
  Download,
  Ellipsis,
  Info,
  Plus,
  Shield,
  TriangleAlert,
  X,
} from "lucide-react"

import {
  Alert,
  AlertDescription,
} from "@qdrant/design-system/components/ui/alert"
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
  Field,
  FieldDescription,
  FieldLabel,
} from "@qdrant/design-system/components/ui/field"
import { Input } from "@qdrant/design-system/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@qdrant/design-system/components/ui/input-group"
import { Label } from "@qdrant/design-system/components/ui/label"
import {
  RadioGroup,
  RadioGroupItem,
} from "@qdrant/design-system/components/ui/radio-group"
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
  ToggleGroup,
  ToggleGroupItem,
} from "@qdrant/design-system/components/ui/toggle-group"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  account,
  apiKeyCollections,
  type Cluster,
  endpointOf,
} from "../content/console"
import { InfoLabel, pressed, StatusBadge, Tag } from "../lib/parts"
import { SelectContent } from "../lib/select"

// A cluster's Database API keys, as the live Console shows them (2026-11-30): "Manage API Keys to Access Your
// Database Cluster" over the keys (Name with its ID, API Key masked, Status, Valid Until, Access, Created By and
// Actions), Create, then "Create API Key" (Name, Days until expiration, Access Control: Global Access with its
// Allowed Operations, or Collection Access with its collections, each added in "Add Collection"). "API Key
// Created" comes from the docs (/documentation/cloud/authentication/, api-key.png). The dialogs open inside the
// app, over the screen, so they stay in a browser window.

type Grant = { collection: string; write: boolean }

type Key = {
  name: string
  id: string
  // The key's last characters; the rest is masked.
  tail: string
  status: "ACTIVE" | "EXPIRED"
  validUntil: string
  // Global Access: manage (read, write and manage) or read-only. Collection Access: its collections.
  manage: boolean
  grants?: Grant[]
}

const startKeys: Key[] = [
  {
    name: "production-app",
    id: "6a3f9c2e-1b4d-4e8a-9c7f-2d5b8e1a4c90",
    tail: "kQ7xP_rT",
    status: "ACTIVE",
    validUntil: "Jan 31, 2027, 12:00 AM (UTC)",
    manage: true,
  },
  {
    name: "search-frontend",
    id: "d4e7b1a9-3c6f-4b2e-8a5d-9f1c3e7b5a28",
    tail: "Zm2vL_eN",
    status: "ACTIVE",
    validUntil: "-",
    manage: false,
  },
  {
    name: "star-charts-reader",
    id: "8b2d6f0a-4c8e-4a1b-9e3d-5f7a9c1e3b64",
    tail: "Rt8yU_kD",
    status: "EXPIRED",
    validUntil: "May 8, 2026, 6:13 AM (UTC)",
    manage: false,
    grants: [{ collection: "star_charts", write: false }],
  },
]

// The Access column: MANAGE CLUSTER or READ CLUSTER for Global Access (live), and per collection READ and its name
// (live); a read and write collection reads WRITE and its name.
const accessTags = (key: Key) =>
  key.grants
    ? key.grants.map((g) => `${g.write ? "WRITE" : "READ"} ${g.collection}`)
    : [key.manage ? "MANAGE CLUSTER" : "READ CLUSTER"]

// Valid Until for a key made today (the example's today: 30 Nov 2026), in the table's format.
const validFor = (days: string) =>
  days
    ? new Date(
        Date.UTC(2026, 10, 30) + Number(days) * 864e5
      ).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }) + ", 12:00 AM (UTC)"
    : "-"

// A dialog inside the product: the screen dims, the dialog sits over it. Esc closes it.
export function ProductDialog({
  onClose,
  className,
  children,
}: {
  onClose: () => void
  className?: string
  children: React.ReactNode
}) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])
  return (
    <div
      className="absolute inset-0 z-30 flex items-start justify-center overflow-auto bg-background/70 p-10 backdrop-blur-[2px] @max-[36rem]:p-3"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal className={cn("w-full", className)}>
        {children}
      </div>
    </div>
  )
}

// "Add Collection": a collection and what the key may do in it.
function AddCollectionCard({
  onDiscard,
  onAdd,
}: {
  onDiscard: () => void
  onAdd: (grant: Grant) => void
}) {
  const [collection, setCollection] = React.useState<string | null>(null)
  const [write, setWrite] = React.useState(true)
  const items = apiKeyCollections.map((c) => ({ value: c, label: c }))
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Add Collection</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field>
          <FieldLabel>Collection</FieldLabel>
          <Select
            items={[{ value: null, label: "Select a collection" }, ...items]}
            value={collection}
            onValueChange={(v) => setCollection(v as string | null)}
          >
            <SelectTrigger className="w-full" aria-label="Collection">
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
        <Field>
          <Label className="text-muted-foreground">Allowed operations</Label>
          <RadioGroup
            value={write ? "write" : "read"}
            onValueChange={(v) => setWrite(v === "write")}
          >
            <Field orientation="horizontal">
              <RadioGroupItem id="grant-write" value="write" />
              <FieldLabel htmlFor="grant-write" className="font-normal">
                Read &amp; Write Operations
              </FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem id="grant-read" value="read" />
              <FieldLabel htmlFor="grant-read" className="font-normal">
                Read-only Operations
              </FieldLabel>
            </Field>
          </RadioGroup>
        </Field>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={onDiscard}
        >
          Discard
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!collection}
          onClick={() => collection && onAdd({ collection, write })}
        >
          Add
        </Button>
      </CardFooter>
    </Card>
  )
}

export function CreateApiKeyCard({
  onDiscard,
  onCreate,
}: {
  onDiscard?: () => void
  onCreate?: (key: Key) => void
}) {
  const [name, setName] = React.useState("api-key")
  const [days, setDays] = React.useState("")
  const [global, setGlobal] = React.useState(true)
  const [manage, setManage] = React.useState(true)
  const [grants, setGrants] = React.useState<Grant[]>([])
  const [adding, setAdding] = React.useState(false)
  const ready = name.trim() && (global || grants.length > 0)
  return (
    <Card className="relative w-full max-w-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Shield aria-hidden className="size-5" />
          Create API Key
        </CardTitle>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            onClick={onDiscard}
          >
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid min-h-56 grid-cols-2 gap-8 @max-[48rem]:grid-cols-1">
        <div className="flex flex-col gap-6">
          <Field>
            <FieldLabel htmlFor="api-key-name">Name</FieldLabel>
            <Input
              id="api-key-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="api-key-days">
              Days until expiration
            </FieldLabel>
            <Input
              id="api-key-days"
              inputMode="numeric"
              value={days}
              onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))}
            />
            <FieldDescription>
              Keep empty to disable expiration
            </FieldDescription>
          </Field>
        </div>
        <div className="flex flex-col gap-6">
          <Field>
            <InfoLabel>Access Control</InfoLabel>
            <ToggleGroup
              variant="outline"
              value={[global ? "global" : "collection"]}
              onValueChange={(v) => v[0] && setGlobal(v[0] === "global")}
              className="grid w-full grid-cols-2"
            >
              <ToggleGroupItem value="global" className={cn("h-8", pressed)}>
                Global Access
              </ToggleGroupItem>
              <ToggleGroupItem
                value="collection"
                className={cn("h-8", pressed)}
              >
                Collection Access
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>
          {global ? (
            <Field>
              <Label className="text-muted-foreground">
                Allowed Operations
              </Label>
              <RadioGroup
                value={manage ? "manage" : "read"}
                onValueChange={(v) => setManage(v === "manage")}
              >
                <Field orientation="horizontal">
                  <RadioGroupItem id="api-key-manage" value="manage" />
                  <FieldLabel htmlFor="api-key-manage" className="font-normal">
                    Read, Write &amp; Manage Operations
                  </FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <RadioGroupItem id="api-key-read" value="read" />
                  <FieldLabel htmlFor="api-key-read" className="font-normal">
                    Read-only Operations
                  </FieldLabel>
                </Field>
              </RadioGroup>
            </Field>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">Collections*</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAdding(true)}
                >
                  <Plus aria-hidden />
                  Add collection
                </Button>
              </div>
              {grants.length === 0 ? (
                <Alert>
                  <Info aria-hidden />
                  <AlertDescription>
                    At least one collection is required
                  </AlertDescription>
                </Alert>
              ) : (
                <ul className="flex flex-col gap-2">
                  {grants.map((g) => (
                    <li
                      key={g.collection}
                      className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm"
                    >
                      <span className="font-medium">{g.collection}</span>
                      <span className="flex items-center gap-2 text-muted-foreground">
                        {g.write ? "Read & Write" : "Read-only"}
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Remove ${g.collection}`}
                          onClick={() =>
                            setGrants((all) =>
                              all.filter((x) => x.collection !== g.collection)
                            )
                          }
                        >
                          <X />
                        </Button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={onDiscard}
        >
          Discard
        </Button>
        <Button
          size="sm"
          disabled={!ready}
          onClick={() =>
            onCreate?.({
              name: name.trim(),
              id: "0c8e2a6f-5d1b-4f3a-b7e9-4a2c6e8b1d53",
              tail: "Hw4sJ_uB",
              status: "ACTIVE",
              validUntil: validFor(days),
              manage,
              grants: global ? undefined : grants,
            })
          }
        >
          Create
        </Button>
      </CardFooter>
      {adding && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-background/70 p-4">
          <AddCollectionCard
            onDiscard={() => setAdding(false)}
            onAdd={(grant) => {
              setGrants((all) => [
                ...all.filter((x) => x.collection !== grant.collection),
                grant,
              ])
              setAdding(false)
            }}
          />
        </div>
      )}
    </Card>
  )
}

export function ApiKeyCreatedCard({
  cluster,
  onDone,
}: {
  cluster: Cluster
  onDone?: () => void
}) {
  const endpoint = endpointOf(cluster)
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <Badge
          variant="outline"
          className="w-fit border-transparent bg-(--qd-color-blue-500)/16 text-(--qd-color-blue-300) dark:bg-(--qd-color-blue-500)/16 light:bg-(--qd-color-blue-50) light:text-(--qd-color-blue-700)"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          Step 1 of 2
        </Badge>
        <CardTitle className="pt-2 text-xl">API Key Created</CardTitle>
        <CardDescription>
          This key authenticates your app with your Qdrant cluster.
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            onClick={onDone}
          >
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field>
          <FieldLabel>API Key</FieldLabel>
          <InputGroup>
            <InputGroupInput
              readOnly
              value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.••••••••••••"
              aria-label="API Key"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Download">
                <Download />
              </InputGroupButton>
              <InputGroupButton size="icon-xs" aria-label="Copy">
                <Copy />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Alert className="border-transparent bg-(--qd-color-orange-950) text-(--qd-color-orange-400) light:bg-(--qd-color-orange-50) light:text-(--qd-color-orange-600)">
          <TriangleAlert aria-hidden />
          <AlertDescription className="text-(--qd-color-orange-200) light:text-(--qd-color-orange-800)">
            Save this key before continuing. It won&apos;t be displayed again
            after you close this dialog.
          </AlertDescription>
        </Alert>
        <Field>
          <FieldLabel>Cluster Endpoint</FieldLabel>
          <InputGroup>
            <InputGroupInput
              readOnly
              value={endpoint}
              aria-label="Cluster Endpoint"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Copy">
                <Copy />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <p className="text-sm text-muted-foreground">
          You can create additional API keys with custom permissions from the
          API Keys tab.
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button size="sm" variant="outline" onClick={onDone}>
          Skip
        </Button>
        <Button size="sm" onClick={onDone}>
          Continue
        </Button>
      </CardFooter>
    </Card>
  )
}

export function ApiKeysTab({ cluster }: { cluster: Cluster }) {
  const [keys, setKeys] = React.useState(startKeys)
  const [step, setStep] = React.useState<"list" | "create" | "created">("list")
  const [selected, setSelected] = React.useState<string | null>(null)
  return (
    <div className="flex flex-col gap-4 pt-2">
      <div className="flex items-center justify-between gap-4">
        <p className="text-lg font-semibold">
          Manage API Keys to Access Your Database Cluster
        </p>
        <Button size="sm" onClick={() => setStep("create")}>
          Create
          <Plus aria-hidden />
        </Button>
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Name</TableHead>
              <TableHead className="@max-[48rem]:hidden">API Key</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="@max-[48rem]:hidden">Valid Until</TableHead>
              <TableHead>Access</TableHead>
              <TableHead className="@max-[48rem]:hidden">Created By</TableHead>
              <TableHead className="pr-4 text-right @max-[48rem]:hidden">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {keys.map((key) => (
              <TableRow
                key={key.name}
                data-state={selected === key.name ? "selected" : undefined}
                onClick={() =>
                  setSelected(selected === key.name ? null : key.name)
                }
                className="cursor-pointer"
              >
                <TableCell className="px-4">
                  <div className="flex flex-col">
                    <span className="font-medium">{key.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ID: {key.id}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs @max-[48rem]:hidden">
                  ********{key.tail}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    tone={key.status === "ACTIVE" ? "success" : "danger"}
                  >
                    {key.status}
                  </StatusBadge>
                </TableCell>
                <TableCell className="text-muted-foreground @max-[48rem]:hidden">
                  {key.validUntil}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {accessTags(key).map((tag) => (
                      <Tag key={tag} tone="indigo">
                        {tag}
                      </Tag>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground @max-[48rem]:hidden">
                  {account.email}
                </TableCell>
                <TableCell className="pr-4 text-right @max-[48rem]:hidden">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Actions for ${key.name}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Ellipsis />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {step === "create" && (
        <ProductDialog onClose={() => setStep("list")} className="max-w-4xl">
          <CreateApiKeyCard
            onDiscard={() => setStep("list")}
            onCreate={(key) => {
              setKeys((k) => [...k.filter((x) => x.name !== key.name), key])
              setStep("created")
            }}
          />
        </ProductDialog>
      )}
      {step === "created" && (
        <ProductDialog onClose={() => setStep("list")} className="max-w-xl">
          <ApiKeyCreatedCard cluster={cluster} onDone={() => setStep("list")} />
        </ProductDialog>
      )}
    </div>
  )
}
