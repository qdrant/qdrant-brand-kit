"use client"

import * as React from "react"
import {
  ArrowRight,
  BookMarked,
  BookText,
  Check,
  Copy,
  Ellipsis,
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react"
import { Area, AreaChart } from "recharts"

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
  type ChartConfig,
  ChartContainer,
} from "@qdrant/design-system/components/ui/chart"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@qdrant/design-system/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@qdrant/design-system/components/ui/item"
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
  type Space,
  spaceByName,
  spaceCollections,
  spaceFilters,
  spaceGettingStarted,
  spaces,
  spaceStats,
  spaceTabs,
  useTheApi,
} from "../content/serverless"
import { iconTones, ProductTabs, Stat, StatusBadge } from "../lib/parts"
import { useProduct } from "../lib/route"
import { SelectContent } from "../lib/select"

// Serverless Spaces in the Console, as the live app shows them (cloud.qdrant.io, 2026-11-30): the list (search,
// Labels and Status, grid or list) and a space's Overview (its stats, Details, Top Collections, Use the API and
// Getting Started). Labels from the live app, values from content/serverless.ts; every component, color and icon
// is the design system's. A space opens from the list; Create Space opens the create form on Serverless Space.

const gettingStartedIcons = {
  "book-marked": BookMarked,
  "book-text": BookText,
}

const toggleOn =
  "h-8 min-w-8 aria-pressed:bg-(--qd-color-indigo-400)/16 aria-pressed:text-(--qd-color-indigo-400) light:aria-pressed:bg-(--qd-color-indigo-600)/10 light:aria-pressed:text-(--qd-color-indigo-600)"

