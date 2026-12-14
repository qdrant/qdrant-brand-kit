"use client"

import * as React from "react"
import { LayoutGrid, List, Search } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Checkbox } from "@qdrant/design-system/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@qdrant/design-system/components/ui/input-group"
import { cn } from "@qdrant/design-system/lib/utils"

import { customerLogos } from "../content/customer-logos"
import type { DirectoryItem, FacetGroup } from "../content/listings"
import { ASSETS } from "../lib/assets"
import { CustomerLogo } from "../lib/customer-logo"
import { MonoImage } from "../lib/mono-image"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"
import { tabClass, tabListClass } from "../lib/tabs"
import { useTabRow } from "../lib/use-tab-row"

// A customer's logo in a card, at an even optical size in a 32px row (design lead, 2026-12-05, like the integrations'
// logos): about the same area each, so a wide wordmark is shorter than a squarer mark; between 14 and 32px tall.
function logoHeight(id: string) {
  const data = customerLogos.find((l) => l.id === id)
  const ratio = data ? data.width / data.height : 4
  return Math.round(Math.min(32, Math.max(14, Math.sqrt(1000 / ratio))))
}

export type FilterableIndexProps = SectionProps & {
  // grid: the results start as cards; the reader can switch to a list.
  layout?: "grid"
  // The sidebar's title, the filter groups and their options.
  filterTitle?: string
  groups: FacetGroup[]
  searchPlaceholder?: string
  clearLabel?: string
  // What the count says after its number: the items' name, [one, many], like ["story", "stories"] (design lead,
  // 2026-12-09: a count names what it counts; "results" until then), and what shows when nothing matches.
  countLabel?: [string, string]
  emptyText?: string
  items: DirectoryItem[]
}

type Selection = Record<string, string[]>

