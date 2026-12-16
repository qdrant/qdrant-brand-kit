"use client"

import * as React from "react"
import { Check, Minus } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Cell, TableColumn, TableGroup } from "../content/conversion"
import type { Link } from "../content/site"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { tabClass, tabListClass } from "../lib/tabs"
import { IconTile } from "../lib/tone"
import { type } from "../lib/type"
import { useTabRow } from "../lib/use-tab-row"

export type ComparisonTableProps = SectionProps & {
  // plans: grouped rows of checks and dashes per plan, the header row sticks on desktop. versus: Qdrant beside
  // another option, text in every cell. matrix: capabilities by deployment option, each column with an icon.
  layout?: "plans" | "versus" | "matrix"
  header: HeaderProps
  // The label over the first column, when the site has one.
  rowHeader?: string
  columns: TableColumn[]
  groups: TableGroup[]
  // A button under each column (plans).
  actions?: (Link | null)[]
}

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <>
        <Check aria-hidden className="size-4 text-(--web-indigo)" />
        <span className="sr-only">Included</span>
      </>
    )
  }
  if (value === false || value === null) {
    return (
      <>
        <Minus aria-hidden className="size-4 text-muted-foreground/60" />
        <span className="sr-only">Not included</span>
      </>
    )
  }
  if (typeof value === "string") return <>{value}</>
  return (
    <>
      {value.text}{" "}
      <a href={value.link.href} className="web-link underline underline-offset-4">
        {value.link.label}
      </a>
    </>
  )
}

// On phones (design lead, 2026-12-02; the table used to scroll sideways, its columns cut at the screen's edge): one
// column at a time, picked in a row of tabs over the rows (the highlighted plan first), each row its label beside the
// picked column's value, and that column's button under them.
function PhoneColumns({ columns, groups, actions, className }: Pick<ComparisonTableProps, "columns" | "groups" | "actions"> & { className?: string }) {
  const tabRow = useTabRow()
  const uid = React.useId()
  const [picked, setPicked] = React.useState(() => Math.max(0, columns.findIndex((col) => col.highlight)))
  const action = actions?.[picked]
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div role="tablist" aria-label="Columns" ref={tabRow} className={cn(tabListClass, "self-start")}>
        {columns.map((col, i) => (
          <button
            key={col.label}
            type="button"
            role="tab"
            id={`${uid}-tab-${i}`}
            aria-selected={i === picked}
            aria-controls={`${uid}-panel`}
            onClick={() => setPicked(i)}
            className={tabClass(i === picked)}
          >
            {col.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${picked}`} className="flex flex-col">
        {groups.map((group, gi) => (
          <div key={group.title ?? gi} className="flex flex-col">
            {group.title && <p className={cn(type.xsmall, "pt-6 pb-2 font-mono text-foreground uppercase", gi === 0 && "pt-0")}>{group.title}</p>}
            <dl className="border-t border-(--web-line)">
              {group.rows.map((row) => (
                <div key={row.label} className="grid grid-cols-2 gap-4 border-b border-(--web-line) py-3">
                  <dt className={cn(type.small, "max-w-none text-foreground")}>{row.label}</dt>
                  <dd className={cn(type.small, "max-w-none")}>
                    <CellValue value={row.values[picked] ?? null} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      {action && (
        <LinkButton href={action.href} variant={columns[picked]?.highlight ? "default" : "secondary"} decided className="self-start">
          {action.label}
        </LinkButton>
      )}
    </div>
  )
}

// A comparison in a real table (2026-11-21): hairline rows, the first column the label, values as checks,
// dashes or the site's own words. On phones, one column at a time (PhoneColumns); the page never scrolls sideways.
export function ComparisonTable({ layout = "plans", header, rowHeader, columns, groups, actions, theme, surface, pattern, cardPattern, id, className }: ComparisonTableProps) {
  const sticky = layout === "plans"
  const span = columns.length + 1
  // versus tables hold text in every cell, so they need a laptop's width; the others fit from a tablet's.
  // The full table from lg when it's a versus table or has three columns or more; at 768 those kept every column and
  // their row labels ran to 3 to 6 lines, so the phone view (a column at a time) holds until lg (responsiveness check).
  const wide = layout === "versus" || columns.length > 2
  // The section clips instead of hiding its overflow, so the plans' header row can stick to the page.
  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={cn(sticky && "overflow-clip", className)}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)"
    >
      <SectionHeader
        layout={header.action ? "action" : "stacked"}
        kicker={header.kicker}
        title={header.title}
        description={header.description}
        actions={
          header.action ? (
            <LinkButton href={header.action.href} variant="secondary">
              {header.action.label}
            </LinkButton>
          ) : undefined
        }
      />
      <PhoneColumns columns={columns} groups={groups} actions={actions} className={wide ? "lg:hidden" : "md:hidden"} />
      <div className={cn("hidden overflow-x-auto", wide ? "lg:block" : "md:block", sticky && "lg:overflow-visible")}>
        <table className={cn("w-full border-collapse text-left", layout === "versus" ? "min-w-[820px]" : "min-w-[640px]")}>
          <thead className={cn(sticky && "lg:sticky lg:top-0 lg:z-10")}>
            <tr className="border-b border-(--web-line-strong) bg-background">
              <th scope="col" className={cn(type.xsmall, "w-[28%] py-4 pr-6 align-bottom font-mono font-normal uppercase")}>
                {rowHeader}
              </th>
              {columns.map((col) => (
                <th
                  key={col.label}
                  scope="col"
                  className={cn(
                    "relative px-4 py-4 align-bottom text-sm font-medium text-foreground",
                    col.highlight && "bg-(--web-tray)"
                  )}
                >
                  {col.highlight && <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-(--web-indigo)" />}
                  <span className="flex flex-col items-start gap-3">
                    {layout === "matrix" && col.icon && <IconTile name={col.icon} size="sm" />}
                    {col.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group, gi) => (
            <tbody key={group.title ?? gi}>
              {group.title && (
                <tr>
                  <th scope="colgroup" colSpan={span} className={cn(type.xsmall, "pt-8 pb-3 font-mono font-normal text-foreground uppercase")}>
                    {group.title}
                  </th>
                </tr>
              )}
              {group.rows.map((row) => (
                <tr key={row.label} className="border-b border-(--web-line) last:border-b-0">
                  <th scope="row" className={cn(type.small, "max-w-none py-4 pr-6 align-top font-normal text-foreground")}>
                    {row.label}
                  </th>
                  {columns.map((col, ci) => (
                    <td
                      key={col.label}
                      className={cn(
                        type.small,
                        "max-w-none px-4 py-4 align-top",
                        col.highlight && "bg-(--web-tray) text-foreground"
                      )}
                    >
                      <CellValue value={row.values[ci] ?? null} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
          {actions && (
            <tfoot>
              <tr className="border-t border-(--web-line-strong)">
                <td />
                {columns.map((col, i) => {
                  const a = actions[i]
                  return (
                    <td key={col.label} className={cn("px-4 py-5", col.highlight && "bg-(--web-tray)")}>
                      {a && (
                        <LinkButton href={a.href} variant={col.highlight ? "default" : "secondary"} decided size="sm">
                          {a.label}
                        </LinkButton>
                      )}
                    </td>
                  )
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </Section>
  )
}
