"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { PatternLayers, useCardPattern } from "../patterns"

type PlateProps = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "li" | "article" | "figure" | "a" | "form" | "section" | "nav" | "button"
  // Link and form attributes, for a card that's a link or a form.
  href?: string
  target?: string
  rel?: string
  action?: string
  method?: string
  noValidate?: boolean
  // A card that opens something on the page (proposal, PMM 2026-12-08: a benchmark's summary).
  type?: "button"
  // A surface pattern for this card only; otherwise the section's cardPattern.
  pattern?: string
  // A card that opens something as a whole without being a link itself (a link stretched over it, or one filling it):
  // it gets a clickable card's hover. A card that is a link (as="a") always does.
  interactive?: boolean
}

// A card on the website's material (web.css, web-plate), with the section's surface pattern under its content.
// Use it for every card, panel and tile, so a pattern set on a section reaches all its cards.
export function Plate({ as = "div", pattern, interactive, className, children, ...props }: PlateProps) {
  const sectionPattern = useCardPattern()
  const id = pattern ?? sectionPattern
  const Tag = as as React.ElementType
  return (
    <Tag className={cn("web-plate relative isolate overflow-hidden", (as === "a" || interactive) && "web-plate-link", className)} {...props}>
      {id && (
        <span aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <PatternLayers ids={id} />
        </span>
      )}
      {children}
    </Tag>
  )
}
