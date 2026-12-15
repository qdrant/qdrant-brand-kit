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
// A logo that's a symbol alone (`mark`: Azure's, Airnauts') keeps the name beside it, so the cell still names the
// company. The heading always holds the name for screen readers, an H4 under its category's H3.
function Wordmark({ name, logo, mark }: { name: string; logo?: string; mark?: boolean }) {
  const hasLogo = Boolean(logo && hasBrandLogo(logo))
  return (
    <h4 className={cn(heading.card, "flex h-10 items-center gap-3")}>
      {hasLogo && logo && (
        <BrandLogo id={logo} decorative optical={mark ? { area: 1600, max: 40 } : { area: 2400, max: 40 }} className="max-w-44 text-foreground" />
      )}
      {hasLogo && !mark ? <span className="sr-only">{name}</span> : name}
    </h4>
  )
}

function PartnerBody({ partner }: { partner: Partner }) {
  return (
    <>
      <Wordmark name={partner.name} logo={partner.logo} mark={partner.mark} />
      <p className={cn(type.small, "flex-1")}>{partner.text}</p>
      {partner.link && (
        <ArrowLink href={partner.link.href} className="text-sm">
          {partner.link.label}
        </ArrowLink>
      )}
    </>
  )
}

// A directory of partners by category (2026-11-21), in the site's categories and order, each with its logo in place of
// its name (its name where it has none); a cell links out only where the site does.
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
      {/* Each category a row, its title on the left and its partners in a grid of cards on the right; on phones the cards
          under the title (design lead, 2026-12-05: hairline cells between the page's lines until 2026-12-14). */}
      <div className="flex flex-col gap-8">
        {groups.map((group) => (
          <div key={group.title} className="grid lg:grid-cols-3 lg:gap-x-(--web-split-gap)">
            {/* The title's padding is the cards' from lg, so its top lines up with the first card's text. */}
            <div className="flex flex-col gap-2 py-10 lg:py-8">
              <h3 className={heading.card}>{group.title}</h3>
              <p className={type.small}>{group.text}</p>
            </div>
            <ul className="web-grid grid-cols-1 md:grid-cols-2 lg:col-span-2">
              {group.partners.map((partner) => (
                <li key={partner.name} className="flex flex-col gap-3 px-6 py-8">
                  <PartnerBody partner={partner} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
