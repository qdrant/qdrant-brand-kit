import { cn } from "@qdrant/design-system/lib/utils"

import type { Feature } from "../content/sections"
import { ArrowLink } from "../lib/arrow-link"
import { FeaturePoint, FeaturePoints, FeatureTag } from "../lib/feature-parts"
import { Icon } from "../lib/icon"
import { Inline } from "../lib/inline"
import { Plate } from "../lib/plate"
import { IconTile } from "../lib/tone"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"

export type FeatureGridProps = SectionProps & {
  // Left out when the grid continues the section before it.
  header?: HeaderProps
  items: Feature[]
  columns?: 2 | 3 | 4
  // cards: each feature on a plate. cells: features in a grid of cards (web.css, .web-grid; a hairline grid until
  // 2026-12-14).
  // listing (proposal, PMM 2026-12-08: the benchmarks page's datasets and tooling, "like a list from Hugging Face"):
  // the features grouped by their tag into columns, each a list of compact rows: a small icon, the name, and one line
  // of facts (its points, joined by dots). The whole row links to the feature's href.
  // index (kept 2026-12-01): the heading held on the left while the features run down the right as rows of a
  // hairline list, each with its marker, title, text and link on one line, like a spec sheet.
  appearance?: "cards" | "cells" | "index" | "listing"
  // icon: a Lucide icon on a tinted tile. number: 01, 02… in mono, 40px and light indigo in cards and cells (14px
  // and muted in the index's rows). none: the title alone.
  marker?: "icon" | "number" | "none"
}

const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }

