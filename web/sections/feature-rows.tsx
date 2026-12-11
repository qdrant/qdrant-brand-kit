import { ArrowLink } from "../lib/arrow-link"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Feature } from "../content/sections"
import { FeaturePoints, FeatureTag } from "../lib/feature-parts"
import { Inline } from "../lib/inline"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { IconTile, type Tone } from "../lib/tone"
import { heading, type } from "../lib/type"

export type FeatureRowsProps = SectionProps & {
  // Optional (2026-11-26): without it, each row's title is the section's heading (an h2), and a single row is the
  // whole section: its tag as the kicker, its title at section size, its points, and its link as a button.
  header?: HeaderProps
  rows: Feature[]
  // Which side the first row's media is on; the rows alternate from there.
  start?: "media-right" | "media-left"
  // closing (proposal, PMM 2026-12-04, Meina and Daniel's 1:1): a line and a button in their own block beside the
  // heading, so the heading stands alone as a title, with a rule before the rows.
  closing?: { text: string; action: { label: string; href: string } }
}

// Features one per row, text beside media, alternating sides (2026-11-21). Each row's media sits on a plate in a
// tray: the row's `visual` (a product screen or diagram from web/visuals), or a placeholder until a page supplies
// one. A row can start with its icon on a tile (never a number); it can carry a tag, labeled points and an id to jump to.
export function FeatureRows({ header, rows, start = "media-right", closing, theme, surface, pattern, cardPattern, id, className }: FeatureRowsProps) {
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      {(header || closing) && (
        <div className={cn(header && closing && "grid items-center gap-8 lg:grid-cols-2 lg:gap-(--qd-layout-column-gap)")}>
          {header && (
            <SectionHeader
              layout={closing ? "stacked" : "split"}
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
          )}
          {closing && (
            <Plate className="flex flex-col items-start gap-5 rounded-xl p-8">
              <p className={heading.card}>{closing.text}</p>
              <LinkButton href={closing.action.href} variant="secondary">
                {closing.action.label}
              </LinkButton>
            </Plate>
          )}
        </div>
      )}
      <div className={cn("flex flex-col gap-16 lg:gap-24", closing && "web-rule web-bleed pt-12 lg:pt-16")}>
        {rows.map((row, i) => {
          const mediaLeft = (i % 2 === 0) === (start === "media-left")
          const single = !header && rows.length === 1
          return (
            <div key={row.title || i} id={row.id} className="grid scroll-mt-24 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-x-(--web-split-gap)">
              {single ? (
                <div className={cn("flex flex-col items-start gap-8 lg:max-w-lg", mediaLeft ? "lg:order-2 lg:justify-self-end" : "")}>
                  <SectionHeader kicker={row.tag} title={row.title} description={row.text} />
                  <FeaturePoints points={row.points} className="w-full" />
                  {row.link && (
                    <LinkButton href={row.link.href} variant="secondary">
                      {row.link.label}
                    </LinkButton>
                  )}
                </div>
              ) : (
              <div className={cn("flex flex-col items-start gap-4 lg:max-w-md", mediaLeft ? "lg:order-2 lg:justify-self-end" : "")}>
                {/* No numbers before a row's title (design lead, 2026-12-01), and the title one step under the
                    section's H2 at every width: heading.row, 32px on desktop (20px with 01, 02… before). */}
                {row.icon && <IconTile name={row.icon} tone={(row.tone as Tone) ?? "indigo"} />}
                <FeatureTag tag={row.tag} />
                {/* A row may have no title, a passage of a story beside its photo (About, 2026-12-05), and its text may
                    hold more than one paragraph, a blank line between them. */}
                {row.title && (header ? <h3 className={heading.row}>{row.title}</h3> : <h2 className={heading.row}>{row.title}</h2>)}
                {row.text?.split("\n\n").map((para) => (
                  <p key={para} className={type.body}>
                    <Inline text={para} />
                  </p>
                ))}
                <FeaturePoints points={row.points} className="w-full" />
                {/* A row's link is a secondary button, like the single row's, 8px further from the text (design lead,
                    2026-12-04; a text link until then). */}
                {row.link && (
                  <LinkButton href={row.link.href} variant="secondary" className="mt-2">
                    {row.link.label}
                  </LinkButton>
                )}
                {/* A row's extra links (Feature.links) as text links under its button (proposal, PMM, 2026-12-10). */}
                {row.links?.map((l) => (
                  <ArrowLink key={l.href} href={l.href} className="text-sm">
                    {l.label}
                  </ArrowLink>
                ))}
              </div>
              )}
              {row.visual && row.visualFrame === "none" ? (
                <div className={cn("w-fit max-w-full justify-self-center", mediaLeft ? "lg:order-1 lg:justify-self-start" : "lg:justify-self-end")}>
                  {row.visual}
                </div>
              ) : row.visual ? (
                <div
                  className={cn(
                    "web-tray w-fit max-w-full justify-self-center rounded-[calc(var(--radius-xl)+4px)]",
                    mediaLeft ? "lg:order-1 lg:justify-self-start" : "lg:justify-self-end"
                  )}
                >
                  <Plate className="overflow-hidden rounded-xl">{row.visual}</Plate>
                </div>
              ) : (
                <div className={cn("web-tray rounded-[calc(var(--radius-xl)+4px)]", mediaLeft && "lg:order-1")}>
                  <MediaFrame label="Illustration" className="web-plate" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
