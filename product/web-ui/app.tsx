"use client"

import * as React from "react"
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Copy,
  Pencil,
  Rocket,
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
} from "@qdrant/design-system/components/ui/avatar"
import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import { Separator } from "@qdrant/design-system/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@qdrant/design-system/components/ui/sidebar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@qdrant/design-system/components/ui/table"
import { cn } from "@qdrant/design-system/lib/utils"

import { account, clusterById } from "../content/console"
import {
  collectionColumns,
  collections,
  openPoint,
  pointTabs,
  webUiFooterNav,
  webUiNav,
} from "../content/web-ui"
import { Json } from "../lib/json"
import { Logo } from "../lib/logo"
import { icons, navButton, ProductTabs, StatusBadge } from "../lib/parts"
import { useProduct } from "../lib/route"

// The Qdrant Web UI, a cluster's Cluster UI (the site's web-ui.png): its side menu, the cluster in the top bar, the
// collections, and a collection drawn as a graph of its points with one point open in the Data Panel, its image,
// payload and vector. The point's image is a JPEG in the screenshot; the website has no raster images, so it is
// drawn in SVG: four planets in the palette, like a grid of generated images. Hovering a point reads its id; the
// open point is the one with content (content/web-ui.ts).

// The collection's points, as the graph draws them: a loose ring of about a hundred points around the open one.
// Placed by a fixed seed, so the picture is the same on every render; each has an id.
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
const graphPoints = (() => {
  const rand = seeded(225)
  const out: { id: number; x: number; y: number }[] = []
  while (out.length < 110) {
    const a = rand() * Math.PI * 2
    if (a > 1.35 && a < 1.75) continue // the gap at the bottom, as in the screenshot
    const r = 0.62 + rand() * 0.38
    out.push({
      id: 1000 + Math.floor(rand() * 4400),
      x: Math.cos(a) * r * 190,
      y: Math.sin(a) * r * 165,
    })
  }
  return out
})()

function Graph() {
  const [hover, setHover] = React.useState<{
    id: number
    x: number
    y: number
  } | null>(null)
  const open = { id: openPoint.id, x: 18, y: 30 }
  return (
    <div className="relative h-full w-full">
      <svg
        viewBox="-220 -200 440 400"
        className="h-full w-full"
        role="img"
        aria-label={`A graph of the collection's points around point ${openPoint.id}`}
      >
        <g className="stroke-(--qd-color-blue-400)/25 light:stroke-(--qd-color-blue-600)/25">
          {hover && hover.id !== open.id && (
            <line
              x1={open.x}
              y1={open.y}
              x2={hover.x}
              y2={hover.y}
              strokeWidth={1}
            />
          )}
        </g>
        <g className="fill-(--qd-color-blue-400) light:fill-(--qd-color-blue-600)">
          {graphPoints.map((p, i) => (
            <circle
              key={i}
              cx={p.x.toFixed(1)}
              cy={p.y.toFixed(1)}
              r={hover === p ? 6 : 3.5}
              className="cursor-default transition-[r]"
              onPointerEnter={() => setHover(p)}
              onPointerLeave={() => setHover(null)}
            />
          ))}
        </g>
        <circle
          cx={open.x}
          cy={open.y}
          r={hover === open ? 7 : 5}
          className="fill-foreground transition-[r]"
          onPointerEnter={() => setHover(open)}
          onPointerLeave={() => setHover(null)}
        />
      </svg>
      {hover && (
        <span
          className="pointer-events-none absolute rounded-md border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md"
          style={{
            left: `${((hover.x + 220) / 440) * 100}%`,
            top: `${((hover.y + 200) / 400) * 100}%`,
            transform: "translate(10px, -130%)",
          }}
        >
          Point {hover.id}
        </span>
      )}
    </div>
  )
}

