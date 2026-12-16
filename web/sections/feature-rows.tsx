import { ArrowLink } from "../lib/arrow-link"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Feature } from "../content/sections"
import { FeaturePoints, FeatureTag } from "../lib/feature-parts"
import { Inline } from "../lib/inline"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { PatternLayers } from "../patterns"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { IconTile } from "../lib/tone"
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
  // How the closing shows (design lead, 2026-12-10, Home A): "card", its line and button on a card beside the heading;
  // "band", no card: the header in a band from the section's top to the rows' space, over headerPattern, the
  // heading on the left, its line and button on the right, aligned to the heading's bottom (design lead, 2026-12-11;
  // the line under the heading and the button alone on the right before). Its button marks the center of a ring
  // pattern (data-ring-center). "split", the default (the home, design lead, 2026-12-14; first Home D's title cell,
  // 2026-12-11): no card, the heading on the left, its line and button on the right, as in the band, with the section's
  // own space above it. With "card" and "split" the heading is a super-heading, 128px above the rows, whose own
  // headings read as its children (SectionHeader superHeading, design lead, 2026-12-14).
  closingLayout?: "card" | "band" | "split"
  headerPattern?: string[]
  // The rows' columns from lg: "even", half and half (the default); "form", the signup form's 5:7 with its 96px gap,
  // the media in the wide column, so a row under a form lines its visual up with the form (the RAG guide, 2026-12-15).
  split?: "even" | "form"
}

// Features one per row, text beside media, alternating sides (2026-11-21). Each row's media sits on a plate in a
// tray: the row's `visual` (a product screen or diagram from web/visuals), or a placeholder until a page supplies
// one. A row can start with its icon on a tile (never a number); it can carry a tag, labeled points and an id to jump to.
export function FeatureRows({ header, rows, start = "media-right", closing, closingLayout = "split", headerPattern, split = "even", theme, surface, pattern, cardPattern, id, className }: FeatureRowsProps) {
  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      // With the band, 80px above it at every width, the sections' smaller padding (design lead, 2026-12-11; 104px from lg
      // the day before, 120 before that); the section's bottom as usual.
      spacing={closingLayout === "band" ? "none" : "default"}
      className={cn(
        closingLayout === "band" &&
          "pt-(--qd-layout-section-padding-min) pb-(--qd-layout-section-padding-min) lg:pb-(--qd-layout-section-padding-max)",
        className
      )}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      {header && closing && closingLayout === "band" && (
        // The band's space below its text equals the section's above it, at every width, down to the rows' space (design
        // lead, 2026-12-10: top and bottom even; 104px from lg until 2026-12-11; a rule over the rows until 2026-12-14).
        <div
          data-ring-band
          className="relative pb-[calc(var(--qd-layout-section-padding-min)-var(--qd-layout-heading-to-content-min))] lg:pb-[calc(var(--qd-layout-section-padding-min)-var(--qd-layout-heading-to-content-max))]"
        >
          {headerPattern && (
            <div
              aria-hidden
              className="absolute -inset-x-(--web-rail-gap) -top-20 -bottom-(--qd-layout-heading-to-content-min) lg:-bottom-(--qd-layout-heading-to-content-max)"
            >
              <PatternLayers ids={headerPattern} />
            </div>
          )}
          <SectionHeader
            layout="split"
            kicker={header.kicker}
            title={header.title}
            // The line in two lines, at most 40 characters wide, so it balances the two-line heading on the left: a long
            // first line and a short second one, "and cost goals." on the home page (design lead, 2026-12-11; one long
            // line, then two even ones, earlier that day).
            description={<span className="block max-w-[40ch] text-wrap">{closing.text}</span>}
            actions={
              <LinkButton data-ring-center href={closing.action.href} variant="default" decided className="pointer-events-auto">
                {closing.action.label}
              </LinkButton>
            }
            className="pointer-events-none relative"
          />
        </div>
      )}
      {header && closing && closingLayout === "split" && (
        <SectionHeader
          superHeading
          layout="split"
          kicker={header.kicker}
          title={header.title}
          description={<span className="block max-w-[40ch] text-wrap">{closing.text}</span>}
          actions={
            <LinkButton href={closing.action.href} variant="default" decided>
              {closing.action.label}
            </LinkButton>
          }
        />
      )}
      {(header || closing) && !(header && closing && closingLayout !== "card") && (
        // The heading block as a super-heading (web.css, .web-super-heading): on its wrapper, which holds the closing card
        // too. Also a heading with no closing, or a closing with no heading, whatever the layout.
        <div
          className={cn(
            header && "web-super-heading",
            header && closing && "grid items-center gap-8 lg:grid-cols-2 lg:gap-(--qd-layout-column-gap)"
          )}
        >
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
      {/* Under the band, the rows start a section's padding below it, as far as the section ends below the last one
          (design lead, 2026-12-11; under a rule until 2026-12-14). Under a super-heading, its 128px. */}
      <div
        className={cn(
          "web-feature-rows flex flex-col gap-16 lg:gap-24",
          closing && closingLayout === "band" && "pt-(--qd-layout-section-padding-min) lg:pt-(--qd-layout-section-padding-max)"
        )}
      >
        {rows.map((row, i) => {
          const mediaLeft = (i % 2 === 0) === (start === "media-left")
          const single = !header && rows.length === 1
          return (
            <div
              key={row.title || i}
              id={row.id}
              className={cn(
                "grid scroll-mt-24 grid-cols-1 items-center gap-8",
                split === "form"
                  ? cn("lg:gap-x-(--qd-spacing-96)", mediaLeft ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")
                  : "lg:grid-cols-2 lg:gap-x-(--web-split-gap)"
              )}
            >
              {single ? (
                <div className={cn("flex flex-col items-start gap-8 lg:max-w-lg", mediaLeft ? "lg:order-2 lg:justify-self-end" : "")}>
                  {/* Its paragraph is 16px, the size of the paragraphs under it (its points), so the row reads in one
                      text size (design lead, 2026-12-15; the 18px lead until then). */}
                  <SectionHeader kicker={row.tag} title={row.title} description={row.text} cell={false} size="body" />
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
                {row.icon && <IconTile name={row.icon} />}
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
