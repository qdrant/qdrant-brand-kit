import { cn } from "@qdrant/design-system/lib/utils"

import { BrandLogo, hasBrandLogo } from "../lib/brand-logo"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"

export type SponsorTiersProps = SectionProps & {
  header?: HeaderProps
  // Highest tier first. Each sponsor is its name, and its logo by its id in content/brand-logos.ts when the library
  // has one; without one the name stands in, set as text.
  tiers: { name: string; sponsors: (string | { name: string; logo?: string })[] }[]
  // tiers: one cell grid per tier, larger cells for higher tiers.
  layout?: "tiers"
}

// Cell size and columns by rank: the first tier gets the largest cells. One column on phones; from the breakpoint,
// empty cells fill the last row so the grid's lines stay whole.
const ranks = [
  { cols: "grid-cols-1 sm:grid-cols-2", count: 2, filler: "hidden sm:grid", cell: "h-40 md:h-48", name: "text-2xl md:text-3xl", logo: { area: 4800, max: 56 } },
  { cols: "grid-cols-1 md:grid-cols-3", count: 3, filler: "hidden md:grid", cell: "h-32", name: "text-xl", logo: { area: 2400, max: 40 } },
  { cols: "grid-cols-1 md:grid-cols-4", count: 4, filler: "hidden md:grid", cell: "h-24", name: "text-lg", logo: { area: 1600, max: 32 } },
]

// An event's sponsors grouped by tier (2026-11-21): each tier a mono label over a hairline cell grid, the cells
// larger for higher tiers. Logos are never redrawn, in one muted color that follows the theme; a sponsor without one
// shows its name as text. The empty cells that complete a row hold an open slot, "Your logo", linked to the
// heading's action when there is one (design lead, 2026-12-05).
export function SponsorTiers({ header, tiers, theme, surface, pattern, cardPattern, id, className }: SponsorTiersProps) {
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
        <SectionHeader
          layout={action ? "action" : "stacked"}
          kicker={header.kicker}
          title={header.title}
          description={header.description}
          actions={action}
        />
      )}
      <div className="flex flex-col gap-12">
        {tiers.map((tier, t) => {
          const rank = ranks[Math.min(t, ranks.length - 1)]!
          const fillers = (rank.count - (tier.sponsors.length % rank.count)) % rank.count
          return (
            <section key={tier.name} aria-label={tier.name} className="flex flex-col gap-4">
              <h3 className="font-mono text-xs text-muted-foreground uppercase">{tier.name}</h3>
              <ul className={cn("web-grid", rank.cols)}>
                {tier.sponsors.map((s) => {
                  const sponsor = typeof s === "string" ? { name: s } : s
                  return (
                    <li key={sponsor.name} className={cn("grid place-items-center px-6", rank.cell)}>
                      {sponsor.logo && hasBrandLogo(sponsor.logo) ? (
                        <BrandLogo id={sponsor.logo} optical={rank.logo} className="max-w-[60%] text-muted-foreground" />
                      ) : (
                        <span className={cn("font-display font-medium tracking-tight text-foreground", rank.name)}>{sponsor.name}</span>
                      )}
                    </li>
                  )
                })}
                {Array.from({ length: fillers }, (_, i) => (
                  <li key={`empty-${i}`} className={cn("place-items-center px-6", rank.filler, rank.cell)}>
                    <OpenSlot href={header?.action?.href} />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </Section>
  )
}

// An open sponsor slot: an outline the size of a logo, its edge in the site's dashes (4px, 8px apart), with "Your logo"
// in mono (design lead, 2026-12-05), a link to become a sponsor when the section has one. The slots repeat the
// heading's action, so they're for the pointer only: out of the tab order and hidden from screen readers, which reach
// the action once, by its own name (the review, 2026-12-09).
function OpenSlot({ href }: { href?: string }) {
  const cls =
    "web-dashed flex h-12 w-40 max-w-full items-center justify-center rounded-lg border font-mono text-xs text-muted-foreground uppercase"
  return href ? (
    <a href={href} tabIndex={-1} aria-hidden className={cn(cls, "transition-colors hover:text-foreground")}>
      Your logo
    </a>
  ) : (
    <span aria-hidden className={cls}>
      Your logo
    </span>
  )
}