// The point's image: a two-by-two grid of planets with rings and a few stars, in the palette.
const planets = [
  {
    sky: "--qd-color-indigo-975",
    glow: "--qd-color-indigo-900",
    body: "--qd-color-indigo-400",
  },
  {
    sky: "--qd-color-purple-975",
    glow: "--qd-color-purple-900",
    body: "--qd-color-purple-400",
  },
  {
    sky: "--qd-color-amaranth-975",
    glow: "--qd-color-amaranth-900",
    body: "--qd-color-amaranth-400",
  },
  {
    sky: "--qd-color-blue-975",
    glow: "--qd-color-blue-900",
    body: "--qd-color-blue-400",
  },
]
function PointImage() {
  const id = React.useId()
  return (
    <svg
      viewBox="0 0 300 300"
      className="size-52 rounded-sm border"
      aria-hidden
    >
      <defs>
        {planets.map((p, i) => (
          <radialGradient
            key={i}
            id={`${id}-sky-${i}`}
            cx="0.35"
            cy="0.3"
            r="0.9"
          >
            <stop offset="0" stopColor={`var(${p.glow})`} />
            <stop offset="1" stopColor={`var(${p.sky})`} />
          </radialGradient>
        ))}
      </defs>
      {planets.map((p, i) => {
        const x = (i % 2) * 150
        const y = Math.floor(i / 2) * 150
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width="150" height="150" fill={`url(#${id}-sky-${i})`} />
            {[
              [22, 30],
              [118, 22],
              [130, 108],
              [34, 120],
              [70, 14],
              [102, 132],
            ].map(([sx, sy], j) => (
              <circle
                key={j}
                cx={sx}
                cy={sy}
                r={j % 2 ? 0.8 : 1.2}
                fill="var(--qd-color-neutral-0)"
                opacity="0.7"
              />
            ))}
            <circle cx="75" cy="78" r={30 - i * 2} fill={`var(${p.body})`} />
            <ellipse
              cx="75"
              cy="78"
              rx={52 - i * 2}
              ry="11"
              fill="none"
              stroke="var(--qd-color-neutral-0)"
              strokeOpacity="0.55"
              strokeWidth="2"
              transform={`rotate(${-18 + i * 9} 75 78)`}
            />
          </g>
        )
      })}
    </svg>
  )
}

function PointPanel() {
  const [copied, setCopied] = React.useState<string | null>(null)
  const copy = (what: string, value: string) => {
    void navigator.clipboard?.writeText(value)
    setCopied(what)
    window.setTimeout(() => setCopied(null), 1500)
  }
  return (
    <div className="flex min-w-0 flex-col border-l @max-[48rem]:border-t @max-[48rem]:border-l-0">
      <ProductTabs
        tabs={pointTabs}
        value="data"
        enabled={["data"]}
        className="h-14 px-4"
      />
      <div className="flex h-14 shrink-0 items-center bg-muted px-4 text-xl font-medium">
        Point {openPoint.id}
      </div>
      <div className="flex justify-center border-b py-5">
        <PointImage />
      </div>
      <div className="flex flex-col gap-3 px-4 py-4">
        <div className="flex items-center gap-1 text-sm">
          Payload:
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={copied === "payload" ? "Copied" : "Copy payload"}
            onClick={() =>
              copy("payload", JSON.stringify(openPoint.payload, null, 2))
            }
          >
            <Copy className="text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Edit payload">
            <Pencil className="text-muted-foreground" />
          </Button>
        </div>
        <pre className="font-mono text-xs leading-6 break-all whitespace-pre-wrap">
          <Json value={openPoint.payload} />
        </pre>
      </div>
      <Separator />
      <div className="flex flex-col gap-4 px-4 py-4 text-sm">
        <span>Vectors:</span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-muted-foreground">Default vector</span>
          <span className="ml-auto text-muted-foreground">Length:</span>
          <Badge variant="outline">{openPoint.vectorLength}</Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copy("vector", "[…]")}
          >
            <Copy aria-hidden />
            {copied === "vector" ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" size="sm">
            Find Similar
          </Button>
        </div>
      </div>
    </div>
  )
}

function CollectionScreen({ collection }: { collection: string }) {
  const { route, go } = useProduct()
  const cluster = "cluster" in route ? route.cluster : undefined
  return (
    <div className="grid min-h-full grid-cols-2 @max-[48rem]:grid-cols-1">
      <div className="flex min-w-0 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b px-6">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Back to Collections"
            onClick={() => go({ screen: "collections", cluster })}
          >
            <ArrowLeft />
          </Button>
          <span className="text-xl font-medium">{collection}</span>
        </div>
        <div className="min-h-80 flex-1 p-10">
          <Graph />
        </div>
      </div>
      <PointPanel />
    </div>
  )
}

