import { cn } from "@qdrant/design-system/lib/utils"
import type * as React from "react"
import { ArrowUpRight } from "lucide-react"

import { Slider, SliderButtons, SliderTrack } from "../lib/card-slider"
import { CustomerLogo } from "../lib/customer-logo"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { type } from "../lib/type"

export type StatsProps = SectionProps & {
  // cells: numbers in a grid of cards (web.css, .web-grid), or customers' results (a logo or text given) laid out like the cards. cards: a
  // customer's result on a plate, with its line. slider: the customers' results as cards in a row that slides, three
  // in view, with two arrow buttons on the heading's right (lib/card-slider.tsx; Home E, design lead, 2026-12-12).
  layout?: "cells" | "cards" | "slider"
  header?: HeaderProps
  // logo: the company's id in the customer logo library, shown instead of its name (2026-11-26, the home page).
  // A card's figure is optional (2026-12-05): a customer's card with only its logo and result (Customers' featured).
  items: { value?: string; label?: string; company?: string; logo?: string; text?: string; href?: string }[]
}

// Numbers that prove a claim (2026-11-21): figures in mono, so they read as data, each with its label or source,
// in the primary text color, like every large number on the site (design lead, 2026-12-04; indigo from 2026-12-03).
// Only real figures, with a source; never a round number made up for the layout.
// The results' logos (design lead, 2026-12-15): each about 2,600 px² with its ink counted at half weight
// (CustomerLogo's optical), so the typical wordmark is about 28px tall, as they were, and up to the 32px slot.
const RESULT_LOGO = { area: 2600, max: 32 }

// A customer's result as a cell: its logo (or name), result and line, the logo in the primary text color on every
// layout (design lead, 2026-12-12; muted, turning to the text color on hover, before). With a case study it's a link as
// a whole: on hover it takes the clickable cards' hover (web-plate-link on its cell, the edge and fill a step up), as
// every other card, and an arrow shows in the top-right corner, as in the logo grid (design lead, 2026-12-15; an indigo
// light rose from the bottom before).
function ResultCell({ item }: { item: StatsProps["items"][number] }) {
  const body = (
    <>
      {item.logo ? (
        // Sized optically, by area and ink, in a 32px slot so the figures under them line up (design lead, 2026-12-15).
        <span className="relative flex h-8 items-center self-start">
          <CustomerLogo id={item.logo} version="mono" optical={RESULT_LOGO} className="w-auto text-foreground" />
        </span>
      ) : (
        item.company && <p className={cn(type.small, "relative font-mono uppercase")}>{item.company}</p>
      )}
      {item.value && <p className="relative text-xl leading-snug font-medium tracking-tight text-foreground">{item.value}</p>}
      {item.text && <p className={cn(type.small, "relative")}>{item.text}</p>}
    </>
  )
  const cell = "flex h-full flex-col gap-6 px-(--web-rail-gap) py-8"
  return item.href ? (
    <a href={item.href} aria-label={item.company} className={cn(cell, "relative outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color) focus-visible:ring-inset")}>
      <ArrowUpRight aria-hidden className="absolute top-3 right-3 size-3.5 text-(--web-link) opacity-0 transition-opacity duration-300 group-hover/cell:opacity-100" />
      {body}
    </a>
  ) : (
    <div className={cell}>{body}</div>
  )
}

