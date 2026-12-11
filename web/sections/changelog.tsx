"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { Inline } from "../lib/inline"
import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"
import { Node } from "../lib/node"
import {
  FilterTabs,
  ProductTag,
  productColor,
  type ProductOption,
} from "../lib/product-filter"
import { Contents } from "./article"

// An entry in a product changelog (2026-12-02, qdrant.tech's /changelog/): one release or update of one product, its
// date, its title (a version or a name), its kind (Release, Patch), and its highlights or a line, with its links.
export type ChangelogEntry = {
  id: string
  product: string
  date: string
  title: string
  kind?: string
  highlights?: string[]
  text?: string
  links: Link[]
}

export type ChangelogProps = SectionProps & {
  // The whole site's changelog (2026-12-02, qdrant.tech's /changelog/): several products' entries grouped by month down
  // the line, with a product filter and a year filter, each tab with its count. Its one layout since 2026-12-05, when
  // the design lead kept it and dropped the timeline and compact layouts.
  // The entries (newest first), the products they belong to (the first is chosen at first), and what shows when a
  // product has nothing in a year.
  entries: ChangelogEntry[]
  products: ProductOption[]
  emptyText?: string
}

// "2026-11-16" as "Nov 16" and as "November 2026", in UTC.
const dayOf = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`))
const monthOf = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`))

// A title that is a version (v1.20.3, 1.17.0) sits beside the product's name; any other title is the entry's heading.
const isVersion = (title: string) => /^v?\d+(\.\d+)+$/.test(title)

// The feed: filters, then the chosen product's entries for the chosen year, a month heading over each month's entries
// down the line. Filtering runs in the browser over the entries given.
function Feed({
  entries,
  products,
  emptyText,
}: {
  entries: ChangelogEntry[]
  products: ProductOption[]
  emptyText?: string
}) {
  const years = [...new Set(entries.map((e) => e.date.slice(0, 4)))]
    .sort()
    .reverse()
  const [product, setProduct] = React.useState(products[0]?.id ?? "")
  const [year, setYear] = React.useState(years[0] ?? "")
  const inYear = entries.filter((e) => e.date.startsWith(year))
  const shown = inYear.filter((e) => e.product === product)
  const months: { label: string; items: ChangelogEntry[] }[] = []
  for (const e of shown) {
    const label = monthOf(e.date)
    const month = months.find((m) => m.label === label)
    if (month) month.items.push(e)
    else months.push({ label, items: [e] })
  }
  const byId = new Map(products.map((p) => [p.id, p]))

  const monthId = (label: string) =>
    `month-${label.toLowerCase().replace(/\s+/g, "-")}`

  return (
    // The feed in a 768px column (design lead, 2026-12-05) and, from lg, the months as contents on its right, like a
    // blog post's, so a reader can jump to a point in time; the two together at the center of the page, 96px apart
    // (design lead, 2026-12-09). The contents follow the filters: the months of the chosen product and year.
    <div className="grid grid-cols-1 items-start lg:grid-cols-[minmax(0,48rem)_16rem] lg:justify-center lg:gap-x-(--qd-spacing-96)">
      {months.length > 1 && (
        <aside className="hidden min-w-0 lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1 lg:block lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto">
          <Contents
            entries={months.map((m) => ({
              id: monthId(m.label),
              label: m.label,
              level: 2,
            }))}
          />
        </aside>
      )}
      <div className="flex w-full min-w-0 flex-col gap-12 lg:col-start-1 lg:row-start-1">
        <div className="flex flex-wrap items-center gap-3">
          <FilterTabs
            label="Filter by product"
            options={products.map((p) => ({
              ...p,
              count: inYear.filter((e) => e.product === p.id).length,
            }))}
            value={product}
            onChange={setProduct}
          />
          {/* The year filter only once there's a year to choose: a toggle with one option reads as broken (design
            lead, 2026-12-09). */}
          {years.length > 1 && (
            <FilterTabs
              label="Filter by year"
              options={years.map((y) => ({
                id: y,
                label: y,
                count: entries.filter((e) => e.date.startsWith(y)).length,
              }))}
              value={year}
              onChange={setYear}
            />
          )}
        </div>
        {months.length === 0 && emptyText && (
          <p className={type.body}>{emptyText}</p>
        )}
        {months.map((month, m) => (
          <section key={month.label} className="flex flex-col gap-8">
            <h2
              id={monthId(month.label)}
              className={cn(heading.card, "scroll-mt-24")}
            >
              {month.label}
            </h2>
            {/* The date right beside its node, 16px from it, in a 4rem column (design lead, 2026-12-05); each node in its
              product's color, the newest full and the rest softer. From md the date and the node center on the product's
              pill (24px tall) beside them; on phones the node centers on the date, which has its own row. */}
            <ol className="relative flex flex-col">
              <span
                aria-hidden
                className="absolute top-2 bottom-0 left-[3px] w-px bg-(--web-line) md:left-[calc(4rem+3px)]"
              />
              {month.items.map((e, i) => {
                const p = byId.get(e.product)
                const version = isVersion(e.title)
                return (
                  <li
                    key={e.id}
                    id={e.id}
                    className="relative grid gap-3 pb-12 pl-8 last:pb-0 md:grid-cols-[4rem_minmax(0,1fr)] md:gap-0 md:pl-0"
                  >
                    <Node
                      clear
                      quiet={!(m === 0 && i === 0)}
                      color={p ? productColor(p.tone) : undefined}
                      className="absolute top-1.5 left-0 md:top-2 md:left-16"
                    />
                    <time
                      dateTime={e.date}
                      className="text-sm text-muted-foreground md:pr-4 md:text-right md:leading-6"
                    >
                      {dayOf(e.date)}
                    </time>
                    <div className="flex min-w-0 flex-col gap-4 md:pl-10">
                      {/* The product's name with its version beside it (design lead, 2026-12-05), then the kind. */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        {p && <ProductTag product={p} bare />}
                        {/* A version is a label beside its product, not a heading (2026-12-05). */}
                        {version && (
                          <span className="font-mono text-sm text-foreground">
                            {e.title}
                          </span>
                        )}
                        {e.kind && (
                          <span
                            className={cn(type.xsmall, "font-mono uppercase")}
                          >
                            {e.kind}
                          </span>
                        )}
                      </div>
                      {!version && <h3 className={heading.card}>{e.title}</h3>}
                      {e.highlights && (
                        <ul
                          className={cn(
                            type.small,
                            "flex list-disc flex-col gap-1.5 pl-5"
                          )}
                        >
                          {e.highlights.map((t) => (
                            <li key={t}>
                              <Inline text={t} />
                            </li>
                          ))}
                        </ul>
                      )}
                      {e.text && (
                        <p className={type.small}>
                          <Inline text={e.text} />
                        </p>
                      )}
                      {e.links.length > 0 && (
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                          {e.links.map((l) => (
                            <ArrowLink
                              key={l.href}
                              href={l.href}
                              className="text-sm"
                            >
                              {l.label}
                            </ArrowLink>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}

// A product changelog (2026-11-21; the feed alone since 2026-12-05): the filters, then the chosen product's entries by
// month down the line, in a centered column.
export function Changelog({
  entries,
  products,
  emptyText,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: ChangelogProps) {
  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={className}
    >
      <Feed entries={entries} products={products} emptyText={emptyText} />
    </Section>
  )
}
