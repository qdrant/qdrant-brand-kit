import { cn } from "@qdrant/design-system/lib/utils"

import { Icon } from "./icon"

// The color families (web/styles/web.css, Tones), never amaranth. Icons don't use them: every icon is indigo (design
// lead, 2026-12-15, IconTile). They stay for what a color identifies: a
// product's tag (the changelog and roadmap) and the architecture diagram's numbered notes, in this order by number.
export const tones = ["indigo", "teal", "blue", "purple", "green", "orange", "pink"] as const
export type Tone = (typeof tones)[number]

export const toneAt = (i: number): Tone => tones[i % tones.length] ?? "indigo"

const sizes = {
  // xs: a 24px tile, a little taller than a list item's 16px title line (20.8px at its 130% line height), for a
  // mark beside each item (2026-12-02).
  xs: "size-6 rounded-md [&_svg]:size-3.5",
  sm: "size-8 rounded-md [&_svg]:size-4",
  md: "size-10 rounded-lg [&_svg]:size-5",
  lg: "size-12 rounded-xl [&_svg]:size-6",
}

// A number in place of the icon (design lead, 2026-12-03: the pipeline's steps), in mono at about the icon's size, in
// the family's text step so it keeps AA (--tone-text, 5.3:1 or more, like the number tags).
const numberSizes = {
  xs: "text-[11px]",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
}

// A Lucide icon on a small indigo tile: every icon on the website is indigo (design lead, 2026-12-15; until then a set
// of equal features cycled through the color families). "error" is the status color, red, only for what's wrong or
// against (an X) (2026-12-02). With `number`, the tile holds that number instead of an icon (01, 02…), the same tile
// at the same size, indigo too.
export function IconTile({
  name,
  number,
  tone = "indigo",
  size = "md",
  className,
}: {
  name?: string
  number?: string
  tone?: "indigo" | "error"
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span className={cn("web-icon-tile grid shrink-0 place-items-center", `web-tone-${tone}`, sizes[size], className)}>
      {number ? (
        <span className={cn("font-mono leading-none text-(--tone-text) tabular-nums", numberSizes[size])}>{number}</span>
      ) : (
        <Icon name={name} />
      )}
    </span>
  )
}
