import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { brandLogos } from "../content/brand-logos"
import { ASSETS } from "./assets"

const byId = new Map(brandLogos.map((logo) => [logo.id, logo]))

export const hasBrandLogo = (id?: string) => Boolean(id && byId.has(id))

// A logo's data, like whether it spells its name (`wordmark`).
export const brandLogo = (id: string) => byId.get(id)

// A partner's or an integration's logo (content/brand-logos.ts, design lead, 2026-12-02), by its id
// ("partners/aman", "integrations/n8n"), in one color: the current text color, so it follows the theme (set another
// with a text-* class). CSS paints the file's shapes through a mask, the way CustomerLogo paints a customer's, so the
// file stays as its company published it. Size it with a height; the width follows the logo. Logos share an optical
// size, not a height (`optical`): each gets about the same area, so a wide wordmark is shorter than a square mark.
// `decorative` when the company's name is set right beside it, so a screen reader doesn't read the name twice.
export function BrandLogo({
  id,
  optical,
  decorative,
  className,
  style,
}: {
  id: string
  // The area in px² every logo gets, between 16 (the logo rule's floor, 2026-12-05) and `max` px tall.
  optical?: { area: number; max: number }
  decorative?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  const logo = byId.get(id)
  if (!logo) return null
  const ratio = logo.width / logo.height
  const height = optical ? Math.round(Math.min(optical.max, Math.max(16, Math.sqrt(optical.area / ratio)))) : undefined
  const mask = `url(${ASSETS}/logos/${logo.id}.svg)`
  return (
    <span
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": logo.name })}
      className={cn("inline-block h-7 shrink-0 bg-current", className)}
      style={{
        aspectRatio: `${logo.width} / ${logo.height}`,
        ...(height ? { height } : {}),
        maskImage: mask,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        ...style,
      }}
    />
  )
}
