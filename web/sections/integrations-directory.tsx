"use client"

import * as React from "react"
import { Search } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@qdrant/design-system/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@qdrant/design-system/components/ui/native-select"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Integration } from "../content/listings"
import { BrandLogo, hasBrandLogo } from "../lib/brand-logo"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { tabClass, tabListClass } from "../lib/tabs"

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

function Card({ item, showCategory }: { item: Integration; showCategory: boolean }) {
  return (
    <li className="flex">
      <Plate
        as="a"
        href={item.href}
        className="group flex flex-1 flex-col gap-3 rounded-xl p-5 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)"
      >
        {/* Its logo in one color, at an even optical size in a 32px row (design lead, 2026-12-02), above the name, so
            silent to screen readers. */}
        {item.logo && hasBrandLogo(item.logo) && (
          <span className="flex h-8 items-center">
            <BrandLogo id={item.logo} decorative optical={{ area: 1000, max: 32 }} className="max-w-36 text-foreground" />
          </span>
        )}
        <div className="flex items-start justify-between gap-3">
          <h3 className={cn(heading.card, "group-hover:text-(--web-link)")}>{item.name}</h3>
          {showCategory && (
            <span className="shrink-0 rounded-sm border border-(--web-line) px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground uppercase">
              {item.category}
            </span>
          )}
        </div>
        {item.text && <p className={cn(type.small, "line-clamp-3")}>{item.text}</p>}
      </Plate>
    </li>
  )
}

const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"

// A directory of integrations (2026-11-21): category tabs with their counts, a search field, and cards with the
// name, a line and the category. All shows every category in its own group; a tab or a search shows one flat grid.
// Filtering runs in the browser over the items given.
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
          {/* On phones the categories are a select (design lead, 2026-12-02): six tabs with counts took three lines. */}
          <NativeSelect
            aria-label="Category"
            value={active}
            onChange={(e) => setActive(e.target.value)}
            className="w-full md:hidden"
          >
            {tabs.map((tab) => (
              <NativeSelectOption key={tab.id} value={tab.id}>
                {tab.label} ({tab.count})
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <div role="tablist" aria-label="Categories" className={cn(tabListClass, "hidden self-start md:inline-flex lg:self-auto")}>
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
          <InputGroup className="h-10 bg-card lg:max-w-xs">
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
        ) : active === "all" && !q ? (
          <div className="flex flex-col gap-12">
            {categories.map((category) => {
              const list = items.filter((item) => item.category === category)
              if (!list.length) return null
              return (
                <section key={category} className="flex flex-col gap-5" aria-label={category}>
                  <div className="flex items-baseline gap-3">
                    <h2 className={heading.card}>{category}</h2>
                    <span className="font-mono text-sm text-muted-foreground tabular-nums">{list.length}</span>
                  </div>
                  <ul className={grid}>
                    {list.map((item) => (
                      <Card key={item.href} item={item} showCategory={false} />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        ) : (
          <ul className={grid}>
            {results.map((item) => (
              <Card key={item.href} item={item} showCategory={active === "all"} />
            ))}
          </ul>
        )}
      </div>
    </Section>
  )
}
