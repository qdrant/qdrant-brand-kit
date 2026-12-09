import { cn } from "@qdrant/design-system/lib/utils"

import type { Partner, PartnerGroup } from "../content/company"
import { ArrowLink } from "../lib/arrow-link"
import { BrandLogo, hasBrandLogo } from "../lib/brand-logo"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"

export type PartnerDirectoryProps = SectionProps & {
  header: HeaderProps
  // Each category a row, its title and line on the left, its partners in cells on the right (the one layout since
  // 2026-12-05: the tagged grid was dropped and the cards became cells).
  groups: PartnerGroup[]
}

// The partner's logo in place of its name (design lead, 2026-12-05; above it until then), in one color
// (lib/brand-logo.tsx) at an even optical size in a 40px row; a partner without a logo shows its name in the same row.
// A logo that's a symbol alone (`mark`: Azure's, Airnauts') keeps the name beside it, so the card still names the
// company. The heading always holds the name for screen readers: an H4 under a category's H3, an H3 in the grid.
function Wordmark({ name, logo, mark, level = 3 }: { name: string; logo?: string; mark?: boolean; level?: 3 | 4 }) {
  const Heading = level === 4 ? "h4" : "h3"
  const hasLogo = Boolean(logo && hasBrandLogo(logo))
  return (
    <Heading className={cn(heading.card, "flex h-10 items-center gap-3")}>
      {hasLogo && logo && (
        <BrandLogo id={logo} decorative optical={mark ? { area: 1600, max: 40 } : { area: 2400, max: 40 }} className="max-w-44 text-foreground" />
      )}
      {hasLogo && !mark ? <span className="sr-only">{name}</span> : name}
    </Heading>
  )
}

function PartnerBody({ partner }: { partner: Partner }) {
  return (
    <>
      <Wordmark name={partner.name} logo={partner.logo} mark={partner.mark} level={4} />
      <p className={cn(type.small, "flex-1")}>{partner.text}</p>
      {partner.link && (
        <ArrowLink href={partner.link.href} className="text-sm">
          {partner.link.label}
        </ArrowLink>
      )}
    </>
  )
}

// The empty cells a row of `columns` needs after `count` items.
const pads = (count: number, columns: number) => Array.from({ length: (columns - (count % columns)) % columns }, (_, k) => k)

// A directory of partners by category (2026-11-21), in the site's categories and order, each with its logo in place of
// its name (its name where it has none); a card links out only where the site does.
export function PartnerDirectory({ header, groups, theme, surface, pattern, cardPattern, id, className }: PartnerDirectoryProps) {
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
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
      {/* Each category a row between the page's lines, its partners in hairline cells instead of cards (design lead,
          2026-12-05): the cells reach the right rail and the row's lines above and below, and the last row sits on
          the section's bottom line (.web-cells-end); on phones they reach both rails under the title. */}
      <div className="web-cells-end flex flex-col">
        {groups.map((group) => (
          <div key={group.title} className="web-rule web-bleed grid lg:grid-cols-3 lg:gap-x-(--web-split-gap)">
            {/* The title's padding is the cells' from lg, so its top lines up with the first cell's. */}
            <div className="flex flex-col gap-2 py-10 lg:py-8">
              <h3 className={heading.card}>{group.title}</h3>
              <p className={type.small}>{group.text}</p>
            </div>
            <ul className="web-grid web-grid-end grid-cols-1 md:grid-cols-2 lg:col-span-2">
              {group.partners.map((partner) => (
                <li key={partner.name} className="flex flex-col gap-3 px-6 py-8">
                  <PartnerBody partner={partner} />
                </li>
              ))}
              {/* Empty cells fill the last row, so the grid's line color doesn't show through a gap. */}
              {pads(group.partners.length, 2).map((k) => (
                <li key={`pad-${k}`} aria-hidden className="hidden md:block" />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
