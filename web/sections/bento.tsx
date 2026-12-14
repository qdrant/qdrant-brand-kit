import type * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"

import { ArrowLink } from "../lib/arrow-link"
import { Inline } from "../lib/inline"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { Plate } from "../lib/plate"
import { PatternLayers, PixelDriftOpenLayer } from "../patterns"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { Feature } from "../content/sections"
import type { HeaderProps } from "../lib/section-props"
import { Icon } from "../lib/icon"
import { toneAt, type Tone } from "../lib/tone"
import { heading, type } from "../lib/type"

export type BentoProps = SectionProps & {
  // Left out where the site's section has no heading (2026-12-02, the Security page's enterprise cards).
  header?: HeaderProps
  // With no header, an H2 that only screen readers read, so the cards' H3s don't fall under the section before
  // (2026-12-03, the review of the Security page).
  label?: string
  // checklist: a large tile with a checklist beside three captioned media tiles (list and tiles). cards
  // (2026-11-24): 4, 5 or 6 cards (cards), arranged by how many there are.
  layout?: "checklist" | "cards"
  // The large tile: a title and a checklist.
  // link (proposal, PMM 2026-12-03): an arrow link under the checklist, for the page that covers it.
  // visual (proposal, PMM 2026-12-04): a visual under the checklist, such as provider logos.
  // visualFirst: the visual at the tile's top and the text at its bottom (the homes' Security tile, design lead,
  // 2026-12-11), with no pattern behind it (design lead, 2026-12-12; Pixel drift at the top, faded down and at 30%,
  // before). pattern: a pattern at the top of that tile instead, over its top 60% and faded down (Home C's Depth haze,
  // design lead, 2026-12-12). patternHold: how far down that layer the pattern stays full before it fades out, in
  // percent, 30 by default; the homes with their hero's pattern there hold it to 60, so the hero's horizon, wave or
  // LEDs show and fade out just above the heading (design lead, 2026-12-12).
  list?: {
    title?: string
    items: string[]
    link?: { label: string; href: string }
    visual?: React.ReactNode
    visualFirst?: boolean
    pattern?: string
    patternHold?: number
  }
  // The small tiles: a caption each, over a media slot, or over its own visual (web/visuals) when a page gives one
  // (2026-11-26, the home page's enterprise tiles).
  // href (proposal, PMM 2026-12-03): the caption links to the tile's page.
  // text, items, link (proposal, PMM 2026-12-04, home relaunch Dec 4 review): a tile with a line, its details as a
  // checklist, and an arrow link, beside its visual when the tile is wide (from 1024px), under it when small. With two tiles, both are wide,
  // stacked beside the large tile.
  tiles?: (
    | string
    | {
        title: string
        visual?: React.ReactNode
        href?: string
        text?: string
        items?: string[]
        link?: { label: string; href: string }
      }
  )[]
  // Cards for the cards layout: an icon, a title and a line each, 4 to 6 of them, with a tag and a link where the
  // site has them; a card's own visual fills its media slot.
  cards?: Feature[]
  // false: no placeholder in a large card's media slot; it shows only a card's own visual (2026-12-02, the Security
  // page, which has a visual for one of its large cards).
  media?: boolean
  // Proposal (PMM, 2026-12-04, home relaunch Dec 4 review: "tighten the security section"): compact cards in the
  // cards layout, with less padding, a smaller gap inside each card, shorter media slots, and rows sized to their
  // content instead of all the same height. In the checklist layout, the same for the large tile and rich tiles.
  compact?: boolean
}

