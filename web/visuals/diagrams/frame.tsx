import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

// The box a canvas diagram draws in (2026-11-26, the home page): its own width and shape, so the plate
// and tray around it hug it like any visual, narrower on phones. The scene's background is see-through, so the plate's
// material shows behind it, as with the zone globe, over the default style's dot grid.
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
      <DiagramGrid />
      {children}
    </div>
  )
}

// The default style's field (Plated, 2026-12-01): a quiet grid of 1px squares behind the drawing, every 16px (design
// lead, 2026-12-01; round 2px dots until then). In a positioned box; the HTML diagrams use it too (cluster-diagram.tsx).
export function DiagramGrid({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "web-diagram-grid pointer-events-none absolute inset-0 bg-[conic-gradient(at_1px_1px,transparent_75%,var(--web-scene-line)_0)] bg-size-[16px_16px] bg-position-[8px_8px] opacity-60",
        className
      )}
    />
  )
}
