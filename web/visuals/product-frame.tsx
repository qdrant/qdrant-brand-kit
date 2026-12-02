"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"
import { PortalHost } from "@qdrant/product/lib/select"

import { BrowserWindow } from "./browser-window"
import { useCleanCut } from "./clean-cut"

// The containers a product screen sits in on a page (design lead, 2026-11-30, exploring), beside the browser window
// (browser-window.tsx, the whole app). Each is product UI in data-context="product", interactive unless `still`,
// with one accessible name. The studio's App tab, Containers, shows them side by side.
// - Window: the whole app in a browser window (BrowserWindow). For a screen.
// - Inset: the app set in from the frame's top-left corner and cut by its right and bottom edges, so the frame's
//   surface shows around it (the Resilience page's Figma). For a corner of a screen.
// - Card: one part of the UI on its own, floating on the frame's surface at its own size (the Hybrid Cloud page's
//   cluster list). For a section of a screen: a dialog, a chart, a list.
// - Callout: the app in a browser window, still, with one part lifted out of it over its lower right. For a screen
//   and the part a section talks about.

// Scales a box drawn at `width` CSS px to its container, never over 1 and never under `min`.
function useFit(width: number, min: number) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(1)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () =>
      setScale(Math.max(min, Math.min(1, el.clientWidth / width)))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width, min])
  return [ref, scale] as const
}

// The app drawn at `width` by `height` CSS px and scaled by `zoom` (a transform, so its menus line up), set into a
// frame `frameWidth` wide (narrower on a phone) that ends at the app's bottom, `frameHeight` at most. Its size never
// changes when the app inside moves to another screen or tab (design lead, 2026-12-01), so `height` is chosen to fit
// the screen it opens on. Its cut edges never slice a control and fade into the frame (clean-cut.ts; design lead,
// 2026-12-01).
export function ProductInset({
  label,
  width,
  height,
  zoom,
  frameWidth = 516,
  frameHeight = 460,
  still = false,
  className,
  children,
}: {
  label: string
  width: number
  height: number
  zoom: number
  frameWidth?: number
  frameHeight?: number
  still?: boolean
  className?: string
  children: React.ReactNode
}) {
  const frame = React.useRef<HTMLDivElement>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const cut = useCleanCut(box, frame)
  return (
    <div
      ref={frame}
      className={cn(
        "relative isolate max-w-full overflow-clip",
        !still && "pointer-events-auto",
        className
      )}
      style={{ width: frameWidth, maxHeight: frameHeight }}
    >
      <div
        ref={box}
        role={still ? "img" : "group"}
        aria-label={label}
        data-context="product"
        className="mt-8 ml-6 overflow-clip rounded-tl-xl border-t border-l bg-background text-foreground sm:mt-12 sm:ml-14"
        style={{ height: height * zoom, ...cut }}
      >
        <div
          inert={still}
          style={{
            width,
            height,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

// One part on its own, hugging it, scaled to fit a narrow column (down to `minScale`). Scaled with a transform, so
// menus that open inside it line up with their controls; the box takes the scaled part's height.
export function ProductCard({
  label,
  width,
  minScale = 0.55,
  still = false,
  className,
  children,
}: {
  label: string
  width: number
  minScale?: number
  still?: boolean
  className?: string
  children: React.ReactNode
}) {
  const [ref, scale] = useFit(width, minScale)
  const inner = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number>()
  React.useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const measure = () => setHeight(el.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={cn(
        "w-full px-6 py-10 max-sm:px-3",
        !still && "pointer-events-auto",
        className
      )}
      style={{ maxWidth: width + 48 }}
    >
      <div
        className="relative"
        style={{ height: height === undefined ? undefined : height * scale }}
      >
        <PortalHost>
          <div
            ref={inner}
            role={still ? "img" : "group"}
            aria-label={label}
            data-context="product"
            inert={still}
            className="text-foreground"
            style={{
              width,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            <div className="rounded-xl shadow-lg">{children}</div>
          </div>
        </PortalHost>
      </div>
    </div>
  )
}

// The whole app in a still browser window, one part lifted out of it over its lower right, interactive.
export function ProductCallout({
  label,
  width,
  height,
  maxWidth,
  part,
  partLabel,
  partWidth,
  className,
  children,
}: {
  label: string
  width: number
  height: number
  maxWidth?: number
  part: React.ReactNode
  partLabel: string
  partWidth: number
  className?: string
  children: React.ReactNode
}) {
  const [ref, scale] = useFit(maxWidth ?? width, 0.5)
  return (
    <div
      ref={ref}
      className={cn("pointer-events-auto relative w-full pb-16", className)}
      style={{ maxWidth }}
    >
      <BrowserWindow
        label={label}
        width={width}
        height={height}
        maxWidth={maxWidth}
        still
        className="opacity-80"
      >
        {children}
      </BrowserWindow>
      <div
        role="group"
        aria-label={partLabel}
        data-context="product"
        className="absolute right-0 bottom-0 text-foreground max-sm:right-3"
        style={{
          width: partWidth,
          transform: `scale(${Math.max(0.6, scale)})`,
          transformOrigin: "bottom right",
        }}
      >
        <div className="rounded-xl shadow-2xl">{part}</div>
      </div>
    </div>
  )
}
