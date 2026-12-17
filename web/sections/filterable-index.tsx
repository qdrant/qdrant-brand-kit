"use client"

import * as React from "react"
import { ChevronDown, ChevronLeft, ChevronRight, Info, LayoutGrid, List, Search } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Checkbox } from "@qdrant/design-system/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@qdrant/design-system/components/ui/collapsible"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@qdrant/design-system/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@qdrant/design-system/components/ui/dropdown-menu"
import { RadioGroup, RadioGroupItem } from "@qdrant/design-system/components/ui/radio-group"
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@qdrant/design-system/components/ui/sheet"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@qdrant/design-system/components/ui/input-group"
import { cn } from "@qdrant/design-system/lib/utils"

import { customerLogos } from "../content/customer-logos"
import type { DirectoryItem, FacetGroup, SortOption } from "../content/listings"
import { ASSETS } from "../lib/assets"
import { CARD_LOGO, CustomerLogo } from "../lib/customer-logo"
import { HeroChart, HeroStat } from "../lib/hero-graph"
import { LinkButton } from "../lib/link-button"
import { MonoImage } from "../lib/mono-image"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { tabClass, tabListClass } from "../lib/tabs"
import { useTabRow } from "../lib/use-tab-row"

export type FilterableIndexProps = SectionProps & {
  // grid: the results start as cards; the reader can switch to a list.
  layout?: "grid"
  // Optional (proposal, PMM 2026-12-07): a heading block over the filters and results, for a directory inside a longer page.
  header?: HeaderProps
  // The sidebar's title, the filter groups and their options.
  filterTitle?: string
  groups: FacetGroup[]
  searchPlaceholder?: string
  clearLabel?: string
  // What the count says after its number: the items' name, [one, many], like ["story", "stories"] (design lead,
  // 2026-12-09: a count names what it counts; "results" until then), and what shows when nothing matches.
  countLabel?: [string, string]
  emptyText?: string
  // Optional ways to order the results (design lead, 2026-12-16): the first is the default. From lg a menu in the
  // toolbar, by the count, names the one in use; below lg they lead the Filters sheet.
  sortLabel?: string
  sorts?: SortOption[]
  items: DirectoryItem[]
}

type Selection = Record<string, string[]>

