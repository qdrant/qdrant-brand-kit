"use client"

import * as React from "react"
import { Search } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@qdrant/design-system/components/ui/input-group"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Integration } from "../content/listings"
import { BrandLogo, brandLogo, hasBrandLogo } from "../lib/brand-logo"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { tabClass, tabListClass } from "../lib/tabs"
import { useTabRow } from "../lib/use-tab-row"

export type IntegrationsDirectoryProps = SectionProps & {
  header?: HeaderProps
  // The tab that shows everything, and the categories in order.
  allLabel?: string
  categories: string[]
  searchPlaceholder?: string
  // What shows when the search matches nothing.
  emptyText?: string
  items: Integration[]
}

function Card({ item }: { item: Integration }) {
  const logo = item.logo && hasBrandLogo(item.logo) ? brandLogo(item.logo) : undefined
  return (
    <li className="flex">
      <Plate
        as="a"
        href={item.href}
        className="group flex flex-1 flex-col gap-3 rounded-xl p-5 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)"
      >
        {/* Its logo in one color, at an even optical size in a 32px row (design lead, 2026-12-02), above the name, so
            silent to screen readers. A logo that spells the name in full stands for it: the name stays for screen readers
            only, and the logo takes twice the area, as the card's title (design lead, 2026-12-09). */}
        {logo && (
          <span className="flex h-8 items-center">
            <BrandLogo id={logo.id} decorative optical={{ area: logo.wordmark ? 2000 : 1000, max: 32 }} className="max-w-40 text-foreground" />
          </span>
        )}
        <h3 className={cn(heading.card, "group-hover:text-(--web-link)", logo?.wordmark && "sr-only")}>{item.name}</h3>
        {item.text && <p className={cn(type.small, "line-clamp-3")}>{item.text}</p>}
      </Plate>
    </li>
  )
}

const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"

// A directory of integrations (2026-11-21): category tabs with their counts, a search field, and cards with the
// name and a line. The cards are always grouped under their category's heading and count: All shows every category,
// a tab its own, a search the categories it matches, so the view keeps one shape (design lead, 2026-12-05; a tab or a
// search showed one flat grid with a tag on each card until then). Filtering runs in the browser over the items given.
export function IntegrationsDirectory({
  header,
  allLabel = "All",
  categories,
  searchPlaceholder = "Search",
  emptyText = "No results",
  items,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: IntegrationsDirectoryProps) {
  const [active, setActive] = React.useState<string>("all")
  const tabRow = useTabRow()
  const [query, setQuery] = React.useState("")
  const q = query.trim().toLowerCase()

  const matches = (item: Integration) =>
    !q || `${item.name} ${item.text ?? ""} ${item.category}`.toLowerCase().includes(q)
  const inTab = items.filter((item) => active === "all" || item.category === active)
  const results = inTab.filter(matches)
  const count = (category: string) => items.filter((item) => item.category === category && matches(item)).length
  const tabs = [{ id: "all", label: allLabel, count: items.filter(matches).length }, ...categories.map((c) => ({ id: c, label: c, count: count(c) }))]

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={className}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)"
    >
      {header && <SectionHeader kicker={header.kicker} title={header.title} description={header.description} />}

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Categories" ref={tabRow} className={cn(tabListClass, "self-start lg:self-auto")}>
            {tabs.map((tab) => {
              const on = tab.id === active
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(tab.id)}
                  className={tabClass(on, "flex items-center gap-2")}
                >
                  {tab.label}
                  <span className="tabular-nums text-muted-foreground">{tab.count}</span>
                </button>
              )
            })}
          </div>
          <InputGroup className="bg-card lg:max-w-xs">
            <InputGroupAddon>
              <Search className="size-4" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(e) => setQuery(e.target.value)}
            />
          </InputGroup>
        </div>

        {results.length === 0 ? (
          <Plate className="rounded-xl px-6 py-16 text-center">
            <p className={type.body}>{emptyText}</p>
          </Plate>
        ) : (
          <div className="flex flex-col gap-12">
            {/* The listed categories in their order, then any category an item has that isn't listed, so no item
                disappears (the review, 2026-12-09). */}
            {[...categories, ...new Set(results.map((item) => item.category).filter((c) => !categories.includes(c)))].map((category) => {
              const list = results.filter((item) => item.category === category)
              if (!list.length) return null
              return (
                <section key={category} className="flex flex-col gap-5" aria-label={category}>
                  <div className="flex items-baseline gap-3">
                    <h2 className={heading.card}>{category}</h2>
                    <span className="font-mono text-sm text-muted-foreground tabular-nums">{list.length}</span>
                  </div>
                  <ul className={grid}>
                    {list.map((item) => (
                      <Card key={item.href} item={item} />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </Section>
  )
}
