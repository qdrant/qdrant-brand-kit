import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { CaseStudy } from "../content/conversion"
import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { CustomerLogo } from "../lib/customer-logo"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { type } from "../lib/type"

export type FeaturedStory = {
  company: string
  // The company's id in the customer logo library, shown instead of its name (design lead, 2026-12-03).
  logo?: string
  summary?: string
  metrics?: { value: string; label: string }[]
  link: Link
  mediaLabel?: string
  // The real image for the media slot (a customer's logo on a plate, a photo), instead of the placeholder.
  visual?: React.ReactNode
}

export type CaseStudiesProps = SectionProps & {
  // cards: three result cards. featured: one large story with a media slot.
  layout?: "cards" | "featured"
  header?: HeaderProps
  items?: CaseStudy[]
  story?: FeaturedStory
}

// A company name set as a text logo, until its logo is exported from the Figma.
function CompanyMark({ name, className }: { name: string; className?: string }) {
  return <span className={cn("font-display text-lg font-medium tracking-tight text-foreground", className)}>{name}</span>
}

// Customer stories with their results (2026-11-21): the company, the figure it reached, the line it comes from and
// a link to the case study. Only figures and lines the site states. The featured story's figures and a card's heading
// are in the primary text color, like every large number on the site (design lead, 2026-12-04; indigo from 2026-12-03).
export function CaseStudies({ layout = "cards", header, items = [], story, theme, surface, pattern, cardPattern, id, className }: CaseStudiesProps) {
  const headerEl = header ? (
    <SectionHeader
      // (Neil, Dec 11 Slack): "maybe point to 'Read all case studies' at the bottom": proposal (PMM, Meina), a header
      // can pass "action-top" so the link sits to the right of the title's top, the house spot for a section's link.
      layout={header.action ? (header.layout === "action-top" ? "action-top" : "action") : "stacked"}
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
  ) : null

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      {headerEl}
      {/* grid-cols-1: one column that never grows past the card on phones (minmax(0, 1fr)). From lg the media is 9:8, the card about as tall as it was with its quote, so the
          story column has a height and its two groups sit at its top and bottom (design lead, 2026-12-03). */}
      {layout === "featured" && story ? (
        <Plate as="article" className="grid grid-cols-1 gap-1 rounded-[calc(var(--radius-xl)+4px)] p-1 lg:grid-cols-2">
          <div className="web-tray rounded-xl lg:aspect-[9/8]">
            {story.visual ? (
              <div className="web-plate grid h-full min-h-64 place-items-center overflow-hidden rounded-xl p-10">{story.visual}</div>
            ) : (
              <MediaFrame label={story.mediaLabel ?? `${story.company} story`} className="web-plate h-full min-h-64" />
            )}
          </div>
          {/* Logo and summary at the top, the figures and the link at the bottom, the space between them left empty: no
              quote (design lead, 2026-12-03). For a quote, use Testimonials. */}
          <div className="flex flex-col justify-between gap-10 p-6 lg:p-10">
            <div className="flex flex-col gap-8">
              {/* The company's logo, 30px tall, in the primary text color like the cards' (design lead, 2026-12-03); its name as
                  text only while the logo isn't in the library. */}
              {story.logo ? (
                <CustomerLogo id={story.logo} version="mono" className="h-7.5 w-auto max-w-40 self-start text-foreground" />
              ) : (
                <CompanyMark name={story.company} className="text-2xl" />
              )}
              {story.summary && <p className={cn(type.xl, "text-foreground")}>{story.summary}</p>}
            </div>
            <div className="flex flex-col gap-8">
              {story.metrics && story.metrics.length > 0 && (
                <dl className="web-cells grid grid-cols-2">
                  {story.metrics.map((m) => (
                    <div key={m.label} className="flex flex-col-reverse gap-1 px-4 py-5 first:pl-0">
                      <dt className={cn(type.xsmall, "font-mono uppercase")}>{m.label}</dt>
                      <dd className="font-mono text-3xl tracking-tight text-foreground tabular-nums">{m.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <ArrowLink href={story.link.href} className="self-start text-sm">
                {story.link.label}
              </ArrowLink>
            </div>
          </div>
        </Plate>
      ) : (
        <ul className="grid gap-(--web-card-gap) md:grid-cols-3">
          {items.map((item) => (
            <Plate as="li" key={item.company} className="flex flex-col rounded-xl">
              <div className="flex flex-1 flex-col gap-6 p-6">
                {/* The logo, or the name set as text, in the primary text color (design lead, 2026-12-03). */}
                {item.logo ? (
                  <CustomerLogo id={item.logo} version="mono" className="h-7 w-auto max-w-36 self-start text-foreground" />
                ) : (
                  <CompanyMark name={item.company} />
                )}
                {/* One heading, all in the primary text color (design lead, 2026-12-03): the figure, then what it
                    measures, in the sans at 24px. Mono is for eyebrows and plain numbers, and a figure like "7x Faster"
                    carries words (2026-11-26). */}
                <h3 className={cn(type.h5, "tracking-tight text-balance")}>
                  <span className="tabular-nums">{item.metric}</span>
                  {item.metricLabel && <> {item.metricLabel}</>}
                </h3>
                <p className={cn(type.small, "flex-1")}>{item.text}</p>
                <ArrowLink href={item.link.href} className="text-sm">
                  {item.link.label}
                </ArrowLink>
              </div>
              {(item.category || item.detail) && (
                <div className="flex flex-col gap-1 border-t border-(--web-line) px-6 py-4 font-mono text-xs uppercase">
                  {item.category && <span className="text-foreground">{item.category}</span>}
                  {item.detail && <span className="text-muted-foreground">{item.detail}</span>}
                </div>
              )}
            </Plate>
          ))}
        </ul>
      )}
    </Section>
  )
}