// A grid of features (2026-11-21): a heading block, then features as cards or cells, each with a marker, a title,
// a line or two and an optional link. The header's action sits on the right of the heading.
export function FeatureGrid({
  header,
  items,
  columns = 3,
  appearance = "cards",
  marker = "icon",
  theme,
  surface, pattern, cardPattern,
  id,
  className,
}: FeatureGridProps) {
  // An item's title is one step under the section's heading: an H3 under the header, an H2 when the section has
  // none, so the page's headings never skip a level (About's vision and mission, the review, 2026-12-09).
  const ItemHeading = header ? "h3" : "h2"
  if (appearance === "listing") {
    const groups = items.reduce<{ tag: string; items: Feature[] }[]>((acc, item) => {
      const tag = item.tag ?? ""
      const group = acc.find((g) => g.tag === tag)
      if (group) group.items.push(item)
      else acc.push({ tag, items: [item] })
      return acc
    }, [])
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min)">
        {header && <SectionHeader layout="stacked" kicker={header.kicker} title={header.title} description={header.description} />}
        <div className={cn("grid grid-cols-1 gap-10 lg:gap-12", groups.length > 1 && "md:grid-cols-2")}>
          {groups.map((group) => (
            <div key={group.tag} className="flex min-w-0 flex-col gap-3">
              {group.tag && (
                <ItemHeading className={cn(type.small, "flex items-baseline gap-2 font-medium text-foreground")}>
                  {group.tag}
                  <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">{group.items.length}</span>
                </ItemHeading>
              )}
              <ul className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <li key={item.title} className="flex">
                    <Plate
                      as={item.href ? "a" : "div"}
                      href={item.href}
                      className="group flex flex-1 items-start gap-3 rounded-lg px-4 py-3 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)"
                    >
                      <Icon name={item.icon} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <span className="flex min-w-0 flex-col gap-1">
                        {/* A repo or dataset name wraps rather than losing its end in a narrow card (responsiveness check). */}
                        <span className="font-mono text-sm [overflow-wrap:anywhere] text-foreground group-hover:text-(--web-link)">{item.title}</span>
                        {item.points && (
                          <span className={cn(type.xsmall, "flex flex-wrap gap-x-1.5 gap-y-0.5")}>
                            {item.points.map((pt, i) => (
                              <span key={pt.text} className="inline-flex gap-1.5">
                                {i > 0 && <span aria-hidden>·</span>}
                                {pt.text}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </Plate>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    )
  }

  if (appearance === "index") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)">
        {header && (
          <SectionHeader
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
            className="lg:sticky lg:top-24 lg:self-start lg:pr-10"
          />
        )}
        <ul className="flex flex-col border-t border-(--web-line)">
          {items.map((item, i) => {
            return (
              // The icon and the heading side by side, centered on each other; the description beside them, 48px
              // away, and all of it aligned to the top of the row (design lead, 2026-11-24). On phones the last row
              // has no line under it (marketing designer, 2026-12-01).
              <li
                key={item.id ?? `${item.title}-${i}`}
                id={item.id}
                className="group/row grid scroll-mt-24 gap-y-4 border-b border-(--web-line) py-7 max-md:last:border-b-0 sm:grid-cols-2 sm:items-start sm:gap-x-12"
              >
                <div className="flex items-center gap-4">
                  {marker === "icon" && item.icon ? (
                    <IconTile name={item.icon} />
                  ) : (
                    <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  )}
                  <ItemHeading className={heading.card}>
                    {item.href ? (
                      <a href={item.href} className="web-link-quiet">
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </ItemHeading>
                </div>
                <div className="flex flex-col items-start gap-3">
                  {item.text && (
                    <p className={type.small}>
                      <Inline text={item.text} />
                    </p>
                  )}
                  {item.link && (
                    <ArrowLink href={item.link.href} className="text-sm">
                      {item.link.label}
                    </ArrowLink>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      {header && (
        <SectionHeader
          layout={header.layout ?? (header.action ? "action" : "stacked")}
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
      {/* With no items the section is its heading alone, and renders no list (2026-12-05, Brand Resources'
          Trademarks; an empty list hidden by a class until 2026-12-09). */}
      {items.length > 0 && (
      <ul
        className={cn(
          appearance === "cells" ? "web-grid grid-cols-1" : "grid grid-cols-1 gap-(--web-card-gap)",
          // Four cards with drawings sit two across until xl: at 1024 a quarter of the row shrank each drawing to about
          // 100px (Edge's sync cards; responsiveness check, 2026-12-15). Text-only cards keep four from lg.
          columns === 4 && items.some((item) => item.cover) ? "md:grid-cols-2 xl:grid-cols-4" : cols[columns]
        )}
      >
        {items.map((item, i) => {
          const markerEl = (
            <>
              {marker === "icon" && item.icon && (
                <IconTile name={item.icon} />
              )}
              {/* The number reads like a large icon: 40px, twice the card title (design lead, 2026-12-01), in the
                  primary text color like every large number (design lead, 2026-12-04; indigo before). */}
              {marker === "number" && (
                <span className="font-mono text-(length:--qd-font-size-40) leading-none tracking-tight text-foreground tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
              )}
            </>
          )
          // The text grows to push the link to the card's bottom, so links line up in a row; with points, the points
          // grow instead, so the text and points start under the title and only the link sits at the bottom (the
          // review, 2026-12-10: a short card's text sat low, out of line with its neighbor's).
          const textEl = (
            <div className={cn("flex flex-col items-start gap-2", !item.points?.length && "flex-1")}>
              <FeatureTag tag={item.tag} className="mb-2" />
              <ItemHeading className={heading.card}>
                {item.href ? (
                  <a href={item.href} className="web-link-quiet">
                    {item.title}
                  </a>
                ) : (
                  item.title
                )}
              </ItemHeading>
              {item.text && (
                    <p className={type.small}>
                      <Inline text={item.text} />
                    </p>
                  )}
            </div>
          )
          const linkEl = item.actions ? (
            <div className="flex flex-wrap gap-x-6 gap-y-2">{item.actions}</div>
          ) : item.links?.length ? (
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {item.links.map((l) => (
                <ArrowLink key={l.href} href={l.href} className="text-sm">
                  {l.label}
                </ArrowLink>
              ))}
            </div>
          ) : (
            item.link &&
            (item.button ? (
              <LinkButton href={item.link.href} variant="secondary" className="self-start">
                {item.link.label}
              </LinkButton>
            ) : (
              <ArrowLink href={item.link.href} className="text-sm">
                {item.link.label}
              </ArrowLink>
            ))
          )
          const coverEl = item.cover && (
            <div className="-mx-2 -mt-2 mb-2 overflow-hidden rounded-lg border border-(--web-line)">{item.cover}</div>
          )
          const points = item.points ?? []
          const half = Math.ceil(points.length / 2)
          // From xl, each side sits close to the visual and mirrors the other: the left one aligned toward it. Under
          // xl the points sit under the visual in two columns: beside it at 1024 they had about 150px and wrapped to
          // four lines (the review, 2026-12-10; from lg until then).
          const side = (list: typeof points, className?: string, toward?: boolean) => (
            <div className={cn("flex flex-col gap-10 xl:max-w-64 xl:gap-16", className)}>
              {list.map((p) => (
                <FeaturePoint key={p.text} point={p} className={cn(toward && "xl:items-end xl:text-right")} />
              ))}
            </div>
          )
          // A wide card with its visual in the center (design lead, 2026-11-22): the title above, the points around the
          // visual, half on each side, each with its icon and facing it, and the link under it. On phones: title, visual, points.
          // A wide card with a visual beside it: the text on the left, the visual on the right, from lg.
          const body =
            item.wide && item.visual && item.visualPlacement === "center" ? (
              <div className="flex flex-col items-center gap-10">
                <div className="flex flex-col items-center gap-4 text-center">
                  {markerEl}
                  <FeatureTag tag={item.tag} />
                  <ItemHeading className={heading.card}>{item.title}</ItemHeading>
                  {item.text && (
                    <p className={type.small}>
                      <Inline text={item.text} />
                    </p>
                  )}
                </div>
                <div className="grid w-full grid-cols-1 items-center gap-10 sm:grid-cols-2 xl:grid-cols-[1fr_auto_1fr] xl:gap-x-(--web-split-gap)">
                  <div className="w-fit max-w-full justify-self-center sm:col-span-2 xl:order-2 xl:col-span-1">{item.visual}</div>
                  {side(points.slice(0, half), "xl:order-1 xl:justify-self-end", true)}
                  {side(points.slice(half), "xl:order-3 xl:justify-self-start")}
                </div>
                {linkEl}
              </div>
            ) : item.wide && item.visual ? (
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-x-(--web-split-gap)">
                {/* The text is one box as wide as its paragraph's reading measure (the rule "Running text keeps a
                    reading measure"), so the title wraps at the same edge as the text under it (design lead,
                    2026-12-15: it ran the column's full width), a little narrower than the measure (44ch) and the
                    title balanced, so its last line is never one word alone (design lead, 2026-12-15). */}
                <div className="flex max-w-[44ch] flex-col items-start gap-4 text-(length:--qd-font-size-14) [&_h2]:text-balance [&_h3]:text-balance">
                  {markerEl}
                  {textEl}
                  <FeaturePoints points={item.points} className="w-full" />
                  {linkEl}
                </div>
                <div className="w-fit max-w-full justify-self-center lg:justify-self-end">{item.visual}</div>
              </div>
            ) : (
              <>
                {coverEl}
                {markerEl}
                {textEl}
                {item.visual && <div className="py-4">{item.visual}</div>}
                <FeaturePoints points={item.points} className="flex-1" />
                {linkEl}
              </>
            )
          // A plain item sits on the page, no card, its edges on the container's, with the heading-to-content gap
          // under it before the cards (design lead, 2026-12-15).
          return item.plain ? (
            <li key={item.id ?? `${item.title}-${i}`} id={item.id} className={cn("flex scroll-mt-24 flex-col gap-4 pb-(--qd-layout-heading-to-content-min)", item.wide && "col-span-full")}>
              {body}
            </li>
          ) : appearance === "cards" ? (
            <Plate as="li" key={item.id ?? `${item.title}-${i}`} id={item.id} className={cn("flex scroll-mt-24 flex-col gap-4 rounded-xl p-6", item.wide && "col-span-full")}>
              {body}
            </Plate>
          ) : (
            <li key={item.id ?? `${item.title}-${i}`} id={item.id} className={cn("flex scroll-mt-24 flex-col gap-4 px-(--web-rail-gap) py-8", item.wide && "col-span-full")}>
              {body}
            </li>
          )
        })}
      </ul>
      )}
    </Section>
  )
}
