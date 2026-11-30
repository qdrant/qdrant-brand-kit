"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { ScaleContext } from "./scale"

// The Qdrant logo in the products' menus, from brand-assets/logo: the dark-background version on dark and the light
// one on light. Never redraw or recolor it. It always shows, and never under 24px tall on screen (brand-assets/logo):
// `height` is its height at full size, and when a container scales the app down (ScaleContext) it grows inside the
// app by as much, so it keeps 24px on screen.
export function Logo({
  height,
  className,
}: {
  height: number
  className?: string
}) {
  const scale = React.useContext(ScaleContext)
  const h = Math.max(height, 24 / scale)
  return (
    <span
      data-product-logo
      className={cn("inline-flex shrink-0", className)}
      style={{ height: h }}
    >
      <img
        src="/repo/brand-assets/logo/qdrant-logo-dark.svg"
        alt="Qdrant"
        width={135}
        height={36}
        className="h-full w-auto light:hidden"
      />
      <img
        src="/repo/brand-assets/logo/qdrant-logo-light.svg"
        alt="Qdrant"
        width={135}
        height={36}
        className="hidden h-full w-auto light:block"
      />
    </span>
  )
}
