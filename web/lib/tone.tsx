import { cn } from "@qdrant/design-system/lib/utils"

import { Icon } from "./icon"

// The color families icons may use (web/styles/web.css, Tones), never amaranth. Indigo is the default; cycle
// through them for a set of features of equal weight, or give each item its own.
export const tones = ["indigo", "teal", "blue", "purple", "cyan", "green", "orange", "pink"] as const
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

// A Lucide icon on a small tile tinted with its color family, the icon in a solid color of the family. "error" is
// the status color, red, only for what's wrong or against (an X), never a family to cycle through (2026-12-02).
export function IconTile({
  name,
  tone = "indigo",
  size = "md",
  className,
}: {
  name?: string
  tone?: Tone | "error"
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span className={cn("web-icon-tile grid shrink-0 place-items-center", `web-tone-${tone}`, sizes[size], className)}>
      <Icon name={name} />
    </span>
  )
}
