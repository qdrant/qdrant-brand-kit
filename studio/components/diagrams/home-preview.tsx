"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SmartphoneIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@qdrant/design-system/components/ui/dialog"
import { ToggleGroup, ToggleGroupItem } from "@qdrant/design-system/components/ui/toggle-group"
import type { DiagramStyle, Tone } from "@qdrant/diagrams/kit"

// The home page in one diagram style (marketing designer, 2026-12-01): a button on a style's page opens the home in a
// modal with every graphic drawn in that style (web/visuals/diagrams/styled/), in the family picked on the page, at
// desktop (1440 wide, scaled to fit) or phone size (390 × 844), dark or light. Started with Deep Field and Plated; on
// every style since all 14 of the home's graphics are drawn with the kit (2026-12-01).

const DESKTOP = 1440
const PHONE = { width: 390, height: 844 }

type View = "desktop" | "mobile"
type Theme = "dark" | "light"

// The box the page shows in, measured, so the desktop page scales to its width.
function useSize<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}

function Viewport({ src, view, title }: { src: string; view: View; title: string }) {
  const [ref, size] = useSize<HTMLDivElement>()
  const scale = size.width ? Math.min(1, size.width / DESKTOP) : 0
  return (
    <div ref={ref} className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-border bg-muted/40">
      {view === "desktop"
        ? scale > 0 && (
            <iframe
              allow="clipboard-write"
              key={src}
              title={title}
              src={src}
              className="absolute top-0 left-0 block origin-top-left border-0 bg-background"
              style={{ width: DESKTOP, height: size.height / scale, transform: `scale(${scale})` }}
            />
          )
        : size.height > 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-2 py-4">
              <div
                className="overflow-hidden rounded-[2rem] border border-border bg-background shadow-sm"
                style={{ width: PHONE.width + 2, height: Math.min(PHONE.height + 2, size.height - 48) }}
              >
                <iframe
                  allow="clipboard-write"
                  key={src}
                  title={title}
                  src={src}
                  className="block h-full border-0"
                  style={{ width: PHONE.width }}
                />
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                {PHONE.width} × {PHONE.height}
              </p>
            </div>
          )}
    </div>
  )
}

export function HomePreview({ style, tone }: { style: DiagramStyle; tone: Tone }) {
  const { resolvedTheme } = useTheme()
  const [view, setView] = React.useState<View>("desktop")
  const [theme, setTheme] = React.useState<Theme | null>(null)
  const shown: Theme = theme ?? (resolvedTheme === "light" ? "light" : "dark")
  const query = new URLSearchParams({ "web-page": "home", theme: shown, "diagram-style": style.id })
  if (tone !== style.tone) query.set("diagram-tone", tone)
  const src = `/web/frame?${query}`
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        <MonitorIcon aria-hidden strokeWidth={1.5} />
        Preview on the home page
      </DialogTrigger>
      <DialogContent className="flex h-[min(94svh,1080px)] w-[min(96vw,1680px)] max-w-none flex-col gap-3 p-4 sm:max-w-none">
        <div className="flex flex-wrap items-center gap-3 pr-10">
          <div className="mr-auto flex flex-col">
            <DialogTitle>Home in {style.name}</DialogTitle>
            <DialogDescription>
              Every graphic drawn with the diagram kit in this style, in the {tone} family. Exploring, nothing decided.
            </DialogDescription>
          </div>
          <ToggleGroup
            aria-label="View"
            variant="outline"
            size="sm"
            spacing={0}
            value={[view]}
            onValueChange={(next: string[]) => next[0] && setView(next[0] as View)}
          >
            <ToggleGroupItem value="desktop" aria-label="Desktop view">
              <MonitorIcon aria-hidden strokeWidth={1.5} />
              Desktop
            </ToggleGroupItem>
            <ToggleGroupItem value="mobile" aria-label="Mobile view">
              <SmartphoneIcon aria-hidden strokeWidth={1.5} />
              Mobile
            </ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup
            aria-label="Theme"
            variant="outline"
            size="sm"
            spacing={0}
            value={[shown]}
            onValueChange={(next: string[]) => next[0] && setTheme(next[0] as Theme)}
          >
            <ToggleGroupItem value="dark" aria-label="Dark theme">
              <MoonIcon aria-hidden strokeWidth={1.5} />
              Dark
            </ToggleGroupItem>
            <ToggleGroupItem value="light" aria-label="Light theme">
              <SunIcon aria-hidden strokeWidth={1.5} />
              Light
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <Viewport src={src} view={view} title={`Home in ${style.name}, ${view}, ${shown}`} />
      </DialogContent>
    </Dialog>
  )
}
