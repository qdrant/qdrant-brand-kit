"use client"

import type * as React from "react"
import {
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Copy,
  FileArchive,
  HardDriveUpload,
  Pencil,
  RectangleEllipsis,
  Rocket,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@qdrant/design-system/components/ui/avatar"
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
import { cn } from "@qdrant/design-system/lib/utils"

import { Code } from "../lib/code"
import { Logo } from "../lib/logo"
import { BrowserWindow } from "./browser-window"
import { ConsoleTabs } from "./console-parts"

// The Qdrant Web UI (home page, "Engineered for Builders", "Built-In Web UI & Visualizations"; design lead,
// 2026-11-27), rebuilt from the design system's components the way the site's screenshot shows it (web-ui.png): the
// whole app in a browser window, its side menu, the cluster in the top bar, a collection drawn as a graph of its
// points and one point open in the Data Panel with its payload and its vector. The names, the payload and the menu
// are the screenshot's. The point's image is a JPEG in the screenshot; the website has no raster images, so the
// image is drawn in SVG: four planets in the palette, like a grid of generated images. Product UI, so its accent is
// indigo.

const nav: { label: string; icon: LucideIcon }[] = [
  { label: "Get Started", icon: Rocket },
  { label: "Console", icon: SquareTerminal },
  { label: "Collections", icon: RectangleEllipsis },
  { label: "Datasets", icon: FileArchive },
  { label: "Tutorials", icon: BookOpen },
]

const footerNav: { label: string; icon: LucideIcon; muted?: boolean }[] = [
  { label: "Get Support", icon: CircleHelp },
  { label: "Update Available", icon: HardDriveUpload, muted: true },
]

// The side menu: secondary-gray items, the active one on the 16% indigo tint (visuals/console.tsx).
const navButton =
  "h-10 text-sm text-muted-foreground data-active:bg-(--qd-color-indigo-400)/16 data-active:text-foreground light:data-active:bg-(--qd-color-indigo-600)/10"

const payload = `{
  "file_name": "662a3bac7847574f6a510569_Chris_Dyer_V6_p.jpeg",
  "image_url": "https://storage.googleapis.com/demo-midjourney/images/662a3bac7847574f6a510569_Chris_Dyer_V6_p.jpeg",
  "name": "Chris Dyer",
  "url": "/styles/chris-dyer"
}`

// The collection's points, as the graph draws them: a loose ring of about a hundred points around the selected one.
// Placed by a fixed seed, so the picture is the same on every render.
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
const graphPoints = (() => {
  const rand = seeded(225)
  const out: [number, number][] = []
  while (out.length < 110) {
    const a = rand() * Math.PI * 2
    if (a > 1.35 && a < 1.75) continue // the gap at the bottom, as in the screenshot
    const r = 0.62 + rand() * 0.38
    out.push([Math.cos(a) * r * 190, Math.sin(a) * r * 165])
  }
  return out
})()

function Graph() {
  return (
    <svg viewBox="-220 -200 440 400" className="h-full w-full" aria-hidden>
      <g className="fill-(--qd-color-blue-400) light:fill-(--qd-color-blue-600)">
        {graphPoints.map(([x, y], i) => (
          <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={3.5} />
        ))}
      </g>
      <circle cx={18} cy={30} r={5} className="fill-foreground" />
    </svg>
  )
}

// The point's image: a two-by-two grid of planets with rings and a few stars, in the palette.
const planets = [
  { sky: "--qd-color-indigo-975", glow: "--qd-color-indigo-900", body: "--qd-color-indigo-400" },
  { sky: "--qd-color-purple-975", glow: "--qd-color-purple-900", body: "--qd-color-purple-400" },
  { sky: "--qd-color-amaranth-975", glow: "--qd-color-amaranth-900", body: "--qd-color-amaranth-400" },
  { sky: "--qd-color-blue-975", glow: "--qd-color-blue-900", body: "--qd-color-blue-400" },
]
function PointImage() {
  return (
    <svg viewBox="0 0 300 300" className="size-52 rounded-sm border" aria-hidden>
      <defs>
        {planets.map((p, i) => (
          <radialGradient key={i} id={`web-ui-sky-${i}`} cx="0.35" cy="0.3" r="0.9">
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
            <rect width="150" height="150" fill={`url(#web-ui-sky-${i})`} />
            {[[22, 30], [118, 22], [130, 108], [34, 120], [70, 14], [102, 132]].map(([sx, sy], j) => (
              <circle key={j} cx={sx} cy={sy} r={j % 2 ? 0.8 : 1.2} fill="var(--qd-color-neutral-0)" opacity="0.7" />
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

function WebUiScreen() {
  return (
    <SidebarProvider
      className="h-full min-h-0"
      style={{ "--sidebar-width": "15rem" } as React.CSSProperties}
    >
      <Sidebar collapsible="none" className="border-r">
        <SidebarHeader className="h-16 justify-center px-5">
          <Logo className="h-8" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="px-3 pt-4">
            <SidebarMenu>
              {nav.map(({ label, icon: Icon }) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton isActive={label === "Collections"} className={navButton}>
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t px-3 py-4">
          <SidebarMenu>
            {footerNav.map(({ label, icon: Icon, muted }) => (
              <SidebarMenuItem key={label}>
                <SidebarMenuButton className={cn(navButton, muted && "opacity-60")}>
                  <Icon />
                  <span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b px-6 text-base">
          <span>cluster</span>
          <span className="text-muted-foreground">/</span>
          <span>ultimate-cluster-name</span>
          <Badge
            variant="outline"
            className="ml-2 border-transparent bg-(--qd-color-teal-500)/16 tracking-wide text-(--qd-color-teal-400) light:bg-(--qd-color-teal-50) light:text-(--qd-color-teal-800)"
          >
            HEALTHY
          </Badge>
          <div className="ml-auto flex items-center gap-4">
            <Button>
              Upgrade Cluster
              <Rocket aria-hidden />
            </Button>
            <Bell aria-hidden className="size-5 text-muted-foreground" />
            <span className="flex items-center gap-2">
              <Avatar className="size-8">
                <AvatarFallback className="bg-(--qd-color-indigo-600) text-xs text-(--qd-color-neutral-0)">
                  JD
                </AvatarFallback>
              </Avatar>
              John Doe
              <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
            </span>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-2">
          <div className="flex min-w-0 flex-col">
            <div className="flex h-14 shrink-0 items-center gap-3 border-b px-6">
              <ArrowLeft aria-hidden className="size-5" />
              <span className="text-xl font-medium">midjourney_images</span>
            </div>
            <div className="min-h-0 flex-1 p-10">
              <Graph />
            </div>
          </div>

          <div className="flex min-w-0 flex-col border-l">
            <ConsoleTabs tabs={["Code", "Data Panel"]} active="Data Panel" className="h-14 px-4" />
            <div className="flex h-14 shrink-0 items-center bg-muted px-4 text-xl font-medium">
              Point 225
            </div>
            <div className="flex justify-center border-b py-5">
              <PointImage />
            </div>
            <div className="flex flex-col gap-3 px-4 py-4">
              <div className="flex items-center gap-3 text-sm">
                Payload:
                <Copy aria-hidden className="size-4 text-muted-foreground" />
                <Pencil aria-hidden className="size-4 text-muted-foreground" />
              </div>
              <pre className="font-mono text-xs leading-6 break-all whitespace-pre-wrap">
                <Code code={payload} language="json" />
              </pre>
            </div>
            <Separator />
            <div className="flex flex-col gap-4 px-4 py-4 text-sm">
              <span>Vectors:</span>
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground">Default vector</span>
                <span className="ml-auto text-muted-foreground">Length:</span>
                <Badge variant="outline">512</Badge>
                <Button variant="ghost" size="sm">
                  <Copy aria-hidden />
                  Copy
                </Button>
                <Button variant="outline" size="sm">
                  Find Similar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  )
}

export function WebUi({ className, maxWidth }: { className?: string; maxWidth?: number }) {
  return (
    <BrowserWindow
      label="Qdrant Web UI: the midjourney_images collection drawn as a graph of its points, with point 225 open: its image, its payload and its vector"
      width={1200}
      height={780}
      maxWidth={maxWidth}
      minScale={0.42}
      className={className}
    >
      <WebUiScreen />
    </BrowserWindow>
  )
}