// A directory page's body (2026-11-21): filter groups with checkboxes on the left, then a search field, the result
// count, a grid or list toggle, and the cards, all on one page (no pagination on the website, design lead,
// 2026-11-24). Filtering runs in the browser over the items given:
// options in one group widen the results (any of them), groups narrow them (all groups).
export function FilterableIndex({
  filterTitle = "Filters",
  groups,
  searchPlaceholder = "Search",
  clearLabel = "Clear",
  countLabel = ["result", "results"],
  emptyText = "No results",
  items,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: FilterableIndexProps) {
  const tabRow = useTabRow()
  const [selected, setSelected] = React.useState<Selection>({})
  const [query, setQuery] = React.useState("")
  const [view, setView] = React.useState<"grid" | "list">("grid")

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (q && !`${item.name} ${item.title} ${item.text ?? ""} ${item.tag ?? ""}`.toLowerCase().includes(q)) return false
      return Object.entries(selected).every(
        ([group, values]) => values.length === 0 || values.some((v) => item.facets[group]?.includes(v))
      )
    })
  }, [items, query, selected])

  const shown = results
  const active = Object.values(selected).reduce((n, v) => n + v.length, 0)

  const toggle = (group: string, option: string, on: boolean) => {
    setSelected((s) => {
      const list = s[group] ?? []
      return { ...s, [group]: on ? [...list, option] : list.filter((o) => o !== option) }
    })
  }
  const clear = () => {
    setSelected({})
    setQuery("")
  }

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={cn("overflow-visible", className)}
      innerClassName="grid grid-cols-1 items-start gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12"
    >
      <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className={type.kicker}>{filterTitle}</h2>
          {active > 0 && (
            <Button variant="ghost" size="xs" onClick={clear}>
              {clearLabel}
            </Button>
          )}
        </div>
        {/* On phones the groups sit in a scrolling row of columns, so the results stay near the top. */}
        <div className="-mx-6 flex gap-8 overflow-x-auto px-6 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0">
          {groups.map((group) => (
            <fieldset key={group.id} className="flex min-w-44 flex-col gap-3 lg:border-t lg:border-(--web-line) lg:py-5">
              <legend className="contents">
                <span className={cn(type.small, "font-medium text-foreground")}>{group.label}</span>
              </legend>
              <ul className="flex flex-col gap-2.5">
                {group.options.map((option) => {
                  const checked = selected[group.id]?.includes(option) ?? false
                  const count = items.filter((item) => item.facets[group.id]?.includes(option)).length
                  return (
                    <li key={option}>
                      <label className={cn(type.small, "flex cursor-pointer items-center gap-2.5 hover:text-foreground", checked && "text-foreground")}>
                        <Checkbox checked={checked} onCheckedChange={(on) => toggle(group.id, option, on === true)} />
                        <span className="flex-1">{option}</span>
                        <span className="font-mono text-xs tabular-nums">{count}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </fieldset>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <InputGroup className="bg-card sm:max-w-sm">
            <InputGroupAddon>
              <Search className="size-4" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(e) => {
                setQuery(e.target.value)
              }}
            />
          </InputGroup>
          <div className="flex items-center justify-between gap-4 sm:ml-auto">
            <p className={type.small} aria-live="polite">
              <span className="font-mono text-foreground tabular-nums">{results.length}</span> {countLabel[results.length === 1 ? 0 : 1]}
            </p>
            <div role="group" aria-label="View" ref={tabRow} className={tabListClass}>
              {(["grid", "list"] as const).map((v) => {
                const Glyph = v === "grid" ? LayoutGrid : List
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    aria-label={v === "grid" ? "Grid" : "List"}
                    onClick={() => setView(v)}
                    className={tabClass(view === v, "grid size-8 place-items-center p-0")}
                  >
                    <Glyph className="size-4" aria-hidden />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {shown.length === 0 ? (
          <Plate className="flex flex-col items-center gap-4 rounded-xl px-6 py-16 text-center">
            <p className={type.body}>{emptyText}</p>
            <Button variant="secondary" onClick={clear}>
              {clearLabel}
            </Button>
          </Plate>
        ) : (
          <ul className={cn(view === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "flex flex-col gap-3")}>
            {shown.map((item) => (
              <li key={item.href} className="flex">
                {item.image ? <DemoCard item={item} view={view} /> : <CustomerCard item={item} view={view} />}
              </li>
            ))}
          </ul>
        )}

      </div>
    </Section>
  )
}

// A link off the site opens in a new tab, as everywhere on the website.
const external = (href: string) => (/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})

// A customer story's card: the whole card is its link.
function CustomerCard({ item, view }: { item: DirectoryItem; view: "grid" | "list" }) {
  const tag = item.tag ?? item.facets.industry?.[0]
  return (
    <Plate
      as="a"
      href={item.href}
      {...external(item.href)}
      className={cn(
        "group flex flex-1 rounded-xl outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)",
        view === "grid" ? "flex-col gap-4 p-5" : "flex-col gap-2 p-5 md:flex-row md:items-center md:gap-6"
      )}
    >
      {/* The company's logo in its colors on light and in white on dark, where most color files lose their
          dark parts (design lead, 2026-12-05); its name stands in when the library has no logo for it (Bloop,
          whose logo on the site is a PNG). */}
      <span className={cn("flex h-8 items-center", view === "list" && "md:w-44 md:shrink-0")}>
        {item.logo && customerLogos.some((l) => l.id === item.logo) ? (
          <>
            <CustomerLogo id={item.logo} version="color" className="hidden w-auto max-w-36 light:block" style={{ height: logoHeight(item.logo) }} />
            <CustomerLogo id={item.logo} version="light" className="w-auto max-w-36 light:hidden" style={{ height: logoHeight(item.logo) }} />
          </>
        ) : (
          <span className="font-display text-lg font-normal tracking-tight text-foreground">{item.name}</span>
        )}
      </span>
      {/* The title one weight under the website's headings, regular instead of medium, so the logo above it
          leads (design lead, 2026-12-05), at 18px, a size off the heading scale the design lead keeps (2026-12-09);
          data-heading-scale tells review:web. */}
      <h3 data-heading-scale="kept" className={cn(heading.card, "flex-1 [--web-heading-weight:var(--qd-font-weight-regular)] text-(length:--qd-font-size-18) leading-snug group-hover:text-(--web-link)", view === "list" && "text-(length:--qd-font-size-16)")}>
        {item.title}
      </h3>
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", type.xsmall, view === "grid" && "mt-auto border-t border-(--web-line) pt-3")}>
        {tag && <span className="font-mono uppercase">{tag}</span>}
        {item.meta && <span className="ml-auto">{item.meta}</span>}
      </div>
    </Plate>
  )
}

// A demo's card (2026-12-05, the Demo page): the screenshot of the running app on top, its title (the link to the
// demo, stretched over the card so the whole card opens it), its line, then its category and a link to its code on
// GitHub in the footer, like qdrant.tech's demo cards. The GitHub link sits above the stretched link, so it stays its
// own target, with its own focus ring: the card's ring shows only for the title's link (the review, 2026-12-09). In the list, the screenshot is a small cover beside the text from md.
function DemoCard({ item, view }: { item: DirectoryItem; view: "grid" | "list" }) {
  const tag = item.tag ?? item.facets.industry?.[0]
  return (
    <Plate
      interactive
      className={cn(
        "group relative flex flex-1 rounded-xl p-5 has-[h3>a:focus-visible]:ring-(length:--qd-ui-focus-width) has-[h3>a:focus-visible]:ring-(--qd-ui-focus-color)",
        view === "grid" ? "flex-col gap-4" : "flex-col gap-4 md:flex-row md:items-center md:gap-6"
      )}
    >
      <img
        src={item.image}
        alt=""
        loading="lazy"
        decoding="async"
        width={800}
        height={296}
        className={cn("aspect-[200/74] w-full rounded-lg border border-(--web-line) object-cover", view === "list" && "md:w-56 md:shrink-0")}
      />
      <div className="flex flex-1 flex-col gap-2 self-stretch">
        <h3 className={cn(heading.card, "leading-snug group-hover:text-(--web-link)")}>
          <a href={item.href} {...external(item.href)} className="outline-none after:absolute after:inset-0 after:rounded-xl">
            {item.title}
          </a>
        </h3>
        {item.text && <p className={type.small}>{item.text}</p>}
        <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", type.xsmall, "mt-auto border-t border-(--web-line) pt-3")}>
          {tag && <span className="font-mono uppercase">{tag}</span>}
          {item.github && (
            <a
              href={item.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${item.name} on GitHub`}
              className="relative z-10 ml-auto grid size-8 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)"
            >
              <MonoImage src={`${ASSETS}/social/github.svg`} label="GitHub" className="size-4" />
            </a>
          )}
        </div>
      </div>
    </Plate>
  )
}