export function Stats({ layout = "cells", header, items, theme, surface, pattern, cardPattern, id, className }: StatsProps) {
  // The slider's results take a lead quote (Testimonials, lead) right after them into their section (web.css,
  // [data-web-results]; the home, design lead, 2026-12-14).
  if (layout === "slider")
    return (
      <Section data-web-results="" theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min)">
        <Slider>
          {header ? (
            <SectionHeader
              kicker={header.kicker}
              title={header.title}
              description={header.description}
              layout="action"
              actions={<SliderButtons label="results" />}
            />
          ) : (
            <div className="flex justify-end">
              <SliderButtons label="results" />
            </div>
          )}
          {/* Each card the cards' surface (web-plate) at the page's radius. */}
          <SliderTrack>
            {items.map((item) => (
              <li key={item.value ?? item.company} className={cn("group/cell web-plate relative overflow-hidden rounded-(--radius)", item.href && "web-plate-link")}>
                <ResultCell item={item} />
              </li>
            ))}
          </SliderTrack>
        </Slider>
      </Section>
    )
  // Two cards sit beside the heading from lg, the heading in the left half and the cards in the right, their tops
  // aligned, so the section balances instead of leaving the right half empty (design lead, 2026-12-15, Hybrid Cloud's
  // customers).
  const beside = layout === "cards" && items.length === 2 && Boolean(header)
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className} innerClassName={beside ? "grid items-start gap-(--qd-layout-heading-to-content-min) lg:grid-cols-2 lg:gap-x-(--web-split-gap)" : "flex flex-col gap-(--qd-layout-heading-to-content-min)"}>
      {header && (
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} layout="stacked" />
      )}
      {layout === "cells" && items.some((item) => item.logo || item.text) ? (
        // Customers' results as cells (design lead, 2026-12-11, Home A: cards and cells alternate down a page): the
        // cards' logo, result and line in a grid of cards, laid out like the cards (five sit three over two).
        <ul
          className={cn(
            "web-grid grid-cols-1 sm:grid-cols-2",
            // Never an empty cell: an odd last cell spans the two columns until lg.
            items.length % 2 === 1 && "sm:max-lg:[&>li:last-child]:col-span-2",
            items.length === 5
              ? "lg:grid-cols-6 lg:[&>li:nth-child(-n+3)]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3"
              : items.length === 3
                ? "lg:grid-cols-3"
                : "lg:grid-cols-4"
          )}
        >
          {items.map((item) => (
            <li key={item.value ?? item.company} className={cn("group/cell relative", item.href && "web-plate-link")}>
              <ResultCell item={item} />
            </li>
          ))}
        </ul>
      ) : layout === "cells" ? (
        <ul className={cn("web-grid", items.length > 3 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 md:grid-cols-3")}>
          {items.map((item) => {
            const inner = (
              <>
                {/* The figure at 36px, 48px from md, smaller only when it's wider than its cell (a mono character is
                    about 0.62em): "10,000+" ran past its card below 1100px (responsiveness check). */}
                <span
                  style={{ "--n": (item.value ?? "").length } as React.CSSProperties}
                  className="font-mono text-[min(2.25rem,calc(100cqi/var(--n)/0.62))] leading-[1.1111] tracking-tight text-foreground tabular-nums md:text-[min(3rem,calc(100cqi/var(--n)/0.62))] md:leading-none"
                >
                  {item.value}
                </span>
                {item.label && <span className={type.small}>{item.label}</span>}
              </>
            )
            return (
              <li key={`${item.value}${item.label}`} className="@container flex flex-col gap-2 px-(--web-rail-gap) py-8">
                {item.href ? (
                  <a href={item.href} className="flex flex-col gap-2 hover:opacity-80">
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        // Five cards sit three over two on six columns, so none is left alone on a row (2026-11-26, the
        // home page's results).
        <ul
          className={cn(
            "grid gap-(--web-card-gap) sm:grid-cols-2",
            items.length === 5
              ? "lg:grid-cols-6 lg:[&>li:nth-child(-n+3)]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3"
              : // Proposal (PMM, 2026-12-09): three cards fill the row instead of leaving a fourth column empty.
                items.length === 3
                ? "lg:grid-cols-3"
                : // Two cards, beside the heading: two across.
                  items.length === 2
                  ? "lg:grid-cols-2"
                  : "lg:grid-cols-4"
          )}
        >
          {items.map((item) => {
            const body = (
              <>
                {item.logo ? (
                  <span className="flex h-8 items-center self-start">
                    <CustomerLogo id={item.logo} version="mono" optical={RESULT_LOGO} className="w-auto text-foreground" />
                  </span>
                ) : (
                  item.company && <p className={cn(type.small, "font-mono uppercase")}>{item.company}</p>
                )}
                {item.value && <p className="text-xl leading-snug font-medium tracking-tight text-foreground">{item.value}</p>}
                {item.text && <p className={type.small}>{item.text}</p>}
              </>
            )
            return (
              <Plate as="li" key={item.value ?? item.company} interactive={Boolean(item.href)} className="group/card rounded-xl">
                {item.href ? (
                  <a href={item.href} aria-label={item.company} className="flex h-full flex-col gap-6 p-6 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)">
                    {body}
                  </a>
                ) : (
                  <div className="flex h-full flex-col gap-6 p-6">{body}</div>
                )}
              </Plate>
            )
          })}
        </ul>
      )}
    </Section>
  )
}
