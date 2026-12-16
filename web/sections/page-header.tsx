import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { LinkButton } from "../lib/link-button"
import { SearchField } from "../lib/search-field"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"

export type PageHeaderProps = SectionProps & {
  // simple: left-aligned, the opener of an inner page. search: centered, with a search field, for an index page.
  // split: the title on the left and the text on the right in the body's 16px, from lg (Security Incidents, design
  // lead, 2026-12-15).
  layout?: "simple" | "search" | "split"
  // center: the simple layout's heading, text and actions centered, like search's (Integrations, design lead,
  // 2026-12-15). The search layout is always centered; split is always left.
  align?: "left" | "center"
  kicker?: string
  title: string
  description?: string
  // A search field: its placeholder, and where it sends the query (as ?q=).
  search?: { placeholder: string; action?: string }
  primary?: Link
  secondary?: Link
}

// The opener of an index or inner page (2026-11-21): a kicker, the page's H1, a line, and a search
// field or actions. Smaller than a hero: it names the page and gets out of the way.
export function PageHeader({
  layout = "simple",
  align = "left",
  kicker,
  title,
  description,
  search,
  primary,
  secondary,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: PageHeaderProps) {
  const centered = layout === "search" || (layout === "simple" && align === "center")
  const actions =
    primary || secondary ? (
      <>
        {primary && <LinkButton href={primary.href}>{primary.label}</LinkButton>}
        {secondary && (
          <LinkButton href={secondary.href} variant="secondary">
            {secondary.label}
          </LinkButton>
        )}
      </>
    ) : undefined

  const searchEl = search ? (
    <SearchField placeholder={search.placeholder} action={search.action} className={cn(centered && "mx-auto")} />
  ) : null

  return (
    <Section
      data-web-stars=""
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="compact"
      id={id}
      className={className}
      innerClassName={cn("flex flex-col gap-8", centered ? "items-center" : "items-start")}
    >
      <SectionHeader
        as="h1"
        layout={layout === "split" ? "split" : "stacked"}
        size={layout === "split" ? "body" : "lead"}
        align={centered ? "center" : "left"}
        kicker={kicker}
        title={title}
        description={description}
        actions={actions}
        className={centered ? undefined : layout === "split" ? "w-full" : "max-w-3xl"}
      />
      {searchEl}
    </Section>
  )
}
