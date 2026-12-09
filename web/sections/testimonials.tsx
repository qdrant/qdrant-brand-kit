import { Avatar, AvatarFallback } from "@qdrant/design-system/components/ui/avatar"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import type { Quote } from "../content/conversion"
import { customerLogos } from "../content/customer-logos"
import { ArrowLink } from "../lib/arrow-link"
import { CustomerLogo } from "../lib/customer-logo"
import { LinkButton } from "../lib/link-button"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { type } from "../lib/type"

export type TestimonialsProps = SectionProps & {
  // single: one large quote, centered. wall: quote cards in columns. metric: a quote beside a result figure.
  layout?: "single" | "wall" | "metric" | "lead"
  header?: HeaderProps
  quotes: Quote[]
  // The result beside the quote, for the metric layout.
  metric?: { value: string; label: string; text?: string; link?: Link }
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

// The quote's author: an initials avatar (never a made-up photo), the name, and the role or handle in mono.
// `bare` (lead layout, PMM 2026-12-04): the card already shows the company's logo, so the author is the name, the
// title and the case study link, with no avatar and no company repeated.
function Author({ quote, size = "default", bare = false }: { quote: Quote; size?: "default" | "lg"; bare?: boolean }) {
  if (!quote.name) return null
  if (bare) {
    return (
      <figcaption className="flex flex-col">
        <span className="text-sm font-medium text-foreground">{quote.name}</span>
        {quote.role && <span className={type.xsmall}>{quote.role}</span>}
        {quote.link && (
          <ArrowLink href={quote.link.href} className="mt-1 text-sm">
            {quote.link.label}
          </ArrowLink>
        )}
      </figcaption>
    )
  }
  // Role and company together, so every quote says who said it and where (PMM, 2026-12-04).
  const detail = [quote.role ?? quote.handle, quote.company].filter(Boolean).join(", ") || undefined
  return (
    <figcaption className="flex items-center gap-3">
      <Avatar size={size}>
        <AvatarFallback className="font-mono text-xs">{initials(quote.name)}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium text-foreground">{quote.name}</span>
        {detail && <span className={type.xsmall}>{detail}</span>}
        {quote.link && (
          <ArrowLink href={quote.link.href} className="mt-1 text-sm">
            {quote.link.label}
          </ArrowLink>
        )}
      </span>
    </figcaption>
  )
}

// The company's logo from the customer logo library, in one muted color; a company not in the library stands in as
// its name, set as text.
function CompanyMark({ name, className }: { name: string; className?: string }) {
  const key = name.toLowerCase()
  // The library may file a logo under a shorter name ("Telekom" for "Deutsche Telekom").
  const logo = customerLogos.find((l) => l.name.toLowerCase() === key) ?? customerLogos.find((l) => key.includes(l.name.toLowerCase()))
  if (logo) return <CustomerLogo id={logo.id} version="mono" className={cn("h-7 max-w-36 text-muted-foreground", className)} />
  return <span className={cn("font-display text-xl font-medium tracking-tight text-muted-foreground", className)}>{name}</span>
}

// The quote between quotation marks in indigo, set as marks (aria-hidden), so the quote's text stays as said
// (PMM, 2026-12-04).
function Quoted({ text }: { text: string }) {
  return (
    <>
      <span aria-hidden className="text-(--web-indigo-text)">“</span>
      {text}
      <span aria-hidden className="text-(--web-indigo-text)">”</span>
    </>
  )
}

// A quote large enough to carry a section, in the display face: the website's H6 (20px) up to lg, H5 (24px) from lg,
// one level under what it was (H5 from md, H4 from lg; design lead, 2026-12-03). Phones stay at H6, the smallest
// heading size.
// One weight under the headings (design lead, 2026-12-03): 400 with the trial type's 500 headings, 500 with the
// current type's 600, so a long quote reads as a quote, not a heading.
const largeQuote = cn(
  type.h6,
  "lg:text-(length:--qd-type-h5-size) lg:leading-(--qd-type-h5-line-height)",
  "[font-weight:calc(var(--web-heading-weight,600)-100)]"
)

// What customers and the community say (2026-11-21): real quotes only, each with its person or company as the
// site shows them. Long quotes are cut to their first full sentence, never reworded.
export function Testimonials({ layout = "single", header, quotes, metric, theme, surface, pattern, cardPattern, id, className }: TestimonialsProps) {
  const headerEl = header ? (
    <SectionHeader
      layout={header.action ? "action" : "stacked"}
      align={layout === "single" ? "center" : "left"}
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

  if (layout === "wall") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        {headerEl}
        <ul className="columns-1 gap-(--web-card-gap) md:columns-2 lg:columns-3">
          {quotes.map((q) => (
            <Plate as="li" key={q.quote} className="mb-(--web-card-gap) break-inside-avoid rounded-xl p-6">
              <figure className="flex flex-col gap-6">
                <blockquote className={cn(type.body, "text-foreground")}>{q.quote}</blockquote>
                <Author quote={q} />
              </figure>
            </Plate>
          ))}
        </ul>
      </Section>
    )
  }

  // Proposal (PMM, 2026-12-04, the home relaunch mock): kept through the merge of main, where the design lead
  // discarded the earlier lead quote proposal (2026-12-03). Needs the design lead's decision.
  if (layout === "lead") {
    const [first, ...rest] = quotes
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        {headerEl}
        <div className="flex flex-col gap-(--web-card-gap)">
          {first && (
            <Plate as="figure" className="flex flex-col gap-10 rounded-2xl p-8 md:p-12">
              {first.company && <CompanyMark name={first.company} className="h-10 max-w-48 text-foreground" />}
              <blockquote className={cn(largeQuote, "max-w-4xl text-pretty")}>
                <Quoted text={first.quote} />
              </blockquote>
              <Author quote={first} size="lg" bare />
            </Plate>
          )}
          {rest.length > 0 && (
            <ul className="grid gap-(--web-card-gap) md:grid-cols-3">
              {rest.slice(0, 3).map((q) => (
                <Plate as="li" key={q.quote} className="rounded-xl p-6">
                  <figure className="flex h-full flex-col gap-6">
                    {q.company && <CompanyMark name={q.company} className="h-8 max-w-36 text-foreground" />}
                    <blockquote className={cn(type.body, "grow text-foreground")}>
                      <Quoted text={q.quote} />
                    </blockquote>
                    <Author quote={q} bare />
                  </figure>
                </Plate>
              ))}
            </ul>
          )}
        </div>
      </Section>
    )
  }

  if (layout === "metric") {
    const q = quotes[0]
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        {headerEl}
        <div className="web-grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {q && (
            <figure className="flex flex-col justify-between gap-10 px-(--web-rail-gap) py-10 lg:py-12 lg:pr-12">
              <blockquote className={cn(largeQuote, "text-pretty")}>{q.quote}</blockquote>
              <div className="flex flex-wrap items-center justify-between gap-6">
                <Author quote={q} size="lg" />
                {q.company && <CompanyMark name={q.company} />}
              </div>
            </figure>
          )}
          {metric && (
            <div className="flex flex-col justify-between gap-10 px-(--web-rail-gap) py-10 lg:py-12">
              <div className="flex flex-col gap-2">
                {/* In the primary text color, like every large number on the site (design lead, 2026-12-04; indigo before). */}
                <span className="font-mono text-5xl tracking-tight text-foreground tabular-nums md:text-6xl">{metric.value}</span>
                <span className={cn(type.small, "font-mono uppercase")}>{metric.label}</span>
              </div>
              <div className="flex flex-col items-start gap-4">
                {metric.text && <p className={type.body}>{metric.text}</p>}
                {metric.link && (
                  <ArrowLink href={metric.link.href} className="text-sm">
                    {metric.link.label}
                  </ArrowLink>
                )}
              </div>
            </div>
          )}
        </div>
      </Section>
    )
  }

  // single
  const q = quotes[0]
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col items-center gap-(--qd-layout-heading-to-content-min)">
      {headerEl}
      {q && (
        <figure className="flex max-w-4xl flex-col items-center gap-10 text-center">
          {/* A square opening quote mark: each half a block with a slanted tail, in indigo (design lead, 2026-12-03). */}
          <svg viewBox="0 0 24 24" aria-hidden className="size-11 fill-(--web-indigo) md:size-13">
            <path d="M3 19v-6.5L6.5 5H9l-2 7.5h2.5V19Z" />
            <path d="M14 19v-6.5L17.5 5H20l-2 7.5h2.5V19Z" />
          </svg>
          <blockquote className={cn(largeQuote, "-mt-2 text-balance")}>{q.quote}</blockquote>
          <div className="flex flex-col items-center gap-4">
            {q.name && <Author quote={q} size="lg" />}
            {q.company && <CompanyMark name={q.company} className="h-8 text-2xl" />}
          </div>
        </figure>
      )}
    </Section>
  )
}
