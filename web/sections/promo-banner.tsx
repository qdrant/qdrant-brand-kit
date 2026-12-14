import { cn } from "@qdrant/design-system/lib/utils"

import type { Promo } from "../content/platform"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { IconTile, type Tone } from "../lib/tone"
import { heading, type } from "../lib/type"

export type PromoBannerProps = SectionProps & {
  promo: Promo
  // split: a plate with the text on one side and a media slot on the other. slim: one line inside a plate.
  layout?: "split" | "slim"
  // For split: which side the media is on.
  media?: "right" | "left"
  mediaLabel?: string
  tone?: Tone
}

// A promo for a webinar, a guide or a report (2026-11-21): a kicker naming what it is, its title, a line and one
// action, on a plate. Split gives it a media slot for the cover; slim fits it on one line between sections, with
// only the kicker's icon, its tile 40px to balance the title and the line under it, and a button (design lead,
// 2026-12-04; a 32px tile with the kicker's label, the title and line run together and a text link until then).
// Split's media column is narrower than its text, 7 to 4, so the cover is about as tall as the text beside it
// (design lead, 2026-12-04; half and half until then).
export function PromoBanner({
  promo,
  layout = "split",
  media = "right",
  mediaLabel,
  tone = "purple",
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: PromoBannerProps) {
  const kicker = (
    <p className={cn(type.kicker, "flex items-center gap-3")}>
      {promo.icon && <IconTile name={promo.icon} tone={tone} size="sm" />}
      {promo.kicker}
    </p>
  )

  if (layout === "slim") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className}>
        <Plate className="flex flex-col items-start gap-4 rounded-xl p-5 md:flex-row md:items-center md:gap-6 md:px-6">
          {promo.icon && <IconTile name={promo.icon} tone={tone} size="md" />}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-display text-base text-foreground">{promo.title}</p>
            {promo.text && <p className={cn(type.small, "max-w-none")}>{promo.text}</p>}
          </div>
          {/* Aligned to the bottom of the text beside it (design lead, 2026-12-10). */}
          <LinkButton href={promo.action.href} className="shrink-0 md:self-end">
            {promo.action.label}
          </LinkButton>
        </Plate>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className}>
      <Plate className="grid items-center gap-8 rounded-2xl p-6 md:p-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-x-(--web-split-gap)">
        <div className={cn("flex flex-col items-start gap-5", media === "left" && "lg:order-2")}>
          {kicker}
          <h2 className={cn(heading.card, "text-balance md:text-(length:--qd-type-h6-size) md:leading-(--qd-type-h6-line-height)")}>
            {promo.title}
          </h2>
          {promo.text && <p className={cn(type.body, "text-pretty")}>{promo.text}</p>}
          <LinkButton href={promo.action.href} className="mt-2">
            {promo.action.label}
          </LinkButton>
        </div>
        <div className={cn("web-tray rounded-[calc(var(--radius-xl)+4px)]", media === "left" && "lg:order-1")}>
          <MediaFrame label={mediaLabel ?? promo.kicker} className="web-plate" />
        </div>
      </Plate>
    </Section>
  )
}
