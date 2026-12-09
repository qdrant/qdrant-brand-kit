"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { ConsoleApp } from "./console/app"
import {
  isWebUi,
  type ProductRoute,
  ProductRouter,
  useProduct,
} from "./lib/route"
import { PortalContext } from "./lib/select"
import { WebUiApp } from "./web-ui/app"

export type { ProductRoute } from "./lib/route"

// No control in a product is taller than 32px (design lead, 2026-12-03): buttons take the design system's sm sizes,
// and text fields and selects read --qd-ui-input-height, which the design system sets on every [data-context] at the
// control height (36px); the product's root sets it to 32px, inline so it wins on that same element.
const controls = {
  "--qd-ui-input-height": "calc(var(--spacing) * 8)",
} as React.CSSProperties

// No part of a product scrolls sideways inside itself (design lead, 2026-11-30): a table fits its width, its cells
// wrap instead of pushing it wider, so the design system's table never shows its horizontal scrollbar here.
const fit =
  "[&_[data-slot=table-container]]:overflow-x-visible [&_[data-slot=table-cell]]:whitespace-normal [&_[data-slot=table-head]]:whitespace-normal"

// A Qdrant product as one interactive app: the Cloud Console or the Web UI, starting on `start` and moving between
// its screens with local state and example data. It fills its parent, in data-context="product" (indigo) and as a
// container, so a screen reflows by the app's own width, not the page's. Its container (a browser window or a card
// on a web page, the studio's App tab) sets its size; `scroll` lets the screen scroll inside it (the studio), and a
// page leaves it off so the page's own scroll is never caught.

function Product({ scroll }: { scroll?: boolean }) {
  const { route } = useProduct()
  return isWebUi(route) ? (
    <WebUiApp scroll={scroll} />
  ) : (
    <ConsoleApp scroll={scroll} />
  )
}

export function ProductApp({
  start,
  scroll,
  className,
}: {
  start: ProductRoute
  scroll?: boolean
  className?: string
}) {
  const host = React.useContext(PortalContext)
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  return (
    <ProductRouter start={start}>
      <div
        ref={setRoot}
        data-context="product"
        className={cn(
          "@container relative h-full bg-background text-foreground",
          fit,
          className
        )}
        style={controls}
      >
        <PortalContext.Provider value={host ?? root}>
          <Product scroll={scroll} />
        </PortalContext.Provider>
      </div>
    </ProductRouter>
  )
}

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
