"use client"

import * as React from "react"
import {
  ArrowRight,
  BookMarked,
  BookText,
  Check,
  CircleDollarSign,
  CodeXml,
  Copy,
  DatabaseZap,
  Ellipsis,
} from "lucide-react"
import { Area, AreaChart } from "recharts"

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
  type ChartConfig,
  ChartContainer,
} from "@qdrant/design-system/components/ui/chart"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@qdrant/design-system/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@qdrant/design-system/components/ui/tabs"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  serverlessCollections,
  serverlessGettingStarted,
  serverlessLabels,
  serverlessSpace as space,
  serverlessStats,
  serverlessTabs,
  type Tone,
} from "../content/serverless"

const gettingStartedIcons = {
  "code-xml": CodeXml,
  "book-marked": BookMarked,
  "book-text": BookText,
}

// A serverless space's overview in Qdrant Cloud, a preview of the product's design: layout and copy from the
// product's Figma (juan-serverless-2, "Space-Details-B", node 18501:11790), its content in content/serverless.ts;
// every component, color and icon is the design system's. Shown in the Console's serverless preview
// (ConsoleApp serverless), where the side menu has Serverless Spaces.

// Status dots from the palette: 400 on dark, 600 on light. The label says the status too, so color is never the
// only cue.
const dots: Record<Tone, string> = {
  success: "bg-teal-400 light:bg-teal-600",
  warning: "bg-orange-400 light:bg-orange-600",
  neutral: "bg-muted-foreground",
}

function StatusBadge({
  tone,
  children,
}: {
  tone: Tone
  children: React.ReactNode
}) {
  return (
    <Badge variant="outline">
      <span aria-hidden className={cn("size-1.5 rounded-full", dots[tone])} />
      {children}
    </Badge>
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
}: (typeof serverlessStats)[number]) {
  const config = { value: { label, color } } satisfies ChartConfig
  const data = points.map((value, i) => ({ i, value }))
  const id = label.replace(/\W+/g, "-").toLowerCase()
  return (
    <ChartContainer config={config} className="aspect-auto h-16 w-full">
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

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="font-medium text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2">{children}</dd>
    </div>
  )
}

export function ServerlessSpace() {
  return (
    <div className="flex flex-col gap-6 px-8 py-6 @max-[36rem]:px-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <DatabaseZap aria-hidden className="size-6 text-muted-foreground" />
            <h1 className="text-2xl font-semibold">{space.name}</h1>
            <StatusBadge tone="success">Healthy</StatusBadge>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-medium">Labels</span>
            <div className="flex flex-wrap gap-2">
              {serverlessLabels.map((label, i) => (
                <Badge key={label} variant="secondary">
                  {i === 0 && <CircleDollarSign aria-hidden />}
                  {label}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* No icon in a call-to-action button (design-system/AGENTS.md), so the Figma's plus is left out. */}
          <Button>Create Collection</Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="More actions"
            title="More actions"
          >
            <Ellipsis />
          </Button>
        </div>
      </header>

      <Tabs defaultValue="Overview">
        <TabsList variant="line" className="w-full justify-start border-b">
          {serverlessTabs.map((tab) => (
            <TabsTrigger key={tab} value={tab} className="flex-none">
              {tab}
            </TabsTrigger>
          ))}
          <TabsTrigger value="Alerts" className="flex-none">
            Alerts
            <Badge variant="secondary">2</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="Overview" className="flex flex-col gap-4 pt-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
            <Card>
              <CardHeader>
                <CardDescription>Collections</CardDescription>
                <div className="text-2xl font-semibold">3</div>
                <p className="text-teal-400 light:text-teal-600">
                  +1 this week
                </p>
              </CardHeader>
            </Card>
            {serverlessStats.map((stat) => (
              <Card key={stat.label}>
                <CardHeader>
                  <CardDescription>{stat.label}</CardDescription>
                  <div className="text-2xl font-semibold">{stat.value}</div>
                </CardHeader>
                <CardContent>
                  <Sparkline {...stat} />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_--spacing(90)]">
            <div className="flex min-w-0 flex-col gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="flex items-start justify-between gap-6">
                    <Field label="Endpoint">
                      <span className="truncate">{space.endpoint}</span>
                      <CopyButton
                        value={space.endpoint}
                        label="Copy endpoint"
                      />
                    </Field>
                    <Field label="Region" className="shrink-0">
                      <span>{space.region}</span>
                    </Field>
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
                      {serverlessCollections.map((c) => (
                        <TableRow key={c.name}>
                          <TableCell>{c.name}</TableCell>
                          <TableCell>
                            <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
                          </TableCell>
                          <TableCell className="text-right">
                            {c.points}
                          </TableCell>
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
                  <CardTitle>Connect</CardTitle>
                  <CardDescription>
                    Use the Qdrant API to add, query, and manage vector data
                    effortlessly.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <dl>
                    <Field label="Endpoint">
                      <span className="truncate">{space.connectEndpoint}</span>
                      <CopyButton
                        value={space.connectEndpoint}
                        label="Copy endpoint"
                      />
                    </Field>
                  </dl>
                </CardContent>
                <CardFooter>
                  <Button variant="outline">Connect</Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Getting Started</CardTitle>
                </CardHeader>
                <CardContent>
                  <ItemGroup>
                    {serverlessGettingStarted.map(
                      ({ title, description, icon }) => (
                        <Item key={title} className="px-0">
                          <ItemMedia
                            variant="icon"
                            className="size-10 rounded-full bg-muted"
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
        </TabsContent>
      </Tabs>
    </div>
  )
}
