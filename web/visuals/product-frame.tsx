"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"
import { HugContext } from "@qdrant/product/lib/hug"
import { PortalHost } from "@qdrant/product/lib/select"

import { BrowserWindow } from "./browser-window"

// The containers a product screen sits in on a page (design lead, 2026-11-30, exploring), beside the browser window
// (browser-window.tsx, the whole app). Each is product UI in data-context="product", interactive unless `still`,
// with one accessible name. The studio's App tab, Containers, shows them side by side.
// - Window: the whole app in a browser window (BrowserWindow). For a screen.
// - Inset: the app set in from the frame's top-left corner and cut by its right and bottom edges, so the frame's
//   surface shows around it (the Resilience page's Figma). For a corner of a screen. The frame ends under the
//   screen's last part when the screen is shorter than it.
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

// The app drawn at `width` by `height` CSS px and scaled by `zoom` (a transform, so its menus line up), set into a frame `frameWidth` by `frameHeight`
// (narrower on a phone).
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
  // The app hugs its screen (design lead, 2026-11-30): the frame ends just under the screen's last part, up to
  // `frameHeight`, so the side menu shortens with it and no empty space sits under the content.
  const box = React.useRef<HTMLDivElement>(null)
  const [screen, setScreen] = React.useState<number>()
  const hug = React.useMemo(() => ({ report: setScreen, clip: box }), [])
  const [top, setTop] = React.useState(0)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setTop(el.offsetTop)
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [])
  const appHeight = screen === undefined ? height : Math.min(height, screen)
  return (
    <div
      className={cn(
        "relative isolate max-w-full overflow-clip",
        !still && "pointer-events-auto",
        className
      )}
      style={{
        width: frameWidth,
        height: Math.min(frameHeight, Math.ceil(top + appHeight * zoom)),
      }}
    >
      <div
        ref={box}
        role={still ? "img" : "group"}
        aria-label={label}
        data-context="product"
        className="absolute top-8 right-0 bottom-0 left-6 overflow-clip rounded-tl-xl border-t border-l bg-background text-foreground sm:top-12 sm:left-14"
      >
        <div
          inert={still}
          style={{
            width,
            height: appHeight,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          <HugContext.Provider value={hug}>{children}</HugContext.Provider>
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
