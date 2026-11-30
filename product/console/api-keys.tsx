"use client"

import * as React from "react"
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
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
  apiKeyCollections,
  apiKeyDefaultExpiration,
  type Cluster,
} from "../content/console"
import { InfoLabel, pressed } from "../lib/parts"
import { SelectContent } from "../lib/select"

// A cluster's Database API keys (/documentation/cloud/authentication/ and its screenshots): the keys, Create, then
// "Create API Key" (name, days until expiration, access control, allowed operations and the data preview) and
// "API Key Created". The list's columns are the fields a key is created with. The dialogs open inside the app, over
// the screen, so they stay in a browser window.

type Key = {
  name: string
  expires: string
  access: "Cluster-wide" | "Per collection"
  operations: "Write" | "Read-only"
}

const startKeys: Key[] = [
  {
    name: "production-app",
    expires: "In 62 days",
    access: "Cluster-wide",
    operations: "Write",
  },
  {
    name: "search-frontend",
    expires: "Never",
    access: "Per collection",
    operations: "Read-only",
  },
]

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

function DataPreview() {
  const [collection, setCollection] = React.useState(apiKeyCollections[0]!)
  const [open, setOpen] = React.useState<number | null>(null)
  const items = apiKeyCollections.map((c) => ({ value: c, label: c }))
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-lg font-semibold">Data Preview</p>
          <p className="text-sm text-muted-foreground">
            Preview your configured permissions with live cluster data.
          </p>
        </div>
        <Field className="w-48 shrink-0">
          <FieldLabel>Collection</FieldLabel>
          <Select
            items={items}
            value={collection}
            onValueChange={(v) => v && setCollection(v as string)}
          >
            <SelectTrigger className="w-full">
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
      </div>
      <div className="flex max-h-80 flex-col gap-3 overflow-auto rounded-lg bg-muted/50 p-3 font-mono text-xs">
        {[0, 1, 2, 3].map((id) => (
          <div key={id} className="rounded-md border bg-card px-4 py-3">
            {"{"}
            <div className="pl-4">
              <span className="font-semibold">id:</span> {id},
              <br />
              <button
                type="button"
                onClick={() => setOpen(open === id ? null : id)}
                className="inline-flex items-center gap-1 font-semibold hover:underline"
              >
                {open === id ? (
                  <ChevronDown aria-hidden className="size-3" />
                ) : (
                  <ChevronRight aria-hidden className="size-3" />
                )}
                payload:
              </button>{" "}
              {open === id ? (
                <span className="text-muted-foreground">{`{ "collection": "${collection}" }`}</span>
              ) : (
                "{...}"
              )}
            </div>
            {"},"}
          </div>
        ))}
      </div>
    </div>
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
  const [access, setAccess] = React.useState<Key["access"]>("Cluster-wide")
  const [operations, setOperations] = React.useState<Key["operations"]>("Write")
  return (
    <Card className="w-full max-w-4xl">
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
      <CardContent className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-8 @max-[48rem]:grid-cols-1">
        <div className="flex flex-col gap-6">
          <Field>
            <FieldLabel htmlFor="api-key-name">Name *</FieldLabel>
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
              placeholder={apiKeyDefaultExpiration}
              value={days}
              onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))}
            />
            <FieldDescription>
              Keep empty to disable expiration
            </FieldDescription>
          </Field>
          <Field>
            <InfoLabel>Access Control</InfoLabel>
            <ToggleGroup
              variant="outline"
              value={[access]}
              onValueChange={(v) => v[0] && setAccess(v[0] as Key["access"])}
              className="grid w-full grid-cols-2"
            >
              <ToggleGroupItem
                value="Cluster-wide"
                className={cn(pressed, "uppercase")}
              >
                Cluster-wide
              </ToggleGroupItem>
              <ToggleGroupItem
                value="Per collection"
                className={cn(pressed, "uppercase")}
              >
                Per collection
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <Field>
            <Label className="text-muted-foreground">Allowed Operations</Label>
            <RadioGroup
              value={operations}
              onValueChange={(v) => setOperations(v as Key["operations"])}
            >
              <Field orientation="horizontal">
                <RadioGroupItem id="api-key-write" value="Write" />
                <FieldLabel htmlFor="api-key-write" className="font-normal">
                  Write Operations
                </FieldLabel>
              </Field>
              <Field orientation="horizontal">
                <RadioGroupItem id="api-key-read" value="Read-only" />
                <FieldLabel htmlFor="api-key-read" className="font-normal">
                  Read-only Operations
                </FieldLabel>
              </Field>
            </RadioGroup>
          </Field>
        </div>
        <DataPreview />
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button
          variant="ghost"
          className="text-destructive"
          onClick={onDiscard}
        >
          Discard
        </Button>
        <Button
          variant="outline"
          disabled={!name.trim()}
          onClick={() =>
            onCreate?.({
              name: name.trim(),
              expires: days ? `In ${days} days` : "Never",
              access,
              operations,
            })
          }
        >
          Create
        </Button>
      </CardFooter>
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
  // The endpoint's form, as /documentation/cloud/authentication/ shows it: the cluster's ID, its region and provider.
  const provider = {
    aws: "aws",
    "google-cloud": "gcp",
    azure: "azure",
    hybrid: "hybrid",
  }[cluster.provider]
  const endpoint = `https://${cluster.id}.${cluster.region}.${provider}.cloud.qdrant.io:6333`
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <Badge
          variant="outline"
          className="w-fit border-transparent bg-(--qd-color-blue-500)/16 text-(--qd-color-blue-300) light:bg-(--qd-color-blue-50) light:text-(--qd-color-blue-700)"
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
        <Button variant="outline" onClick={onDone}>
          Skip
        </Button>
        <Button onClick={onDone}>Continue</Button>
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
        <p className="text-lg font-semibold">API Keys</p>
        <Button onClick={() => setStep("create")}>
          Create
          <Plus aria-hidden />
        </Button>
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Name</TableHead>
              <TableHead>Expiration</TableHead>
              <TableHead>Access Control</TableHead>
              <TableHead>Allowed Operations</TableHead>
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
                <TableCell className="px-4 font-medium">{key.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {key.expires}
                </TableCell>
                <TableCell>{key.access}</TableCell>
                <TableCell>{key.operations}</TableCell>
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
