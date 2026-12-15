import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

// The box a canvas diagram draws in (2026-11-26, the home page): its own width and shape, so the plate
// and tray around it hug it like any visual, narrower on phones. The scene's background is see-through, so the plate's
// plain fill shows behind it, as with the zone globe, with no grid of dots (design lead, 2026-12-14, from Home E,
// 2026-12-12; a grid of 1px squares every 16px from 2026-12-01).
export function DiagramFrame({
  width = 552,
  aspect = "4 / 3",
  className,
  children,
}: {
  width?: number
  aspect?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      data-diagram
      className={cn(
        "relative max-w-full [--web-scene-bg:transparent]",
        className
      )}
      style={{ width, aspectRatio: aspect }}
    >
      {children}
    </div>
  )
}
