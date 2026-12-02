"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { cn } from "@qdrant/design-system/lib/utils"
import { ProductApp, ProductPart } from "@qdrant/product/app"
import { BackupScheduleCard } from "@qdrant/product/console/backups"
import { ClusterPickCard } from "@qdrant/product/console/clusters"
import { RamChart } from "@qdrant/product/console/metrics"
import { parts, screens } from "@qdrant/product/screens"
import { BrowserWindow } from "@qdrant/web/visuals/browser-window"
import {
  ProductCallout,
  ProductCard,
  ProductInset,
} from "@qdrant/web/visuals/product-frame"
import { windowLooks } from "@qdrant/web/visuals/window-looks"

// The App page (design lead, 2026-11-30): the product UI library (@qdrant/product). Screens: each screen as the
// whole app, interactive, in dark and light (or one), at desktop or phone width; the side menu, tabs and rows move
// between screens as in the product. Parts: each section of the UI that a card can show on its own. Containers: the
// ways a screen sits on a website page, side by side on one screen, the recommended ones marked (exploring). Windows:
// looks for the browser window, after sites on Mobbin, to compare (exploring, design lead, 2026-11-30).

type View = "screens" | "parts" | "containers" | "windows"
type Themes = "both" | "dark" | "light"
type Width = "desktop" | "phone"

const views: { value: View; label: string }[] = [
  { value: "screens", label: "Screens" },
  { value: "parts", label: "Parts" },
  { value: "containers", label: "Containers" },
  { value: "windows", label: "Windows" },
]

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex items-center gap-1 rounded-md border p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-sm px-3 py-1 text-sm",
            value === o.value
              ? "bg-muted font-semibold text-foreground"
              : "text-muted-foreground hover:bg-muted/60"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function useParam<T extends string>(name: string, fallback: T) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const value = (params.get(name) as T | null) ?? fallback
  const set = (next: T) => {
    const p = new URLSearchParams(params.toString())
    p.set(name, next)
    router.replace(`${pathname}?${p.toString()}`, { scroll: false })
  }
  return [value, set] as const
}

const themesOf = (themes: Themes) =>
  themes === "both" ? (["dark", "light"] as const) : ([themes] as const)

