"use client"

import * as React from "react"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { BrandLogo, hasBrandLogo } from "../lib/brand-logo"
import { customerLogos } from "../content/customer-logos"
import { CustomerLogo } from "../lib/customer-logo"
import { Section, type SectionProps } from "../lib/section"
import { type } from "../lib/type"

export type LogoCloudProps = SectionProps & {
  // row: a quiet label above one row of logos. grid: logos in a grid of cards (web.css, .web-grid; a hairline cell
  // grid reaching the rails until 2026-12-14). wall (kept 2026-12-01): a denser grid of six across whose logos turn to
  // their colors on hover.
  // marquee (kept 2026-12-01): one row that drifts slowly sideways, faded at both ends, still on hover and for
  // reduced motion.
  // split (design lead, 2026-12-15, the Pricing page's cloud marketplaces): the intro with the action under it on the
  // left, and a few logos in small cards on the right, one row of them from sm.
  layout?: "row" | "grid" | "wall" | "marquee" | "split"
  label?: string
  // A short heading on what the logos prove, on the left above them in the h6 style, with the action on the right
  // (design lead, 2026-12-01).
  intro?: string
  // Each logo: its company name and its id in the customer logo library (content/customer-logos.ts), or a file
  // in web/assets/logos. With neither, the name stands in, set as text. href: the customer's case study; in the
  // grid its cell is a link, marked with an arrow (design lead, 2026-11-26).
  // `brand`: a partner's or integration's logo, its id in content/brand-logos.ts (2026-12-02).
  logos: { name: string; logo?: string; brand?: string; src?: string; href?: string }[]
  action?: Link
  // quotes (proposal, PMM 2026-12-04, Neil in the Homepage Brief review): in the grid, hovering or focusing a logo
  // with a quote shows that customer's quote under the grid, word for word from its case study or the live site.
  quotes?: { logo: string; quote: string; name: string; company: string }[]
}

// Logos are one color in the text's muted color, so a row blends in and follows the theme; the wall shows a logo's
// colors on hover.
// Logos share an optical size, not a height: a wide wordmark is 28px tall, a squarer mark up to 40px, so a row of
// them looks even.
function logoSize(id: string): React.CSSProperties {
  const data = customerLogos.find((l) => l.id === id)
  const ratio = data ? data.width / data.height : 4
  // Optical balance (design lead, 2026-11-26): every logo gets about the same area, the area of a square mark 40px
  // across and of Disney and Bazaarvoice at their size (about 2,000 px²), so a wide wordmark is shorter than a squarer
  // mark and none looks louder; between 16 and 40px tall.
  const height = Math.round(Math.min(40, Math.max(16, Math.sqrt(2000 / ratio))))
  return { height, width: "auto" }
}

function Logo({ name, logo, brand, src, hoverColor, small }: { name: string; logo?: string; brand?: string; src?: string; hoverColor?: boolean; small?: boolean }) {
  if (brand && hasBrandLogo(brand)) {
    // In the split layout's small cards, each logo gets a smaller area, so a wide wordmark fits its card.
    return <BrandLogo id={brand} optical={small ? { area: 1200, max: 32 } : { area: 2000, max: 40 }} className="block max-w-32 text-muted-foreground transition-colors duration-200 group-hover/cell:text-foreground" />
  }
  if (logo) {
    const size = logoSize(logo)
    return hoverColor ? (
      <span className="relative grid place-items-center">
        <CustomerLogo
          id={logo}
          version="mono"
          style={size}
          className={cn("max-w-32 text-muted-foreground transition-opacity duration-300 group-hover/logo:opacity-0")}
        />
        <CustomerLogo
          id={logo}
          version="color"
          style={size}
          className={cn("absolute hidden max-w-32 opacity-0 transition-opacity duration-300 group-hover/logo:opacity-100 light:block")}
        />
        <CustomerLogo
          id={logo}
          version="light"
          style={size}
          className={cn("absolute max-w-32 opacity-0 transition-opacity duration-300 group-hover/logo:opacity-100 light:hidden")}
        />
      </span>
    ) : (
      <CustomerLogo
        id={logo}
        version="mono"
        style={size}
        className="block max-w-32 text-muted-foreground transition-colors duration-200 group-hover/cell:text-foreground"
      />
    )
  }
  return src ? (
    <img src={src} alt={name} className="h-7 w-auto max-w-32 opacity-80" />
  ) : (
    <span className="font-display text-lg font-medium tracking-tight text-muted-foreground">{name}</span>
  )
}

