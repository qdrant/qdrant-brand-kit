
import { cn } from "@qdrant/design-system/lib/utils"

import type { Resource } from "../content/listings"
import { ArrowIcon } from "../lib/arrow-link"
import { LinkButton } from "../lib/link-button"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { IconTile } from "../lib/tone"
import { heading, type } from "../lib/type"

export type ResourceCardsProps = SectionProps & {
  // grid: cards in three columns. list: one resource per row, its facts on the right from md.
  layout?: "grid" | "list"
  header?: HeaderProps
  // compact: the title one step smaller (the feature row's size: 20, 24 and 32px) and 24px above the cards, for a list
  // under a page header (Security Incidents' "All Advisories", design lead, 2026-12-15).
  compact?: boolean
  items: Resource[]
}

// The icon of each kind of resource, indigo like every icon. Anything else gets a file.
const kinds: Record<string, string> = {
  Article: "FileText",
  Course: "GraduationCap",
  Guide: "BookOpen",
  Video: "Play",
}

function Tag({ item }: { item: Resource }) {
  // A status chip: the product tags' pill (.web-tone-tag) in its color family, led by a dot of it (design lead,
  // 2026-12-15).
  if (item.chip)
    return (
      <span className={cn("web-tone-tag inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-0.5 text-sm font-medium", `web-tone-${item.chip}`)}>
        <span aria-hidden className="size-1.5 rounded-full bg-(--tone-fg)" />
        {item.type}
      </span>
    )
  return (
    <p className={cn(type.xsmall, "flex flex-wrap items-center gap-x-2 font-mono uppercase")}>
      <span className="text-foreground">{item.type}</span>
      {item.topic && (
        <>
          <span aria-hidden>/</span>
          <span>{item.topic}</span>
        </>
      )}
    </p>
  )
}

function Facts({ item, className }: { item: Resource; className?: string }) {
  return (
    <dl className={cn("flex flex-col gap-1", className)}>
      {item.meta.map((m) => (
        <div key={m.value} className={cn(type.xsmall, "flex flex-wrap gap-x-1.5")}>
          {m.label && <dt className="font-mono uppercase">{m.label}</dt>}
          {/* In the secondary text color, as the label (design lead, 2026-12-15; the text color before). */}
          <dd>{m.value}</dd>
        </div>
      ))}
    </dl>
  )
}

// Guides, articles and courses to learn from (2026-11-21): each card says what it is (a tag in mono), its title, a
// line, and its facts (who wrote it when, or how long it takes and what it includes). The whole card is a link.
export function ResourceCards({ layout = "grid", header, compact = false, items, theme, surface, pattern, cardPattern, id, className }: ResourceCardsProps) {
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
      innerClassName={cn("flex flex-col", compact ? "gap-6" : "gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)")}
    >
      {header && compact ? (
        <h2 className={cn(heading.row, "text-balance")}>{header.title}</h2>
      ) : header && (
        <SectionHeader
          layout={action ? "action" : "stacked"}
          kicker={header.kicker}
          title={header.title}
          description={header.description}
          actions={action}
        />
      )}
      {layout === "grid" ? (
        <ul className="grid gap-(--web-card-gap) md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const icon = item.icon ?? kinds[item.type] ?? "File"
            return (
              <li key={item.href} className="flex">
                <Plate as="a" href={item.href} className="group web-arrow-card flex flex-1 flex-col gap-4 rounded-xl p-6 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)">
                  <div className="flex items-center justify-between gap-4">
                    <IconTile name={icon} size="sm" />
                    {/* The chevron turns into an arrow on hover, as a text link's does (design lead, 2026-12-15). */}
                    <ArrowIcon strokeWidth={2} className="size-4 text-muted-foreground transition-colors group-hover:text-(--web-indigo) group-focus-visible:text-(--web-indigo)" />
                  </div>
                  <Tag item={item} />
                  <div className="flex flex-col gap-2">
                    <h3 className={heading.card}>{item.title}</h3>
                    {item.text && <p className={cn(type.small, "line-clamp-3")}>{item.text}</p>}
                  </div>
                  <Facts item={item} className="mt-auto border-t border-(--web-line) pt-4" />
                </Plate>
              </li>
            )
          })}
        </ul>
      ) : (
        <ul className="flex flex-col gap-(--web-card-gap)">
          {items.map((item) => {
            const icon = item.icon ?? kinds[item.type] ?? "File"
            return (
              <li key={item.href}>
                <Plate
                  as="a"
                  href={item.href}
                  className="group web-arrow-card grid items-center gap-4 rounded-xl p-5 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color) md:grid-cols-[auto_minmax(0,1fr)_minmax(0,16rem)_auto] md:gap-6 md:p-6"
                >
                  <IconTile name={icon} />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Tag item={item} />
                    <h3 className={heading.card}>{item.title}</h3>
                    {item.text && <p className={cn(type.small, "line-clamp-2")}>{item.text}</p>}
                  </div>
                  <Facts item={item} />
                  <ArrowIcon strokeWidth={2} className="hidden size-4 text-muted-foreground transition-colors group-hover:text-(--web-indigo) group-focus-visible:text-(--web-indigo) md:block" />
                </Plate>
              </li>
            )
          })}
        </ul>
      )}
    </Section>
  )
}
