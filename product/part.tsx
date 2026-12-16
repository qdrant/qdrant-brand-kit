"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { type ProductRoute, ProductRouter } from "./lib/route"
import { PortalContext } from "./lib/select"

// ProductPart on its own module (2026-12-15), so a page that shows one part of a product (a chart, a card) doesn't
// load the whole Console and Web UI apps that app.tsx holds. app.tsx re-exports it.

// No control in a product is taller than 32px (design lead, 2026-12-03): buttons take the design system's sm sizes,
// and text fields and selects read --qd-ui-input-height, which the design system sets on every [data-context] at the
// control height (36px); the product's root sets it to 32px, inline so it wins on that same element.
export const controls = {
  "--qd-ui-input-height": "calc(var(--spacing) * 8)",
} as React.CSSProperties

// No part of a product scrolls sideways inside itself (design lead, 2026-11-30): a table fits its width, its cells
// wrap instead of pushing it wider, so the design system's table never shows its horizontal scrollbar here.
export const fit =
  "[&_[data-slot=table-container]]:overflow-x-visible [&_[data-slot=table-cell]]:whitespace-normal [&_[data-slot=table-head]]:whitespace-normal"

// One part of a product's UI on its own (a dialog, a card, a chart), for a container that shows a section of the
// app rather than all of it. Interactive like the app, at its own size.
export function ProductPart({
  start = { screen: "clusters" },
  className,
  children,
}: {
  start?: ProductRoute
  className?: string
  children: React.ReactNode
}) {
  const host = React.useContext(PortalContext)
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  return (
    <ProductRouter start={start}>
      <div
        ref={setRoot}
        data-context="product"
        className={cn("@container relative text-foreground", fit, className)}
        style={controls}
      >
        <PortalContext.Provider value={host ?? root}>
          {children}
        </PortalContext.Provider>
      </div>
    </ProductRouter>
  )
}
