"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Release } from "../content/listings"
import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { Inline } from "../lib/inline"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { Node } from "../lib/node"
import { FilterTabs, ProductTag, type ProductOption } from "../lib/product-filter"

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
  // timeline: entries down a line, a node each, the date and version on the left from md. compact: one row per
  // release, its first change only, for a page that links to the full notes.
  // Proposal (2026-12-02): feed, the whole site's changelog, several products' entries grouped by month down the line,
  // with a product filter and a year filter, each tab with its count (qdrant.tech's /changelog/).
  layout?: "timeline" | "compact" | "feed"
  header?: HeaderProps
  // The releases, for timeline and compact.
  items?: Release[]
  // For feed: the entries (newest first), the products they belong to (the first is chosen at first), and what shows
  // when a product has nothing in a year.
  entries?: ChangelogEntry[]
  products?: ProductOption[]
  emptyText?: string
}

// "2026-11-16" as "Nov 16, 2026", in UTC so the day never shifts.
const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`))

function Version({ value }: { value: string }) {
  return <span className="w-fit rounded-sm border border-(--web-line-strong) px-1.5 py-0.5 font-mono text-xs text-foreground">{value}</span>
}

// Changes grouped by their kind (Features, Improvements, Bug Fixes…), in the order they come.
function groupChanges(changes: Release["changes"]) {
  const groups: { kind: string; items: string[] }[] = []
  for (const c of changes) {
    const g = groups.find((x) => x.kind === c.kind)
    if (g) g.items.push(c.text)
    else groups.push({ kind: c.kind, items: [c.text] })
  }
  return groups
}

// "2026-11-16" as "Nov 16" and as "November 2026", in UTC.
const dayOf = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`))
const monthOf = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`))

// The feed: filters, then the chosen product's entries for the chosen year, a month heading over each month's entries
// down the line. Filtering runs in the browser over the entries given.
function Feed({ entries, products, emptyText }: { entries: ChangelogEntry[]; products: ProductOption[]; emptyText?: string }) {
  const years = [...new Set(entries.map((e) => e.date.slice(0, 4)))].sort().reverse()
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

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-center gap-3">
        <FilterTabs
          label="Filter by product"
          options={products.map((p) => ({ ...p, count: inYear.filter((e) => e.product === p.id).length }))}
          value={product}
          onChange={setProduct}
        />
        <FilterTabs
          label="Filter by year"
          options={years.map((y) => ({ id: y, label: y, count: entries.filter((e) => e.date.startsWith(y)).length }))}
          value={year}
          onChange={setYear}
        />
      </div>
      {months.length === 0 && emptyText && <p className={type.body}>{emptyText}</p>}
      {months.map((month, m) => (
        <section key={month.label} className="flex flex-col gap-8">
          <h2 className={heading.card}>{month.label}</h2>
          <ol className="relative flex flex-col">
            <span aria-hidden className="absolute top-2 bottom-0 left-[3px] w-px bg-(--web-line) md:left-[calc(8rem+3px)]" />
            {month.items.map((e, i) => {
              const p = byId.get(e.product)
              return (
                <li key={e.id} id={e.id} className="relative grid gap-3 pb-12 pl-8 last:pb-0 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-0 md:pl-0">
                  <Node solid clear active={m === 0 && i === 0} className="absolute top-1.5 left-0 md:left-32" />
                  <time dateTime={e.date} className="font-mono text-sm text-muted-foreground md:pt-0.5 md:pr-8">
                    {dayOf(e.date)}
                  </time>
                  <div className="flex min-w-0 flex-col gap-4 md:pl-10">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {p && <ProductTag product={p} />}
                      {e.kind && <span className={cn(type.xsmall, "font-mono uppercase")}>{e.kind}</span>}
                    </div>
                    <h3 className={heading.card}>{e.title}</h3>
                    {e.highlights && (
                      <ul className={cn(type.small, "flex list-disc flex-col gap-1.5 pl-5 marker:text-(--web-line-strong)")}>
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
                          <ArrowLink key={l.href} href={l.href} className="text-sm">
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
  )
}

// Releases over time (2026-11-21): each a version tag in mono, its date, a title when it has one, its changes
// and links to the notes. Only real versions and dates.
export function Changelog({ layout = "timeline", header, items = [], entries = [], products = [], emptyText, theme, surface, pattern, cardPattern, id, className }: ChangelogProps) {
  const action = header?.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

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
      {header && (
        <SectionHeader layout={action ? "action" : "stacked"} kicker={header.kicker} title={header.title} description={header.description} actions={action} />
      )}

      {layout === "feed" ? (
        <Feed entries={entries} products={products} emptyText={emptyText} />
      ) : layout === "compact" ? (
        <ul className="web-bleed flex flex-col border-b border-(--web-line)">
          {items.map((r) => (
            <li key={r.version} className="web-rule grid gap-2 py-5 md:grid-cols-[7rem_8rem_minmax(0,1fr)_auto] md:items-baseline md:gap-6">
              <Version value={r.version} />
              <time dateTime={r.date} className="text-sm text-muted-foreground">
                {formatDate(r.date)}
              </time>
              <p className={cn(type.small, "min-w-0 text-foreground")}>
                {r.title ?? <Inline text={r.changes[0]?.text ?? ""} />}
              </p>
              {r.links[0] && (
                <ArrowLink href={r.links[0].href} className="text-sm">
                  {r.links[0].label}
                </ArrowLink>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ol className="relative flex flex-col">
          {/* The line, through the nodes. */}
          <span aria-hidden className="absolute top-2 bottom-0 left-[3px] w-px bg-(--web-line) md:left-[calc(11rem+3px)]" />
          {items.map((r, i) => (
            <li key={r.version} className="relative grid gap-4 pb-14 pl-8 last:pb-0 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-0 md:pl-0">
              <Node solid clear active={i === 0} className="absolute top-1.5 left-0 md:left-44" />
              <div className="flex flex-row items-center gap-3 md:flex-col md:items-start md:gap-2 md:pr-8">
                <Version value={r.version} />
                <time dateTime={r.date} className="font-mono text-sm text-muted-foreground">
                  {formatDate(r.date)}
                </time>
              </div>
              <div className="flex min-w-0 flex-col gap-5 md:pl-10">
                {r.title && <h3 className={heading.card}>{r.title}</h3>}
                {groupChanges(r.changes).map((g) => (
                  <div key={g.kind} className="flex flex-col gap-2">
                    <p className={cn(type.xsmall, "font-mono uppercase")}>{g.kind}</p>
                    <ul className={cn(type.small, "flex list-disc flex-col gap-1.5 pl-5 marker:text-(--web-line-strong)")}>
                      {g.items.map((t) => (
                        <li key={t}>
                          <Inline text={t} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {r.links.length > 0 && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    {r.links.map((l) => (
                      <ArrowLink key={l.href} href={l.href} className="text-sm">
                        {l.label}
                      </ArrowLink>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  )
}