function SpaceGrid({ spaces }: { spaces: Space[] }) {
  const { go } = useProduct()
  const open = (s: Space) => go({ screen: "serverless-space", space: s.name })
  return (
    <div className="grid grid-cols-3 gap-4 @max-[48rem]:grid-cols-1">
      {spaces.map((s) => (
        <Card
          key={s.name}
          role="button"
          tabIndex={0}
          aria-label={`Open space ${s.name} overview`}
          onClick={() => open(s)}
          onKeyDown={(e) => e.key === "Enter" && open(s)}
          className="cursor-pointer gap-4 transition-colors hover:border-(--qd-color-indigo-400) light:hover:border-(--qd-color-indigo-600)"
        >
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <span className="truncate font-medium">{s.name}</span>
              <StatusBadge>{s.status}</StatusBadge>
            </div>
            <dl className="text-sm">
              <Stat label="Region">{s.region}</Stat>
            </dl>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// The spaces as a list, in the cluster list's format (design lead, 2026-12-03): a bordered box, small uppercase
// headings, roomy rows with the name at the list's size; a row opens the space, by click or Enter.
function SpaceTable({ spaces }: { spaces: Space[] }) {
  const { go } = useProduct()
  const open = (s: Space) => go({ screen: "serverless-space", space: s.name })
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="text-xs uppercase hover:bg-transparent">
            {["Name", "Status", "Region"].map((h) => (
              <TableHead
                key={h}
                className="h-12 px-4 font-normal text-muted-foreground"
              >
                {h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {spaces.map((s) => (
            <TableRow
              key={s.name}
              tabIndex={0}
              onClick={() => open(s)}
              onKeyDown={(e) => e.key === "Enter" && open(s)}
              className="cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none"
            >
              <TableCell className="px-4 py-4 text-base">{s.name}</TableCell>
              <TableCell className="px-4">
                <StatusBadge>{s.status}</StatusBadge>
              </TableCell>
              <TableCell className="px-4">{s.region}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// The Serverless Spaces page.
export function SpacesScreen() {
  const { go } = useProduct()
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("any")
  const [view, setView] = React.useState<"grid" | "list">("grid")
  const shown = spaces.filter(
    (s) =>
      s.name.includes(query.trim().toLowerCase()) &&
      (status === "any" || s.status === status)
  )
  const filters = spaceFilters.map((label) => ({
    label,
    value: label === "Status" ? status : "any",
    set: label === "Status" ? setStatus : () => {},
    options:
      label === "Status" ? [{ value: "READY", label: "READY" }] : ([] as const),
  }))
  return (
    <div className="flex flex-col gap-6 px-8 pt-8 pb-10 @max-[36rem]:px-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Serverless Spaces</h1>
        <Button
          size="sm"
          onClick={() => go({ screen: "create-cluster", plan: "serverless" })}
        >
          Create Space
          <Plus aria-hidden />
        </Button>
      </div>
      <div className="flex items-center gap-3 @max-[48rem]:flex-wrap">
        <InputGroup className="min-w-48 flex-1">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search by name"
            aria-label="Search by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </InputGroup>
        {filters.map((f) => {
          const items = [{ value: "any", label: f.label }, ...f.options]
          return (
            <Select
              key={f.label}
              items={items}
              value={f.value}
              onValueChange={(v) => f.set((v as string) ?? "any")}
            >
              <SelectTrigger className="w-40" aria-label={f.label}>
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
          )
        })}
        <ToggleGroup
          variant="outline"
          value={[view]}
          onValueChange={(v) => v[0] && setView(v[0] as "grid" | "list")}
          aria-label="View"
        >
          <ToggleGroupItem value="grid" aria-label="Grid" className={toggleOn}>
            <LayoutGrid />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List" className={toggleOn}>
            <List />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {view === "grid" ? (
        <SpaceGrid spaces={shown} />
      ) : (
        <SpaceTable spaces={shown} />
      )}
      {shown.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No spaces match.
        </p>
      )}
    </div>
  )
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      onClick={() => {
        void navigator.clipboard?.writeText(value)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  )
}

function Sparkline({
  label,
  color,
  curve,
  points,
}: (typeof spaceStats)[number]) {
  const config = { value: { label, color } } satisfies ChartConfig
  const data = points.map((value, i) => ({ i, value }))
  const id = label.replace(/\W+/g, "-").toLowerCase()
  return (
    <ChartContainer config={config} className="aspect-auto h-12 w-full">
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-value)"
              stopOpacity={0.2}
            />
            <stop
              offset="100%"
              stopColor="var(--color-value)"
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <Area
          dataKey="value"
          type={curve}
          stroke="var(--color-value)"
          strokeWidth={1.5}
          fill={`url(#fill-${id})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  )
}

// A space's page, on its Overview.
export function SpaceScreen({ space: name }: { space?: string }) {
  const space = spaceByName(name ?? "")
  return (
    <div className="flex flex-col gap-6 px-8 py-6 @max-[36rem]:px-4">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">{space.name}</h1>
          <StatusBadge>{space.status}</StatusBadge>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm">
            Create Collection
            <Plus aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="More actions"
            title="More actions"
          >
            <Ellipsis />
          </Button>
        </div>
      </header>

      <ProductTabs tabs={spaceTabs} value="overview" enabled={["overview"]} />

      <div className="grid grid-cols-6 gap-4 @max-[72rem]:grid-cols-3 @max-[36rem]:grid-cols-2">
        {spaceStats.map((stat) => (
          <Card key={stat.label} size="sm">
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <div className="text-xl font-semibold">{stat.value}</div>
              {stat.average && (
                <p className="text-xs text-muted-foreground">{stat.average}</p>
              )}
            </CardHeader>
            <CardContent className="mt-auto">
              <Sparkline {...stat} />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-4 @min-[64rem]:grid-cols-[minmax(0,1fr)_--spacing(90)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex items-start justify-between gap-6 text-sm">
                <Stat label="Endpoint">
                  <span className="truncate">{space.endpoint}</span>
                  <CopyButton value={space.endpoint} label="Copy endpoint" />
                </Stat>
                <Stat label="Region" className="shrink-0">
                  <span>{space.region}</span>
                </Stat>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Collections</CardTitle>
              <CardAction>
                <Button variant="link" size="sm">
                  View All
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">
                      Points (approx)
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {spaceCollections.map((c) => (
                    <TableRow key={c.name}>
                      <TableCell>{c.name}</TableCell>
                      <TableCell>
                        <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right">{c.points}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Use the API</CardTitle>
              <CardDescription>{useTheApi}</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="text-sm">
                <Stat label="Endpoint">
                  <span className="truncate">{space.endpoint}</span>
                  <CopyButton value={space.endpoint} label="Copy endpoint" />
                </Stat>
              </dl>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm">
                Examples
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
            </CardHeader>
            <CardContent>
              <ItemGroup>
                {spaceGettingStarted.map(
                  ({ title, description, icon, tone }) => (
                    <Item key={title} className="px-0">
                      <ItemMedia
                        variant="icon"
                        className={cn("size-10 rounded-full", iconTones[tone])}
                      >
                        {React.createElement(gettingStartedIcons[icon])}
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{title}</ItemTitle>
                        <ItemDescription>{description}</ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <ArrowRight
                          aria-hidden
                          className="size-4 text-muted-foreground"
                        />
                      </ItemActions>
                    </Item>
                  )
                )}
              </ItemGroup>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