function CollectionsScreen() {
  const { route, go } = useProduct()
  const cluster = "cluster" in route ? route.cluster : undefined
  return (
    <div className="flex flex-col gap-6 px-8 pt-8 pb-10 @max-[36rem]:px-4">
      <h1 className="text-2xl font-semibold">Collections</h1>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {collectionColumns.map((c) => (
                <TableHead key={c} className="px-4">
                  {c}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {collections.map((c) => (
              <TableRow
                key={c.name}
                tabIndex={0}
                className="cursor-pointer"
                onClick={() =>
                  go({ screen: "collection", cluster, collection: c.name })
                }
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  go({ screen: "collection", cluster, collection: c.name })
                }
              >
                <TableCell className="px-4 font-medium">{c.name}</TableCell>
                <TableCell className="px-4">
                  <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
                </TableCell>
                <TableCell className="px-4 tabular-nums">{c.points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export function WebUiApp({ scroll }: { scroll?: boolean }) {
  const { route, go } = useProduct()
  const clusterName = clusterById(
    ("cluster" in route && route.cluster) || "ultimate-cluster-name"
  ).name
  const box = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = 0
  }, [route])
  // The Console's scale (design lead, 2026-12-01): the same side menu width, logo, menu items, top bar and buttons,
  // so a Web UI screen and a Console screen side by side read at one size.
  return (
    <SidebarProvider
      className="h-full min-h-0"
      style={{ "--sidebar-width": "13.5rem" } as React.CSSProperties}
    >
      <Sidebar collapsible="none" className="border-r @max-[36rem]:hidden">
        <SidebarHeader className="h-14 justify-center px-3">
          <Logo height={24} className="px-1" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {webUiNav.map((item) => {
                const Icon = icons[item.icon]!
                const live = "screen" in item
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      isActive={live}
                      aria-disabled={live ? undefined : true}
                      onClick={() =>
                        live &&
                        go({ screen: "collections", cluster: clusterName })
                      }
                      className={navButton}
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t px-3 py-3">
          <SidebarMenu>
            {webUiFooterNav.map((item) => {
              const Icon = icons[item.icon]!
              return (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton
                    aria-disabled
                    className={cn(navButton, "muted" in item && "opacity-60")}
                  >
                    <Icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-6 text-sm">
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground"
            onClick={() =>
              go({ screen: "cluster", cluster: clusterName, tab: "overview" })
            }
          >
            cluster
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="truncate">{clusterName}</span>
          <Badge
            variant="outline"
            className="ml-2 border-transparent bg-(--qd-color-teal-500)/16 tracking-wide text-(--qd-color-teal-400) dark:bg-(--qd-color-teal-500)/16 light:bg-(--qd-color-teal-50) light:text-(--qd-color-teal-800)"
          >
            HEALTHY
          </Badge>
          <div className="ml-auto flex items-center gap-3 @max-[48rem]:hidden">
            <Button size="sm">
              Upgrade Cluster
              <Rocket aria-hidden />
            </Button>
            <Bell aria-hidden className="size-4 text-muted-foreground" />
            <span className="flex items-center gap-2">
              <Avatar className="size-7">
                <AvatarFallback className="bg-(--qd-color-indigo-600) text-xs text-(--qd-color-neutral-0)">
                  {account.initials}
                </AvatarFallback>
              </Avatar>
              {account.user}
              <ChevronDown
                aria-hidden
                className="size-4 text-muted-foreground"
              />
            </span>
          </div>
        </header>
        <div
          ref={box}
          className={cn(
            "relative min-h-0 flex-1",
            scroll ? "overflow-y-auto" : "overflow-hidden"
          )}
        >
          {route.screen === "collection" ? (
            <CollectionScreen collection={route.collection} />
          ) : (
            <CollectionsScreen />
          )}
        </div>
      </div>
    </SidebarProvider>
  )
}