// The grid's columns on phones, tablets (md), small desktops (lg) and desktops (xl), from its number of cells.
function gridColumns(cells: number) {
  // Eight across only from xl: at 1024 an eighth of the row is too narrow for a wide wordmark.
  if (cells % 8 === 0) return { md: 4, lg: 4, xl: 8, className: "md:grid-cols-4 xl:grid-cols-8" }
  if (cells % 6 === 0) return { md: 3, lg: 6, xl: 6, className: "md:grid-cols-3 lg:grid-cols-6" }
  if (cells % 5 === 0) return { md: 5, lg: 5, xl: 5, className: "md:grid-cols-5" }
  // Seven across only from xl too: at 1024 a seventh of the row cut the Tripadvisor wordmark (responsiveness check).
  return { md: 4, lg: 4, xl: 7, className: "md:grid-cols-4 xl:grid-cols-7" }
}

// Spans, written out so Tailwind finds them: index n is a span of n + 1 columns.
const SPAN = {
  base: ["", "col-span-2"],
  md: ["md:col-span-1", "md:col-span-2", "md:col-span-3", "md:col-span-4", "md:col-span-5", "md:col-span-6"],
  lg: ["lg:col-span-1", "lg:col-span-2", "lg:col-span-3", "lg:col-span-4", "lg:col-span-5", "lg:col-span-6", "lg:col-span-7"],
  xl: ["xl:col-span-1", "xl:col-span-2", "xl:col-span-3", "xl:col-span-4", "xl:col-span-5", "xl:col-span-6", "xl:col-span-7", "xl:col-span-8"],
}

// A grid never shows an empty cell (design lead, 2026-12-01): the last cell spans what its row has left, at each width.
function lastCellSpan(cells: number, columns: { md: number; lg: number; xl: number }) {
  const left = (cols: number) => (cols - (cells % cols)) % cols
  return cn(SPAN.base[left(2)], SPAN.md[left(columns.md)], SPAN.lg[left(columns.lg)], SPAN.xl[left(columns.xl)])
}

