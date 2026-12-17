import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { customerLogoInk } from "../content/customer-logo-ink"
import { customerLogos, type CustomerLogoData } from "../content/customer-logos"
import { ASSETS } from "./assets"

// A customer's logo from web/assets/logos/customers (design lead, 2026-11-23), in one of four versions:
// - "color": the brand's colors, for light backgrounds (only for logos with a color file; the others fall back to
//   "dark").
// - "light": one color, white, for dark backgrounds.
// - "dark": one color, near-black (neutral-900), for light backgrounds.
// - "mono": one color in the current text color, so it follows the theme; set any color with a text-* class
//   (a neutral, to blend in).
// Each logo has two files: `<id>.svg` (color) and `<id>-mono.svg`, a mask (the logo white, the parts cut out of it
// black) that CSS paints in any color. Size it with a height (`h-8`): the width follows the logo's proportions. Give
// it a width too and it fits inside that box, centered.
//
// Or size it optically (`optical`, design lead, 2026-12-15): every logo gets about the same area, and a logo with more
// ink than most (a solid wordmark like Dust's) a little less, so none looks louder at the same height. The height is
// sqrt(area / (ratio x sqrt(ink / 0.35))): ink is how much of the logo's box is filled (customer-logo-ink.ts, measured
// by web/scripts/logo-ink.mjs), 0.35 a typical wordmark's, and its square root counts half its weight, as a full
// correction shrinks a solid logo too far. Between 16px (the logo rule's floor) and `max`.
// A customer's logo on a card (the results and the customer stories): about 2,600 px² with its ink at half weight, so
// the typical wordmark is about 28px tall, in a 32px slot (design lead, 2026-12-15; the stories' cards from 2026-12-16).
export const CARD_LOGO = { area: 2600, max: 32 }

export function opticalHeight(id: string, { area, max }: { area: number; max: number }) {
  const logo = byId.get(id)
  if (!logo) return max
  const density = Math.sqrt((customerLogoInk[id] ?? 0.35) / 0.35)
  // A logo's hand trim (`scale`) applies before the limits, so a logo past the slot still comes down.
  return Math.round(Math.min(max, Math.max(16, Math.sqrt(area / ((logo.width / logo.height) * density)) * (logo.scale ?? 1))))
}

export type CustomerLogoVersion = "color" | "light" | "dark" | "mono"

const byId = new Map(customerLogos.map((logo) => [logo.id, logo]))

export const customerLogoSrc = (logo: CustomerLogoData, file: "color" | "mono") =>
  `${ASSETS}/logos/customers/${logo.id}${file === "mono" ? "-mono" : ""}.svg`

export function CustomerLogo({
  id,
  version = "mono",
  optical,
  className,
  style,
}: {
  id: string
  version?: CustomerLogoVersion
  optical?: { area: number; max: number }
  className?: string
  style?: React.CSSProperties
}) {
  const logo = byId.get(id)
  if (!logo) return null
  if (optical) style = { height: opticalHeight(id, optical), ...style }

  if (version === "color" && logo.color) {
    return (
      <img
        src={customerLogoSrc(logo, "color")}
        alt={logo.name}
        width={logo.color.width}
        height={logo.color.height}
        className={cn("h-8 w-auto shrink-0 object-contain", className)}
        style={{ aspectRatio: `${logo.color.width} / ${logo.color.height}`, ...style }}
      />
    )
  }

  const mask = `url(${customerLogoSrc(logo, "mono")})`
  return (
    <span
      role="img"
      aria-label={logo.name}
      className={cn(
        "inline-block h-8 shrink-0 bg-current",
        version === "light" && "text-neutral-0",
        (version === "dark" || version === "color") && "text-neutral-900",
        className
      )}
      style={{
        aspectRatio: `${logo.width} / ${logo.height}`,
        maskImage: mask,
        maskMode: "luminance",
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        ...style,
      }}
    />
  )
}