// A directory page's body (2026-11-21): filter groups with checkboxes on the left, then a search field, the result
// count, a grid or list toggle, and the cards, all on one page (no pagination on the website, design lead,
// 2026-11-24). Filtering runs in the browser over the items given:
// options in one group widen the results (any of them), groups narrow them (all groups).
export function FilterableIndex({
  header,
  filterTitle = "Filters",
  groups,
  searchPlaceholder = "Search",
  clearLabel = "Clear",
  countLabel = ["result", "results"],
  emptyText = "No results",
  sortLabel = "Sort by",
  sorts,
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
  const [sort, setSort] = React.useState(sorts?.[0]?.id)
  const sortOption = sorts?.find((s) => s.id === sort)
  // The entry whose summary is open (proposal, PMM 2026-12-08).
  const [opened, setOpened] = React.useState<DirectoryItem | null>(null)

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (q && !`${item.name} ${item.title} ${item.text ?? ""} ${item.tag ?? ""}`.toLowerCase().includes(q)) return false
      return Object.entries(selected).every(
        ([group, values]) => values.length === 0 || values.some((v) => item.facets[group]?.includes(v))
      )
    })
  }, [items, query, selected])

  // The results in the chosen order: by name, or by a group's option order, then by name; items without the facet last.
  const shown = React.useMemo(() => {
    if (!sortOption) return results
    const sign = sortOption.order === "desc" ? -1 : 1
    const byName = (a: DirectoryItem, b: DirectoryItem) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })
    if (sortOption.by === "name") return [...results].sort((a, b) => sign * byName(a, b))
    const order = groups.find((g) => g.id === sortOption.by)?.options ?? []
    const rank = (item: DirectoryItem) => {
      const i = order.indexOf(item.facets[sortOption.by]?.[0] ?? "")
      return i < 0 ? Infinity : i
    }
    return [...results].sort((a, b) => {
      const ra = rank(a)
      const rb = rank(b)
      if (ra !== rb) return ra === Infinity ? 1 : rb === Infinity ? -1 : sign * (ra - rb)
      return byName(a, b)
    })
  }, [results, sortOption, groups])
  // The open summary steps through the entries the filters show, in their order, and wraps around (product marketing lead,
  // 2026-12-08).
  const browsable = shown.filter((item) => item.detail)
  const at = opened ? browsable.findIndex((item) => item.href === opened.href) : -1
  const step = (by: number) => {
    if (at < 0 || browsable.length < 2) return
    setOpened(browsable[(at + by + browsable.length) % browsable.length] ?? null)
  }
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

  // A group folds to one row, its name and how many of its options are on (design lead, 2026-12-16: the filters stay out
  // of the way until a reader opens a group, as on qdrant.tech; every group was open until then).
  const groupRow = (label: string, on: React.ReactNode, children: React.ReactNode, key: string) => (
    <Collapsible key={key} className="border-t border-(--web-line)">
      <CollapsibleTrigger
        className={cn(
          type.small,
          "group flex w-full cursor-pointer items-center gap-2 py-4 text-left font-medium text-foreground outline-none hover:text-(--web-link) focus-visible:text-(--web-link)"
        )}
      >
        <span className="flex-1">{label}</span>
        {on}
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="pb-5">{children}</CollapsibleContent>
    </Collapsible>
  )

  // The filter groups: in the column beside the results from lg, and in the Filters sheet below it.
  const filterGroups = groups.map((group) => {
    const on = selected[group.id]?.length ?? 0
    return groupRow(
      group.label,
      on > 0 && (
        <span className="rounded-full bg-foreground/10 px-1.5 font-mono text-xs text-foreground tabular-nums" aria-label={`${on} on`}>
          {on}
        </span>
      ),
      <fieldset>
        <legend className="sr-only">{group.label}</legend>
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
      </fieldset>,
      group.id
    )
  })

  // Below lg the sort leads the Filters sheet, folded like a group, with the one in use beside its name.
  const sortGroup =
    sorts && sortOption
      ? groupRow(
          sortLabel,
          <span className="font-normal text-muted-foreground">{sortOption.label}</span>,
          <RadioGroup value={sort} onValueChange={(v) => setSort(v as string)} aria-label={sortLabel} className="gap-2.5">
            {sorts.map((s) => (
              <label key={s.id} className={cn(type.small, "flex cursor-pointer items-center gap-2.5 hover:text-foreground", s.id === sort && "text-foreground")}>
                <RadioGroupItem value={s.id} />
                <span className="flex-1">{s.label}</span>
              </label>
            ))}
          </RadioGroup>,
          "sort"
        )
      : null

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
      {header && (
        <div className="lg:col-span-2">
          <SectionHeader kicker={header.kicker} title={header.title} description={header.description} />
        </div>
      )}
      {/* Below lg the filters open in a sheet from the Filters button (responsiveness check, 2026-12-15: on phones and
          tablets the groups were a row that scrolled sideways with no cue, cutting Size, Geography and Use case). */}
      <aside className="hidden min-w-0 flex-col gap-6 lg:sticky lg:top-6 lg:flex">
        <div className="flex items-center justify-between gap-4">
          <h2 className={type.kicker}>{filterTitle}</h2>
          {active > 0 && (
            <Button variant="ghost" size="xs" onClick={clear}>
              {clearLabel}
            </Button>
          )}
        </div>
        {/* The groups in a column, each folded under a line (from lg; below lg they open in the Filters sheet). */}
        <div className="flex flex-col border-b border-(--web-line)">{filterGroups}</div>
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
            {/* Below lg: the Filters button, with how many are on, opening the groups in a sheet from the bottom, its
                own part scrolling, with Clear and the results' count to close it pinned under them. */}
            <Sheet>
              <SheetTrigger render={<Button variant="secondary" size="sm" className="lg:hidden" />}>
                {active > 0 ? `${filterTitle} (${active})` : filterTitle}
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[85dvh] gap-0 p-0 text-sm">
                <SheetHeader className="px-6 pt-6 pb-4">
                  <SheetTitle>{filterTitle}</SheetTitle>
                </SheetHeader>
                <div className="flex min-h-0 flex-col overflow-y-auto px-6">
                  {sortGroup}
                  {filterGroups}
                </div>
                <SheetFooter className="flex-row items-center justify-between gap-4 border-t border-(--web-line) px-6 py-4">
                  <Button variant="ghost" size="sm" onClick={clear} disabled={active === 0 && !query}>
                    {clearLabel}
                  </Button>
                  <SheetClose render={<Button size="sm" />}>
                    Show {results.length} {countLabel[results.length === 1 ? 0 : 1]}
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            <p className={cn(type.small, "max-lg:ml-auto")} aria-live="polite">
              <span className="font-mono text-foreground tabular-nums">{results.length}</span> {countLabel[results.length === 1 ? 0 : 1]}
            </p>
            {/* From lg: the sort in the toolbar, by the count, naming the one in use (design lead, 2026-12-16; the live
                page's select sat in the filter column, under "-- Select Sort --"). */}
            {sorts && sortOption && (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="secondary" size="sm" className="hidden lg:inline-flex" />}>
                  <span className="text-muted-foreground">{sortLabel}:</span>
                  {sortOption.label}
                  <ChevronDown aria-hidden data-icon="inline-end" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto min-w-48">
                  <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as string)}>
                    {sorts.map((s) => (
                      <DropdownMenuRadioItem key={s.id} value={s.id} closeOnClick>
                        {s.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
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
                {item.detail || item.hero ? (
                  <BenchmarkCard item={item} view={view} anyHero={items.some((i) => i.hero)} onOpen={() => setOpened(item)} />
                ) : item.image ? (
                  <DemoCard item={item} view={view} />
                ) : (
                  <CustomerCard item={item} view={view} />
                )}
              </li>
            ))}
          </ul>
        )}

      </div>

      {/* An entry's summary over the page (proposal, PMM 2026-12-08: the product marketing lead and the Head of Growth): the same fields for every
          entry, so results from anywhere read alike, with the source as the way out. */}
      <Dialog open={opened !== null} onOpenChange={(open) => !open && setOpened(null)}>
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-left sm:max-w-2xl md:p-8"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1)
            if (e.key === "ArrowLeft") step(-1)
          }}
        >
          {opened?.detail && (
            <>
              <DialogHeader className="gap-3 pr-8">
                <p className={cn(type.xsmall, "font-mono uppercase")}>
                  {[opened.facets.industry?.[0], opened.meta].filter(Boolean).join(" · ")}
                </p>
                <DialogTitle className={cn(heading.card, "text-xl")}>{opened.name}</DialogTitle>
                <DialogDescription className={cn(type.body, "text-foreground")}>{opened.title}</DialogDescription>
              </DialogHeader>
              {opened.hero && (
                <div className="grid gap-5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] sm:items-center">
                  <HeroChart hero={opened.hero} />
                  <HeroStat hero={opened.hero} size="dialog" />
                </div>
              )}
              <p className={cn(type.body, "text-foreground/85")}>{opened.detail.summary}</p>
              <dl className="grid grid-cols-1 border-t border-l border-(--web-line) sm:grid-cols-2">
                {opened.detail.facts.map((f) => (
                  <div key={f.label} className="flex flex-col gap-1 border-r border-b border-(--web-line) px-4 py-3">
                    <dt className={cn(type.xsmall, "font-mono uppercase")}>{f.label}</dt>
                    <dd className={cn(type.small, "text-foreground")}>{f.value}</dd>
                  </div>
                ))}
              </dl>
              {opened.detail.note && (
                <p className={cn(type.small, "flex items-start gap-2")}>
                  <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-(--web-indigo)" />
                  {opened.detail.note}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-(--web-line) pt-5">
                {browsable.length > 1 ? (
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon-sm" aria-label="Previous benchmark" onClick={() => step(-1)}>
                      <ChevronLeft />
                    </Button>
                    <span className={cn(type.xsmall, "min-w-14 text-center font-mono tabular-nums")} aria-live="polite">
                      {at + 1} of {browsable.length}
                    </span>
                    <Button variant="ghost" size="icon-sm" aria-label="Next benchmark" onClick={() => step(1)}>
                      <ChevronRight />
                    </Button>
                  </div>
                ) : (
                  <span />
                )}
                {opened.detail.source ? (
                  <LinkButton href={opened.detail.source.href} variant="secondary" className="shrink-0" onClick={() => setOpened(null)}>
                    {opened.detail.source.label}
                  </LinkButton>
                ) : (
                  <span className={type.xsmall}>No public link yet</span>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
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
            <CustomerLogo id={item.logo} version="color" optical={CARD_LOGO} className="hidden w-auto max-w-full light:block" />
            <CustomerLogo id={item.logo} version="light" optical={CARD_LOGO} className="w-auto max-w-full light:hidden" />
          </>
        ) : (
          <span className="font-display text-lg font-normal tracking-tight text-foreground">{item.name}</span>
        )}
      </span>
      {/* The title set like a paragraph, so the logo above it leads: regular instead of medium (design lead,
          2026-12-05), 16px at the paragraph's line height and in its color, indigo on hover (2026-12-16; 18px in the
          text color until then), a size off the heading scale the design lead keeps; data-heading-scale tells review:web. */}
      <h3 data-heading-scale="kept" className={cn(heading.card, "flex-1 [--web-heading-weight:var(--qd-font-weight-regular)] text-(length:--qd-font-size-16) leading-(--qd-line-height-150) text-muted-foreground group-hover:text-(--web-link)")}>
        {item.title}
      </h3>
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", type.xsmall, view === "grid" && "mt-auto border-t border-(--web-line) pt-3")}>
        {tag && <span className="font-mono uppercase">{tag}</span>}
        {item.meta && <span className="ml-auto">{item.meta}</span>}
      </div>
    </Plate>
  )
}

// A benchmark's card (proposal, PMM 2026-12-10, the benchmarks page: a teammate via the product marketing lead, after clickhouse.com/benchmarks):
// a small chart as the card's picture, the entry's name, then its headline figure and one line on what it measures;
// the title moves to the summary. A card with a summary is a button that opens it; without one it links to its source.
// An entry with no figure keeps its title, quieter when the list has charts.
function BenchmarkCard({ item, view, anyHero, onOpen }: { item: DirectoryItem; view: "grid" | "list"; anyHero: boolean; onOpen: () => void }) {
  return (
    <Plate
      {...(item.detail
        ? { as: "button" as const, type: "button" as const, "aria-haspopup": "dialog" as const, onClick: onOpen }
        : { as: "a" as const, href: item.href })}
      className={cn(
        "group flex flex-1 rounded-xl text-left outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)",
        view === "grid" ? "flex-col gap-4 p-5" : "flex-col gap-2 p-5 md:flex-row md:items-center md:gap-6"
      )}
    >
      {item.hero && view === "grid" && <HeroChart hero={item.hero} />}
      <span className={cn("font-display font-medium tracking-tight text-foreground", item.hero && view === "grid" ? "text-base" : "text-lg", view === "list" && "md:w-44 md:shrink-0")}>
        {item.name}
      </span>
      {/* With a hero graph (proposal, PMM 2026-12-10) the card leads with its chart, then the figure and its
          line; the title moves to the summary. An entry with no figure keeps its title, quieter. */}
      {item.hero?.stat && view === "grid" ? (
        <HeroStat hero={item.hero} className="flex-1" />
      ) : item.hero?.stat ? (
        <p className="flex flex-1 items-baseline gap-3">
          <span className="font-display text-2xl font-medium tracking-tight text-foreground group-hover:text-(--web-link)">{item.hero.stat}</span>
          <span className={cn(type.small, "text-foreground/85")}>{item.hero.label}</span>
        </p>
      ) : (
        <h3 className={cn(heading.card, "flex-1 text-(length:--qd-font-size-18) leading-snug group-hover:text-(--web-link)", (view === "list" || anyHero) && "text-(length:--qd-font-size-16) text-muted-foreground")}>
          {item.title}
        </h3>
      )}
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", type.xsmall, "text-foreground/70", view === "grid" && "mt-auto border-t border-(--web-line) pt-3")}>
        {item.facets.industry?.[0] && <span className="font-mono uppercase">{item.facets.industry[0]}</span>}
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
