"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"
import { ScaleContext } from "@qdrant/product/lib/scale"
import { PortalHost } from "@qdrant/product/lib/select"

// A product screen shown the way qdrant.tech shows its screenshots (design lead, 2026-11-27): the whole app in a
// browser window, a bezel of the website's plate with the three window dots, the app at its own size inside, scaled
// down to fit the page and fading into it at the bottom. The app is drawn at `width` by `height` CSS px; the window
// scales to its container, up to `maxWidth`. Under `minScale` (a phone) it keeps that scale and crops at the right,
// so the app stays readable instead of shrinking to nothing. Product UI, so it sits in data-context="product" and its
// accent is indigo. The app inside is interactive (design lead, 2026-11-30): one labelled group for assistive tech,
// its menu, tabs and controls usable. `still` makes it one image, inert inside, for a placement that only shows it.

const BEZEL = 12 // the bezel at the app's sides, px at the app's own size
const BAR = 40 // the top bar with the dots

export function BrowserWindow({
  label,
  width,
  height,
  maxWidth = width + BEZEL * 2,
  minScale = 0.5,
  fade = true,
  still = false,
  className,
  children,
}: {
  label: string
  width: number
  height: number
  maxWidth?: number
  minScale?: number
  fade?: boolean
  still?: boolean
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
      role={still ? "img" : "group"}
      aria-label={label}
      // A section may turn pointer events off on a bare visual (the hero); an interactive window takes them back. Clip,
      // not hidden: a focused control can't scroll the frame itself.
      className={cn(
        "relative w-full overflow-clip",
        !still && "pointer-events-auto",
        className
      )}
      style={{ maxWidth, height: frameH * scale }}
    >
      <PortalHost>
        <div
          inert={still}
          data-context="product"
          className="text-foreground"
          // Scaled with a transform; its menus open in PortalHost's unscaled layer, beside their controls.
          style={{
            width: frameW,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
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
            <div className="min-h-0 flex-1 overflow-clip rounded-t-[14px] border border-b-0 bg-background">
              <ScaleContext.Provider value={scale}>
                {children}
              </ScaleContext.Provider>
            </div>
          </div>
        </div>
      </PortalHost>
      {fade && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-background"
        />
      )}
    </div>
  )
}
