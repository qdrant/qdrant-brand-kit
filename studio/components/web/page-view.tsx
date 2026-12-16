"use client"

import * as React from "react"
import { MonitorIcon, SmartphoneIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { usePathname } from "next/navigation"

import { ToggleGroup, ToggleGroupItem } from "@qdrant/design-system/components/ui/toggle-group"
import { SiteHomeProvider } from "@qdrant/web/lib/site-home"

import { SiteLinks } from "./site-links"

// Desktop or mobile for Pages (marketing designer, 2026-12-01): a switch at the right end of the Pages bar
// while a page is open, and a phone-sized view of the page. The choice holds from page to page and across visits
// (this browser only). Desktop shows the page as it is, in the studio; mobile shows it in a 390 × 844 frame
// (/web/frame?web-page=…, without the studio's menu), scrolling inside like a phone, in the studio's theme.

export type PageView = "desktop" | "mobile"

const KEY = "qd-studio-page-view"
const EVENT = "qd-page-view"
const PHONE = { width: 390, height: 844 }

function read(): PageView {
  try {
    return localStorage.getItem(KEY) === "mobile" ? "mobile" : "desktop"
  } catch {
    return "desktop"
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

export function usePageView() {
  const view = React.useSyncExternalStore(subscribe, read, () => "desktop" as PageView)
  const setView = React.useCallback((next: PageView) => {
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // No storage (a private window): the switch still works until the page reloads.
    }
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return [view, setView] as const
}

// The switch, in the Pages bar.
export function PageViewSwitch() {
  const [view, setView] = usePageView()
  return (
    <ToggleGroup
      aria-label="Page view"
      variant="outline"
      size="sm"
      spacing={0}
      value={[view]}
      onValueChange={(next: string[]) => next[0] && setView(next[0] as PageView)}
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
  )
}

// Around every page: the page itself on desktop, or the phone frame on mobile (its page isn't rendered twice).
export function PageViewport({ children }: { children: React.ReactNode }) {
  const [view] = usePageView()
  const pathname = usePathname()
  const { resolvedTheme } = useTheme()
  const slug = pathname.replace(/^\/pages\/?/, "").split("/")[0] ?? ""
  // The logo goes to the website's Home page, never the studio's home, and every other link of the website to the
  // studio's page for it (site-links.tsx).
  if (view === "desktop" || !slug)
    return (
      <SiteHomeProvider href="/pages/home">
        <SiteLinks />
        {children}
      </SiteHomeProvider>
    )
  const theme = resolvedTheme === "light" ? "light" : "dark"
  return (
    <div className="flex flex-1 flex-col items-center gap-3 bg-muted/40 px-6 py-6">
      <div
        className="overflow-hidden rounded-[2rem] border border-border bg-background shadow-sm"
        style={{ width: PHONE.width + 2, height: `min(${PHONE.height + 2}px, calc(100svh - 10rem))` }}
      >
        <iframe
          allow="clipboard-write"
          key={`${slug}-${theme}`}
          title={`${slug}, mobile`}
          src={`/web/frame?web-page=${encodeURIComponent(slug)}&theme=${theme}`}
          className="block h-full border-0"
          style={{ width: PHONE.width }}
        />
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        {PHONE.width} × {PHONE.height}
      </p>
    </div>
  )
}