// Customer or partner logos (2026-11-21). A logo is never redrawn; it's shown in one color (the customer logo
// library's mono version) or in its own colors.
export function LogoCloud({ layout = "row", label, intro, logos, action, quotes, theme, surface, pattern, cardPattern, id, className }: LogoCloudProps) {
  // A grid's cells hold only logos: never a link or an empty cell (design lead, 2026-12-01).
  const cells = logos.length
  const columns = gridColumns(cells)
  const lastSpan = lastCellSpan(cells, columns)
  const [hovered, setHovered] = React.useState<string | undefined>()
  const shown = quotes?.find((q) => q.logo === hovered)
  if (layout === "split") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className} innerClassName="grid items-center gap-8 lg:grid-cols-2 lg:gap-x-(--web-split-gap)">
        <div className="flex flex-col items-start gap-3">
          {label && <p className={cn(type.small, "font-mono uppercase")}>{label}</p>}
          {intro && <h2 className={type.h6}>{intro}</h2>}
          {action && (
            <ArrowLink href={action.href} className="text-sm">
              {action.label}
            </ArrowLink>
          )}
        </div>
        <ul className="web-grid grid-cols-1 sm:grid-cols-3">
          {logos.map((logo) => (
            <li key={logo.name} className="group/cell grid h-20 place-items-center px-5">
              <Logo {...logo} small />
            </li>
          ))}
        </ul>
      </Section>
    )
  }
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className} innerClassName="flex flex-col gap-10">
      {(label || intro || action) && (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          {(label || intro) && (
            <div className="flex flex-col gap-2">
              {label && <p className={cn(type.small, "font-mono uppercase")}>{label}</p>}
              {intro && <h2 className={type.h6}>{intro}</h2>}
            </div>
          )}
          {action && (
            <ArrowLink href={action.href} className="text-sm md:ml-auto">
              {action.label}
            </ArrowLink>
          )}
        </div>
      )}
      {layout === "grid" ? (
        // Every logo turns to the text color on hover. A logo with a case study is a link: the whole cell, with an
        // arrow always in its corner, in the logos' color and indigo on hover (design lead, 2026-12-22; on hover only until then),
        // and the clickable cards' hover (web-plate-link: the edge and fill a step up), as every other card (design
        // lead, 2026-12-15; an indigo light from the bottom from 2026-11-26). The cells
        // hold only logos (2026-12-01): an action shows above the grid, as in the other layouts.
        // Columns follow the number of logos (2026-11-26): 14 in rows of 7, 10 in rows of 5, 12 or 18 in rows of 6
        // (3 on tablets), 16 in rows of 8 from xl, 4 below (design lead, 2026-12-09). Where a row comes up short at some width, the last cell spans the rest.
        <ul className={cn("web-grid grid-cols-2", columns.className)}>
          {logos.map((logo, i) => (
            <li
              key={logo.name}
              onPointerEnter={() => setHovered(logo.logo)}
              onPointerLeave={() => setHovered(undefined)}
              onFocus={() => setHovered(logo.logo)}
              className={cn("group/cell relative grid h-24 place-items-center px-6", logo.href && "web-plate-link", i === logos.length - 1 && lastSpan, quotes?.some((q) => q.logo === logo.logo) && "after:absolute after:bottom-2 after:size-1 after:rounded-full after:bg-(--web-indigo)")}
            >
              {logo.href ? (
                <a href={logo.href} aria-label={`${logo.name} case study`} className="absolute inset-0 grid place-items-center px-6 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color) focus-visible:ring-inset">
                  <ArrowUpRight aria-hidden className="absolute top-3 right-3 size-3.5 text-muted-foreground transition-colors duration-200 group-hover/cell:text-(--web-link) group-has-focus-visible/cell:text-(--web-link)" />
                  <span className="relative grid place-items-center"><Logo {...logo} /></span>
                </a>
              ) : (
                <Logo {...logo} />
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {layout === "grid" && quotes && (
        <figure aria-live="polite" className="flex min-h-16 flex-col items-center justify-center gap-1 text-center">
          {shown ? (
            <>
              <blockquote className={cn(type.body, "max-w-3xl text-foreground")}>"{shown.quote}"</blockquote>
              <figcaption className={type.small}>
                {shown.name}, {shown.company}
              </figcaption>
            </>
          ) : (
            <p className={type.small}>Hover a marked logo to read what the customer says.</p>
          )}
        </figure>
      )}
      {layout === "grid" ? null : layout === "wall" ? (
        <ul className="web-grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((logo) => (
            <li key={logo.name} className="group/logo grid h-24 place-items-center px-5">
              <Logo {...logo} hoverColor />
            </li>
          ))}
        </ul>
      ) : layout === "marquee" ? (
        <div className="web-marquee web-bleed overflow-hidden">
          <ul className="web-marquee-track flex w-max items-center">
            {[...logos, ...logos].map((logo, i) => (
              <li key={`${logo.name}-${i}`} aria-hidden={i >= logos.length || undefined} className="shrink-0 px-8">
                <Logo {...logo} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          {logos.map((logo) => (
            <li key={logo.name}>
              <Logo {...logo} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