function ScreensView({ themes, width }: { themes: Themes; width: Width }) {
  const [id, setId] = useParam("screen", screens[0]!.id)
  const entry = screens.find((s) => s.id === id) ?? screens[0]!
  const apps = [...new Set(screens.map((s) => s.app))]
  return (
    <div className="flex min-h-0 flex-1">
      <nav
        aria-label="Screens"
        className="flex w-60 shrink-0 flex-col gap-4 border-r p-3"
      >
        {apps.map((app) => (
          <div key={app} className="flex flex-col gap-1">
            <p className="px-2 text-xs font-medium text-muted-foreground uppercase">
              {app}
            </p>
            {screens
              .filter((s) => s.app === app)
              .map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-current={s.id === entry.id ? "page" : undefined}
                  onClick={() => setId(s.id)}
                  className={cn(
                    "rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
                    s.id === entry.id
                      ? "bg-muted font-semibold"
                      : "text-muted-foreground"
                  )}
                >
                  {s.name}
                </button>
              ))}
          </div>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-auto p-6">
        <div className="flex flex-col gap-1">
          <p className="text-lg font-semibold">
            {entry.app}: {entry.name}
          </p>
          <p className="text-sm text-muted-foreground">{entry.description}</p>
          <p className="font-mono text-xs text-muted-foreground">
            Labels from {entry.source} · {"<ProductApp start={"}
            {JSON.stringify(entry.start)}
            {"}"}
            {" />"}
          </p>
        </div>
        {themesOf(themes).map((theme) => (
          <section key={theme} className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground uppercase">
              {theme}
            </p>
            {width === "phone" ? (
              // A phone sees the desktop app in the website's window, running off the screen's edge, never the
              // app's own phone layout (design lead, 2026-11-30).
              <div
                data-web
                data-context="marketing"
                data-theme={theme}
                className="w-[390px] overflow-hidden rounded-lg border"
              >
                <div
                  data-theme={theme}
                  className="bg-background py-8 pl-6 text-foreground"
                >
                  <BrowserWindow
                    label={`${entry.app}: ${entry.name}`}
                    width={1200}
                    height={760}
                  >
                    <ProductApp
                      key={`${entry.id}-${theme}`}
                      start={entry.start}
                      scroll
                    />
                  </BrowserWindow>
                </div>
              </div>
            ) : (
              <div
                data-theme={theme}
                className="h-[800px] w-full min-w-[1100px] overflow-hidden rounded-lg border"
              >
                <ProductApp
                  key={`${entry.id}-${theme}`}
                  start={entry.start}
                  scroll
                />
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

function PartsView({ themes, width }: { themes: Themes; width: Width }) {
  return (
    <div className="flex flex-col gap-10 overflow-auto p-6">
      {parts.map((part) => (
        <section key={part.id} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold">
              {part.app}: {part.name}
            </p>
            <p className="text-sm text-muted-foreground">
              {part.description} Labels from {part.source}.
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-4">
            {themesOf(themes).map((theme) => (
              <div
                key={theme}
                data-theme={theme}
                className="overflow-hidden rounded-lg border bg-background p-8"
                style={{ width: width === "phone" ? 390 : part.width + 66 }}
              >
                <ProductPart start={part.start}>{part.render()}</ProductPart>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

const containers: {
  name: string
  use: string
  recommended?: string
  render: () => React.ReactNode
}[] = [
  {
    name: "Window",
    use: "A whole screen: the app with its side menu and top bar in a browser window, fading into the page. Interactive; `still` makes it one image.",
    recommended: "For a screen",
    render: () => (
      <BrowserWindow
        label="Qdrant Cloud Console: a cluster's Metrics tab"
        width={1200}
        height={760}
        maxWidth={600}
      >
        <ProductApp
          start={{
            screen: "cluster",
            cluster: "specific-gecko-rose",
            tab: "metrics",
          }}
        />
      </BrowserWindow>
    ),
  },
  {
    name: "Card",
    use: "One section of a screen on its own (a dialog, a chart, a list), floating on the frame's surface at its own size.",
    recommended: "For a section",
    render: () => (
      <ProductCard
        label="Qdrant Cloud Console: Set up Backup Schedule dialog"
        width={512}
      >
        <ProductPart>
          <BackupScheduleCard />
        </ProductPart>
      </ProductCard>
    ),
  },
  {
    name: "Card, picked up",
    use: "A list on a card with the row under the pointer lifted out of it (the Hybrid Cloud page). For a list a section talks about.",
    render: () => (
      <ProductCard
        label="Qdrant Cloud Console: the cluster list, one row picked up"
        width={576}
      >
        <ProductPart>
          <ClusterPickCard className="shadow-none" />
        </ProductPart>
      </ProductCard>
    ),
  },
  {
    name: "Inset",
    use: "A corner of a screen: the app set in from the frame's top-left corner and cut at its right and bottom (the Resilience page's Figma).",
    render: () => (
      <ProductInset
        label="Qdrant Cloud Console: a cluster's overview"
        width={1100}
        height={810}
        zoom={0.5}
      >
        <ProductApp
          start={{
            screen: "cluster",
            cluster: "ultimate-cluster-name",
            tab: "overview",
          }}
        />
      </ProductInset>
    ),
  },
  {
    name: "Callout",
    use: "A screen and the part a section talks about: the app still in its window, the part lifted out over its lower right, interactive.",
    render: () => (
      <ProductCallout
        label="Qdrant Cloud Console: a cluster's Metrics tab"
        width={1200}
        height={760}
        maxWidth={600}
        partLabel="Qdrant Cloud Console: the RAM chart"
        partWidth={560}
        part={
          <ProductPart>
            <RamChart />
          </ProductPart>
        }
      >
        <ProductApp
          start={{
            screen: "cluster",
            cluster: "specific-gecko-rose",
            tab: "metrics",
          }}
        />
      </ProductCallout>
    ),
  },
]

function ContainersView({ themes, width }: { themes: Themes; width: Width }) {
  return (
    <div className="flex flex-col gap-10 overflow-auto p-6">
      <p className="max-w-3xl text-sm text-muted-foreground">
        Where a product screen sits on a website page: options to compare, not
        decisions (design lead, 2026-11-30). Shown on the website&apos;s
        surface, in data-web and the marketing context; the screens inside are
        product UI, indigo. The containers live in
        web/visuals/browser-window.tsx and product-frame.tsx.
      </p>
      {containers.map((c) => (
        <section key={c.name} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-2 text-lg font-semibold">
              {c.name}
              {c.recommended && <Badge>Recommended · {c.recommended}</Badge>}
            </p>
            <p className="max-w-3xl text-sm text-muted-foreground">{c.use}</p>
          </div>
          <div className="flex flex-wrap items-start gap-4">
            {themesOf(themes).map((theme) => (
              <div
                key={theme}
                data-web
                data-context="marketing"
                data-theme={theme}
                className="overflow-hidden rounded-lg border"
                style={{ width: width === "phone" ? 390 : 660 }}
              >
                {/* The theme again inside data-web, so the website's surfaces follow it under the studio's own theme. */}
                <div
                  data-theme={theme}
                  className="flex justify-center bg-background p-6 text-foreground"
                >
                  {c.render()}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function WindowsView({ themes, width }: { themes: Themes; width: Width }) {
  return (
    <div className="flex flex-col gap-10 overflow-auto p-6">
      <p className="max-w-3xl text-sm text-muted-foreground">
        Looks for the browser window that holds a product screen on the website:
        its frame and what sits around it, each after a site on Mobbin, in the
        brand&apos;s palette and the website&apos;s lines. Options to compare,
        not decisions (design lead, 2026-11-30). The glass frame, W-02&apos;s
        without its backdrop, is the website&apos;s since 2026-12-01. The looks
        live in web/visuals/window-looks.tsx, the frames in browser-window.tsx.
      </p>
      {windowLooks.map((look) => (
        <section key={look.code} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-2 text-lg font-semibold">
              <span className="font-mono text-sm text-muted-foreground">
                {look.code}
              </span>
              {look.name}
            </p>
            <p className="max-w-3xl text-sm text-muted-foreground">
              {look.idea} After{" "}
              <a
                href={look.inspiration.url}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                {look.inspiration.site}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-4">
            {themesOf(themes).map((theme) => (
              <div
                key={theme}
                data-web
                data-context="marketing"
                data-theme={theme}
                className="overflow-hidden rounded-lg border"
                style={{ width: width === "phone" ? 390 : 660 }}
              >
                <div
                  data-theme={theme}
                  className="flex justify-center bg-background pt-8 text-foreground"
                >
                  {look.render({
                    label: "Qdrant Cloud Console: a cluster's overview",
                    width: 1200,
                    height: 760,
                    children: (
                      <ProductApp
                        start={{
                          screen: "cluster",
                          cluster: "specific-gecko-rose",
                          tab: "overview",
                        }}
                      />
                    ),
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function ProductGallery() {
  const [view, setView] = useParam<View>("view", "screens")
  const [themes, setThemes] = useParam<Themes>("theme", "both")
  const [width, setWidth] = useParam<Width>("width", "desktop")
  return (
    <div className="flex h-[calc(100svh-3rem)] flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b px-4 py-2">
        <nav aria-label="App views" className="flex items-center gap-1">
          {views.map((v) => (
            <button
              key={v.value}
              type="button"
              aria-current={view === v.value ? "page" : undefined}
              onClick={() => setView(v.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm hover:bg-muted",
                view === v.value
                  ? "bg-muted font-semibold text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {v.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Segmented
            label="Themes"
            value={themes}
            onChange={setThemes}
            options={[
              { value: "both", label: "Both" },
              { value: "dark", label: "Dark" },
              { value: "light", label: "Light" },
            ]}
          />
          <Segmented
            label="Width"
            value={width}
            onChange={setWidth}
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "phone", label: "Phone" },
            ]}
          />
        </div>
      </header>
      {view === "screens" && <ScreensView themes={themes} width={width} />}
      {view === "parts" && <PartsView themes={themes} width={width} />}
      {view === "containers" && (
        <ContainersView themes={themes} width={width} />
      )}
      {view === "windows" && <WindowsView themes={themes} width={width} />}
    </div>
  )
}