// The cards layout's arrangement on a 6-column grid, by count (design lead, 2026-11-24), and where each card's media
// slot sits: "top" above its text, "side" beside it (text left, media right, from 1024px; under it before), "below"
// under it.
// - 4: wide and narrow, then narrow and wide; the wide ones have media on top.
// - 5: two halves, then three thirds; the halves have media on top.
// - 6 (design lead, 2026-12-02): a tall card on the left, a wide one beside it with two small ones under it, then a
//   wide card and a small one. Every card has media: the tall one on top of its text, the wide ones beside it, the
//   small ones under their text. On tablets the tall and the first wide card take the full row, the rest pair up.
type Place = { span: string; media?: "top" | "side" | "below"; md?: string }
const arrangements: Record<number, Place[]> = {
  // Proposal (PMM, 2026-12-04, home relaunch Dec 4 review): 3 cards, three thirds, media on top.
  3: [
    { span: "lg:col-span-2", media: "top" },
    { span: "lg:col-span-2", media: "top" },
    { span: "lg:col-span-2", media: "top", md: "md:col-span-2" },
  ],
  4: [
    { span: "lg:col-span-4", media: "top" },
    { span: "lg:col-span-2" },
    { span: "lg:col-span-2" },
    { span: "lg:col-span-4", media: "top" },
  ],
  5: [
    { span: "lg:col-span-3", media: "top" },
    { span: "lg:col-span-3", media: "top" },
    { span: "lg:col-span-2" },
    { span: "lg:col-span-2" },
    { span: "lg:col-span-2" },
  ],
  6: [
    { span: "lg:col-span-2 lg:row-span-2", media: "top", md: "md:col-span-2" },
    { span: "lg:col-span-4", media: "side", md: "md:col-span-2" },
    { span: "lg:col-span-2", media: "below", md: "" },
    { span: "lg:col-span-2", media: "below", md: "" },
    { span: "lg:col-span-4", media: "side", md: "" },
    { span: "lg:col-span-2", media: "below", md: "" },
  ],
}

