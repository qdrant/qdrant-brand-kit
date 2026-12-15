import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { CardPatternProvider, PatternLayers } from "../patterns"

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
  // Background patterns in the frame around the container only (the container and --web-rail-gap on each side), at the
  // section's full height, not the whole width (design lead, 2026-12-10).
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
  // The website's section padding, 64px at the top and the bottom (web.css, [data-web]; 80 to 120px until 2026-12-14).
  default: "py-(--qd-layout-section-padding-min) lg:py-(--qd-layout-section-padding-max)",
  // The minimum at every size (64px, like default since 2026-12-14): CTAs inside a page, logo strips, stats.
  compact: "py-(--qd-layout-section-padding-min)",
  // None, for the site's chrome (the announcement bar, the navbar).
  none: "",
} as const

// A page section: the theme and surface, the vertical padding, the side padding (24px on phones, 48px from md),
// no background of its own unless it sets a theme or a surface, so the page is one canvas and the section floats in
// its space, and the centered container. No lines: space separates sections (design lead, 2026-12-14; rails down the
// page's sides, a seam at each section's top and a node where they met, from 2026-11-21).
export function Section({
  theme,
  surface = "default",
  pattern,
  cardPattern,
  framePattern,
  width = "content",
  spacing = "default",
  className,
  innerClassName,
  frame,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "id"> &
  SectionProps & {
    width?: keyof typeof widths
    spacing?: keyof typeof spacings
    innerClassName?: string
    // A graphic in the frame around the container, behind the content and cropped by it, like framePattern (Home A's
    // CTA globe, design lead, 2026-12-10).
    frame?: React.ReactNode
  }) {
  return (
    <section
      data-theme={theme}
      data-surface={surface === "default" ? undefined : surface}
      className={cn(
        "relative overflow-x-clip px-6 text-foreground md:px-12",
        (theme || surface !== "default") && "bg-background",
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
      <div className={cn("relative mx-auto w-full", widths[width], innerClassName)}>
        <CardPatternProvider value={cardPattern}>{children}</CardPatternProvider>
      </div>
    </section>
  )
}
