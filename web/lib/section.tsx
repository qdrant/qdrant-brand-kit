import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { CardPatternProvider, PatternLayers } from "../patterns"
import { Junction } from "./node"

// What every website section accepts, so pages and the page builder can set them the same way on any section
// (design lead, 2026-11-21). theme: dark or light, or the page's when left out. surface: the background role,
// default (background/default) or raised (background/raised, a band one step up); web/styles/web.css maps the
// design system's colors to them inside the website.
export type SectionTheme = "dark" | "light"
export type SectionSurface = "default" | "raised"
export type SectionProps = {
  theme?: SectionTheme
  surface?: SectionSurface
  // Background patterns behind the content (web/patterns), drawn in order.
  pattern?: string[]
  // A surface pattern inside every card (Plate) of the section.
  cardPattern?: string
  // Background patterns inside the rails only, the container's column at the section's full height, not the whole
  // width (design lead, 2026-12-10).
  framePattern?: string[]
  id?: string
  className?: string
}

const widths = {
  // The 1200px content container (primitives/spacing, "Web and landing page layout").
  content: "max-w-(--qd-layout-content-width)",
  // 800px, for FAQ, prose and centered statements.
  narrow: "max-w-(--qd-layout-narrow-content)",
  // Edge to edge, for bands and media that bleed.
  full: "max-w-none",
} as const

const spacings = {
  // 80px on phones, 120px from lg.
  default: "py-(--qd-layout-section-padding-min) lg:py-(--qd-layout-section-padding-max)",
  // 80px at every size, the least a section has: CTAs inside a page, logo strips, stats.
  compact: "py-(--qd-layout-section-padding-min)",
  // None, for the site's chrome (the announcement bar, the navbar).
  none: "",
} as const

// A page section: the theme and surface, the vertical padding, the side padding (24px on phones, 48px from md),
// the centered container, and the website's lines (web.css): the rails --web-rail-gap (32px from md; design lead,
// 2026-12-01) outside the container, a seam at the top
// and a node where they meet. `lines={false}` leaves them out; `seam={false}` keeps the rails without the seam.
// `seam="bottom"` puts the nodes on the section's bottom line instead, for a section that draws its own bottom line
// and sits above the next one (the sticky anchor nav), so its nodes are never under its background; the next
// section then draws no seam (web.css).
export function Section({
  theme,
  surface = "default",
  pattern,
  cardPattern,
  framePattern,
  width = "content",
  spacing = "default",
  lines = true,
  seam = true,
  className,
  innerClassName,
  frame,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "id"> &
  SectionProps & {
    width?: keyof typeof widths
    spacing?: keyof typeof spacings
    lines?: boolean
    seam?: boolean | "bottom"
    innerClassName?: string
    // A graphic inside the rails, behind the content and cropped by them, like framePattern (Home A's CTA globe,
    // design lead, 2026-12-10).
    frame?: React.ReactNode
  }) {
  return (
    <section
      data-theme={theme}
      data-surface={surface === "default" ? undefined : surface}
      className={cn(
        "relative overflow-x-clip bg-background px-6 text-foreground md:px-12",
        lines && seam === true && "web-seam",
        lines && seam === "bottom" && "web-seam-bottom",
        spacings[spacing],
        className
      )}
      {...props}
    >
      <PatternLayers ids={pattern} />
      {(framePattern || frame) && (
        <div
          aria-hidden
          className="web-frame-pattern pointer-events-none absolute inset-y-0 inset-x-0 mx-auto max-w-[calc(var(--qd-layout-content-width)+var(--web-rail-gap)*2)] overflow-hidden md:inset-x-4"
        >
          <PatternLayers ids={framePattern} />
          {frame}
        </div>
      )}
      {lines && (
        <div
          aria-hidden
          className="web-rails pointer-events-none absolute inset-y-0 inset-x-0 mx-auto max-w-[calc(var(--qd-layout-content-width)+var(--web-rail-gap)*2)] md:inset-x-4"
        >
          {seam && (
            <>
              <Junction className={cn("web-node -left-1.5", seam === "bottom" && "web-node-bottom")} />
              <Junction className={cn("web-node -right-1.5", seam === "bottom" && "web-node-bottom")} />
            </>
          )}
        </div>
      )}
      <div className={cn("relative mx-auto w-full", widths[width], innerClassName)}>
        <CardPatternProvider value={cardPattern}>{children}</CardPatternProvider>
      </div>
    </section>
  )
}
