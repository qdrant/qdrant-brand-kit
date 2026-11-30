"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

// A product screen shown the way qdrant.tech shows its screenshots (design lead, 2026-11-27): the whole app in a
// browser window, a bezel of the website's plate with the three window dots, the app at its own size inside, scaled
// down to fit the page and fading into it at the bottom. The app is drawn at `width` by `height` CSS px; the window
// scales to its container, up to `maxWidth`. Under `minScale` (a phone) it keeps that scale and crops at the right,
// so the app stays readable instead of shrinking to nothing. One image for assistive tech, inert inside. Product
// UI, so it sits in data-context="product" and its accent is indigo.

const BEZEL = 12 // the bezel at the app's sides, px at the app's own size
const BAR = 40 // the top bar with the dots

export function BrowserWindow({
  label,
  width,
  height,
  maxWidth = width + BEZEL * 2,
  minScale = 0.5,
  fade = true,
  className,
  children,
}: {
  label: string
  width: number
  height: number
  maxWidth?: number
  minScale?: number
  fade?: boolean
  className?: string
  children: React.ReactNode
}) {
  const frameW = width + BEZEL * 2
  const frameH = height + BAR
  const ref = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(Math.min(1, maxWidth / frameW))

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () =>
      setScale(
        Math.max(minScale, Math.min(maxWidth / frameW, el.clientWidth / frameW))
      )
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [frameW, maxWidth, minScale])

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ maxWidth, height: frameH * scale }}
    >
      <div
        inert
        data-context="product"
        className="text-foreground"
        style={{ width: frameW, zoom: scale }}
      >
        <div
          className="web-plate flex flex-col rounded-t-[28px] border-b-0 px-3"
          style={{ height: frameH }}
        >
          <div className="flex h-10 shrink-0 items-center gap-2 px-3">
            <span className="web-window-dot size-3 rounded-full" />
            <span className="web-window-dot size-3 rounded-full" />
            <span className="web-window-dot size-3 rounded-full" />
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-t-[14px] border border-b-0 bg-background">
            {children}
          </div>
        </div>
      </div>
      {fade && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-background"
        />
      )}
    </div>
  )
}