// Tiles of different sizes in one grid (2026-11-21). checklist: a large tile with a checklist beside smaller tiles,
// each a caption over a media slot. cards: 4 to 6 cards arranged by count (see arrangements). Every tile is a
// plate; the media slots are placeholders until a page supplies them.
export function Bento({
  header,
  layout = "checklist",
  list,
  tiles = [],
  cards = [],
  label,
  media: placeholders = true,
  compact = false,
  tones = "mixed",
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: BentoProps & { tones?: Tone | "mixed" }) {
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
      {!header && label && <h2 className="sr-only">{label}</h2>}
      {header && (
        <SectionHeader
          layout="action"
          // The button level with the bottom of the text, as on every header with a button (design lead, 2026-12-11; level
          // with the top of the heading in the compact bento before, a proposal from PMM, 2026-12-04).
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
      {layout === "cards" ? (
        <ul
          className={cn(
            "grid gap-(--web-card-gap) md:grid-cols-2 lg:grid-cols-6",
            // Six cards: the three rows the same height, like the reference (design lead, 2026-12-02).
            cards.length === 6 && !compact && "lg:auto-rows-fr"
          )}
        >
          {cards.map((card, i) => {
            const place: Place = arrangements[cards.length]?.[i] ?? {
              span: "lg:col-span-2",
            }
            const tone =
              (card.tone as Tone) ?? (tones === "mixed" ? toneAt(i) : tones)
            // On tablets two columns: the first card, and the last when the rest don't pair up, take the full row,
            // unless the arrangement says otherwise.
            const fullOnMd =
              i === 0 ||
              (i === cards.length - 1 && (cards.length - 1) % 2 === 1)
            // A card's own visual fills its media slot; with media={false}, a card without one has no slot, its text
            // at the top like the cards beside it.
            const media = !place.media ? null : card.visual ? (
              <div
                className={cn(
                  "flex flex-1 items-center justify-center",
                  compact ? "min-h-24" : "min-h-44"
                )}
              >
                {card.visual}
              </div>
            ) : (
              placeholders && (
                <MediaFrame
                  label="Image"
                  className={cn(
                    "aspect-auto min-h-44 flex-1 rounded-lg border-0 bg-transparent",
                    place.media === "side" && "lg:min-h-56"
                  )}
                />
              )
            )
            return (
              <Plate
                as="li"
                key={card.title}
                className={cn(
                  "flex flex-col rounded-xl",
                  compact ? "gap-4 p-5" : "gap-6 p-6",
                  place.span,
                  place.md ?? (fullOnMd && "md:col-span-2"),
                  place.media === "side" && "lg:flex-row lg:items-end"
                )}
              >
                {media && (place.media === "top" || place.media === "side") && (
                  <div
                    className={cn(
                      "flex flex-1 flex-col",
                      place.media === "side" && "order-last lg:self-stretch"
                    )}
                  >
                    {media}
                  </div>
                )}
                <div
                  className={cn(
                    "flex flex-col gap-3",
                    place.media === "side" && "lg:w-2/5 lg:shrink-0"
                  )}
                >
                  {card.tag && (
                    <p className={cn(type.xsmall, "font-mono uppercase")}>
                      {card.tag}
                    </p>
                  )}
                  {/* A card's icon is bare, without a tile, in its color family, at the title's size: 20px (design
                      lead, 2026-12-01). */}
                  <div className="flex items-center gap-3">
                    {card.icon && (
                      <span
                        className={cn(
                          `web-tone-${tone}`,
                          "flex shrink-0 text-(--tone-fg) [&_svg]:size-5"
                        )}
                      >
                        <Icon name={card.icon} />
                      </span>
                    )}
                    <h3 className={heading.card}>{card.title}</h3>
                  </div>
                  {card.text && (
                    <p className={type.small}>
                      <Inline text={card.text} />
                    </p>
                  )}
                  {card.link && (
                    <ArrowLink href={card.link.href} className="mt-1 text-sm">
                      {card.link.label}
                    </ArrowLink>
                  )}
                </div>
                {place.media === "below" && media}
              </Plate>
            )
          })}
        </ul>
      ) : (
        <div className="grid gap-(--web-card-gap) md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
          <Plate
            className={cn(
              "relative flex flex-col rounded-xl lg:row-span-2",
              compact ? "gap-4 p-6" : "gap-6 p-8"
            )}
          >
            {/* A subtle pattern fills the tall tile's empty bottom: Pixel drift, faded up into the list (design lead,
                2026-11-26), and full to the tile's bottom edge, where there's no text to quiet it for (2026-12-01). */}
            {!list?.visualFirst && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-xl opacity-70 [mask-image:linear-gradient(to_top,black,transparent)]"
              >
                <PixelDriftOpenLayer />
              </span>
            )}
            {list?.visualFirst && list.pattern && (
              <span
                aria-hidden
                className="web-tile-pattern pointer-events-none absolute inset-x-0 top-0 h-3/5 overflow-hidden rounded-t-xl [mask-image:linear-gradient(to_bottom,black_var(--hold),transparent)]"
                style={{ "--hold": `${list.patternHold ?? 30}%` } as React.CSSProperties}
              >
                <PatternLayers ids={[list.pattern]} />
              </span>
            )}
            {list?.visual && list.visualFirst && <div className="relative">{list.visual}</div>}
            {list?.title && (
              <h3 className={cn(heading.card, "relative", list.visualFirst && "mt-auto")}>{list.title}</h3>
            )}
            {/* Compact (the homes): the items 4px apart, close as a small paragraph's lines (design lead, 2026-12-12;
                10px before). */}
            <ul
              className={cn(
                "relative flex flex-col",
                compact ? "gap-1" : "gap-4"
              )}
            >
              {(list?.items ?? []).map((item) => (
                <li key={item} className={cn("flex items-start", compact ? "gap-2.5" : "gap-3")}>
                  {/* Compact (the homes): a bare teal check, the paragraph's size, centered on its first line, with no
                      tile behind it, as the text is a small paragraph (design lead, 2026-12-12; on the teal tile before). */}
                  {compact ? (
                    <Check className="mt-[3.5px] size-3.5 shrink-0 text-(--web-success)" aria-hidden />
                  ) : (
                    <span className="web-icon-tile web-tone-teal mt-0.5 grid size-5 shrink-0 place-items-center rounded-full">
                      <Check className="size-3" aria-hidden />
                    </span>
                  )}
                  {/* Compact (the homes): in the tiles' paragraph style, 14px in the muted color, like the text beside it
                      (design lead, 2026-12-12; 16px in the text color before). */}
                  <span className={compact ? type.small : cn(type.body, "text-foreground")}>
                    {item}
                  </span>
                </li>
              ))}
            </ul>
            {list?.visual && !list.visualFirst && <div className="relative">{list.visual}</div>}
            {/* Compact (the homes): the link in the list's own size and line height, 14px, 8px under the last item, as
                if it were one more line (design lead, 2026-12-12; 16px, 16px under it, before). */}
            {list?.link && (
              <ArrowLink
                href={list.link.href}
                className={cn("relative", compact && "-mt-2 text-(length:--qd-font-size-14)")}
              >
                {list.link.label}
              </ArrowLink>
            )}
          </Plate>
          {tiles.map((entry, i) => {
            const tile = typeof entry === "string" ? entry : entry.title
            const visual = typeof entry === "string" ? undefined : entry.visual
            const href = typeof entry === "string" ? undefined : entry.href
            const rich =
              typeof entry === "string"
                ? undefined
                : entry.text || entry.items || entry.link
                  ? entry
                  : undefined
            // Three tiles: the first is wide (the original shape); two: both wide; four: a two-by-two grid, none wide.
            const wide = tiles.length === 2 || (tiles.length === 3 && i === 0)
            if (rich)
              return (
                <Plate
                  key={tile}
                  className={cn(
                    "flex flex-col rounded-xl",
                    compact ? "gap-3 p-5" : "gap-5 p-6",
                    wide && "lg:col-span-2 lg:flex-row lg:items-center"
                  )}
                >
                  {/* Compact: every small tile's visual in the same 128px slot, so the titles line up across a row. */}
                  {visual && !wide && (
                    <div
                      className={cn(
                        "flex items-center",
                        compact ? "h-32 shrink-0" : "min-h-24"
                      )}
                    >
                      {visual}
                    </div>
                  )}
                  <div
                    className={cn(
                      "flex flex-1 flex-col gap-1.5",
                      wide && "lg:w-1/2 lg:shrink-0"
                    )}
                  >
                    <h3 className={heading.card}>
                      {href ? (
                        <a href={href} className="web-link-quiet">
                          {tile}
                        </a>
                      ) : (
                        tile
                      )}
                    </h3>
                    <div className="flex flex-col gap-3">
                      {rich.text && <p className={type.small}>{rich.text}</p>}
                      {rich.items && (
                        <ul
                          className={cn(
                            "grid gap-x-4 gap-y-2",
                            wide && "sm:grid-cols-2"
                          )}
                        >
                          {rich.items.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Check
                                className="mt-0.5 size-3.5 shrink-0 text-(--web-indigo-text)"
                                aria-hidden
                              />
                              <span
                                className={cn(type.small, "text-foreground")}
                              >
                                {item}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {/* Compact (the homes): the link in the paragraph's size and line height, 14px, 8px under it, as its
                        next line (design lead, 2026-12-12; 16px, 18px under it and at the tile's bottom, before). */}
                    {rich.link && (
                      <ArrowLink
                        href={rich.link.href}
                        className={compact ? "mt-0.5 text-(length:--qd-font-size-14)" : "mt-auto pt-3"}
                      >
                        {rich.link.label}
                      </ArrowLink>
                    )}
                  </div>
                  {visual && wide && (
                    <div className="flex min-h-32 flex-1 items-center justify-center">
                      {visual}
                    </div>
                  )}
                </Plate>
              )
            return (
              <Plate
                key={tile}
                className={cn(
                  "flex flex-col gap-4 rounded-xl p-4",
                  i === 0 && tiles.length === 3 && "lg:col-span-2"
                )}
              >
                {visual ? (
                  <div className="flex min-h-44 flex-1 items-center justify-center">
                    {visual}
                  </div>
                ) : (
                  <MediaFrame
                    label="Image"
                    className="aspect-auto min-h-44 flex-1 rounded-lg border-0 bg-transparent"
                  />
                )}
                <p
                  className={cn(
                    type.small,
                    "px-2 pb-1 font-medium text-foreground"
                  )}
                >
                  {href ? (
                    <a href={href} className="web-link-quiet">
                      {tile}
                    </a>
                  ) : (
                    tile
                  )}
                </p>
              </Plate>
            )
          })}
        </div>
      )}
    </Section>
  )
}
