import { Avatar, AvatarFallback } from "@qdrant/design-system/components/ui/avatar"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import type { Quote } from "../content/conversion"
import { customerLogos } from "../content/customer-logos"
import { ArrowLink } from "../lib/arrow-link"
import { CustomerLogo } from "../lib/customer-logo"
import { LinkButton } from "../lib/link-button"
import { Plate } from "../lib/plate"
import { PatternLayers } from "../patterns"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { type } from "../lib/type"

export type TestimonialsProps = SectionProps & {
  // single: one large quote, centered. wall: quote cards in columns. metric: a quote beside a result figure.
  layout?: "single" | "wall" | "metric" | "lead"
  header?: HeaderProps
  quotes: Quote[]
  // The lead layout's first quote: a card (the default); an indigo card with the company's logo on a square on the
  // left and the quote on the right (design lead, 2026-12-10, Home A); or "logo", that layout on a plain card, the
  // logo's box neutral, no indigo (the home, design lead, 2026-12-15: the indigo card read too loud next to the page).
  lead?: "card" | "indigo" | "logo"
  // A pattern behind the indigo card's logo: none by default, the logo on the box's plain tint (the home, design lead,
  // 2026-12-14); the Home drafts in Visuals keep theirs (the LED wall, twinkle-dots, on Home A, twinkle-dots-color on
  // Home D, design lead, 2026-12-11; Space on Home C).
  logoPattern?: string
  // The logo box's own fill under that background: the indigo tint one step over the card's, or the page's own dark,
  // as in the hero (Home C on Space, design lead, 2026-12-12).
  logoSurface?: "tint" | "page"
  // The lead layout's indigo card flat (Home C, design lead, 2026-12-12): one low-contrast indigo in each theme, with
  // no edge or light (.web-quote-solid; a solid indigo 700, and the three cards under it light, earlier that day).
  contrast?: boolean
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
        {/* The case study link stretched over its card, so the whole card opens it, its label still the link's name (the
            home, design lead, 2026-12-15). The card is its positioned ancestor; the cursor frame wraps the card (data-stretched). */}
        {quote.link && (
          <ArrowLink href={quote.link.href} data-stretched="" className="mt-1 text-sm after:absolute after:inset-0 after:content-['']">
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

// The quote between quotation marks in the quote's own color, everywhere (design lead, 2026-12-10; indigo before), set
// as marks (aria-hidden), so the quote's text stays as said (PMM, 2026-12-04).
function Quoted({ text }: { text: string }) {
  return (
    <>
      <span aria-hidden>“</span>
      {text}
      <span aria-hidden>”</span>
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
// The lead quote's frame: a plate for the plain "logo" lead, the indigo card's own figure otherwise.
// A card with a link takes a clickable card's hover (interactive).
function LeadFrame({ plain, interactive, className, children }: { plain: boolean; interactive?: boolean; className?: string; children: React.ReactNode }) {
  return plain ? (
    <Plate as="figure" interactive={interactive} className={className}>
      {children}
    </Plate>
  ) : (
    <figure className={cn("relative", className)}>{children}</figure>
  )
}

export function Testimonials({ layout = "single", lead = "card", logoPattern, logoSurface = "tint", contrast = false, header, quotes, metric, theme, surface, pattern, cardPattern, id, className }: TestimonialsProps) {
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
  // discarded the earlier lead quote proposal (2026-12-03); the home's since the design lead chose its direction
  // (2026-12-14). Right after the customer results (Stats), it joins them: the indigo card the cards' gap under the
  // result cards, as one section (web.css, [data-web-results] + [data-web-lead-quote]; the home, design lead, 2026-12-14).
  if (layout === "lead") {
    const [first, ...rest] = quotes
    return (
      <Section data-web-lead-quote="" theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        {headerEl}
        <div className="flex flex-col gap-(--web-card-gap)">
          {first && (lead === "indigo" || lead === "logo") && (
            // The card in the indigo icon tiles' look (.web-icon-tile, web-tone-indigo): the family's tint, its 1px edge
            // and a stronger light toward the bottom (.web-quote-card), the text and quotation marks in the page's own
            // colors (design lead, 2026-12-10; a flat indigo, 600 then 900 then 950 on dark, before). The logo's box, 16px
            // from the card's edges (8px, then 24px, before), is 4:3, 309 by 232px from lg, so the card is 264px tall, as
            // tall as the three quote cards under it at 1440; its tint one step stronger than the card's (--web-quote-logo)
            // so the logo stands out, with no edge, and its corners 4px: the card's 16px less the 16px between them would
            // be square, so a small curve keeps it soft. Nothing behind the logo unless the page sets a pattern (logoPattern).
            // "logo": the same layout as a plain card (a plate), its logo's box the page's own color with the card's line.
            <LeadFrame
              plain={lead === "logo"}
              interactive={Boolean(first.link)}
              className={cn(
                "grid gap-8 rounded-2xl p-4 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12",
                lead === "indigo" && (contrast ? "web-quote-solid web-tone-indigo" : "web-icon-tile web-quote-card web-tone-indigo")
              )}
            >
              {first.company && (
                <div
                  className={cn(
                    // Below md the box spans the card, 112px tall: at 4:3 it was 149px wide and cut a wide logo (Deutsche
                    // Telekom) on phones (responsiveness check).
                    "relative flex h-28 items-center justify-center overflow-hidden rounded-sm p-5 md:aspect-[4/3] md:h-56 lg:h-58",
                    lead === "indigo"
                      ? "web-icon-tile [--tone-bg:var(--web-quote-logo)] [--tone-edge:transparent] [--tone-fg:var(--web-tone-indigo-fg)]"
                      : "border border-(--web-line) bg-background",
                    lead === "indigo" && logoSurface === "page" && "web-quote-logo-space bg-none! [--tone-bg:var(--background)]"
                  )}
                >
                  <PatternLayers ids={logoPattern} />
                  {/* The logo at about the size of the cards' logos below but a little larger (48px tall, up to 208px wide), centered in the box
                      (design lead, 2026-12-10; it filled the box before). */}
                  <CompanyMark name={first.company} className="relative h-12 w-auto max-w-52 text-foreground" />
                </div>
              )}
              <div className="flex flex-col justify-between gap-10 px-2 pb-2 md:py-8 md:pr-8 md:pl-0">
                <blockquote className={cn(largeQuote, "max-w-4xl text-pretty")}>
                  <Quoted text={first.quote} />
                </blockquote>
                <Author quote={first} size="lg" bare />
              </div>
            </LeadFrame>
          )}
          {first && lead === "card" && (
            <Plate as="figure" interactive={Boolean(first.link)} className="flex flex-col gap-10 rounded-2xl p-8 md:p-12">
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
                <Plate as="li" key={q.quote} interactive={Boolean(q.link)} className="rounded-xl p-6">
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
