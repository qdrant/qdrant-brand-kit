"use client"

import * as React from "react"

import { Lock } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"
import { PortalHost } from "@qdrant/product/lib/select"

// A product screen shown the way qdrant.tech shows its screenshots (design lead, 2026-11-27): the whole app in a
// browser window, a bezel of the website's plate with the three window dots, the app at its own size inside, scaled
// down to fit the page and fading into it at the bottom. The app is drawn at `width` by `height` CSS px; the window
// scales to its container, up to `maxWidth`. Under `minScale` (a phone) it keeps that scale and runs off the screen's
// right edge, past the page's margin, like Linear's (design lead, 2026-11-30): a phone sees the desktop app from its
// top-left corner, its side menu and the start of the screen, never the app's own phone layout. Product UI, so it sits in data-context="product" and its
// accent is indigo. The app inside is interactive (design lead, 2026-11-30): one labelled group for assistive tech,
// its menu, tabs and controls usable. `still` makes it one image, inert inside, for a placement that only shows it.

const BEZEL = 12 // the bezel at the app's sides, px at the app's own size
const BAR = 40 // the top bar with the dots

// The window's frame (exploring, design lead, 2026-11-30; the studio's App tab, Windows, compares them with what
// sits around the window in window-looks.tsx). "plate" is the decided one, qdrant.tech's.
// - plate: the website's plate as the bezel, the three dots, the app inset with rounded top corners.
// - glass: a translucent bezel that lets the page's light through, a hairline rim and highlight. Its sides are 6px on the
//   page and its rim 1px at any scale, the website's tray (web-tray: 6px inside a 1px line; design lead, 2026-12-01).
// - titlebar: a desktop window's title bar, the dots and the page's address in a pill, the app edge to edge.
// - mono: the website's hairlines, square corners and a mono caption across the top, like a terminal.
// - bare: no bar, the app alone in a rounded hairline frame.
export type WindowChrome = "plate" | "glass" | "titlebar" | "mono" | "bare"

// Each frame's bezel and bar, px at the app's own size, or `side` in px on the page (glass); and its top corners, for
// the hover glow to follow (app px, plus the side).
const chromes: Record<
  WindowChrome,
  { bezel: number; bar: number; radius: number; side?: number }
> = {
  plate: { bezel: BEZEL, bar: BAR, radius: 28 },
  glass: { bezel: 0, side: 6, bar: BAR, radius: 14 },
  titlebar: { bezel: 0, bar: 44, radius: 12 },
  mono: { bezel: 0, bar: 36, radius: 0 },
  bare: { bezel: 0, bar: 0, radius: 16 },
}

// The hover glow (testing on the pages, design lead, 2026-12-01; after W-03's edge glow and a line along the whole
// frame, the same day): an indigo light that follows the pointer, behind the glass, so the glass softens it, lighting
// only the glass (its bar and sides) near the pointer while it's over the window. No light on the page behind.
// The palette's indigo, aria-hidden.
const GLOW_RADIUS = 220 // px on the page

function Dots() {
  return (
    <>
      <span className="web-window-dot size-3 rounded-full" />
      <span className="web-window-dot size-3 rounded-full" />
      <span className="web-window-dot size-3 rounded-full" />
    </>
  )
}

// The frame around the app, by chrome.
function Frame({
  chrome,
  height,
  side,
  edge,
  address,
  caption,
  children,
}: {
  chrome: WindowChrome
  height: number
  // The glass's sides and rim, px at the app's own size (6px and 1px on the page).
  side: number
  edge: number
  address: string
  caption: string
  children: React.ReactNode
}) {
  const app = (radius: string, extra?: string) => (
    <div
      className={cn(
        "min-h-0 flex-1 overflow-clip bg-background",
        radius,
        extra
      )}
    >
      {children}
    </div>
  )
  switch (chrome) {
    case "glass":
      return (
        <div
          className="flex flex-col border-white/12 bg-white/6 shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] backdrop-blur-xl light:border-black/10 light:bg-white/50 light:shadow-[inset_0_1px_0_rgb(255_255_255/0.9)]"
          style={{
            height,
            paddingInline: side,
            borderStyle: "solid",
            borderWidth: `${edge}px ${edge}px 0`,
            borderRadius: `${14 + side}px ${14 + side}px 0 0`,
          }}
        >
          <div className="flex h-10 shrink-0 items-center gap-2 px-3">
            <Dots />
          </div>
          {app(
            "rounded-t-[14px]",
            "border border-b-0 border-white/10 light:border-black/10"
          )}
        </div>
      )
    case "titlebar":
      return (
        <div
          className="flex flex-col overflow-clip rounded-t-xl border border-b-0 bg-(--qd-color-neutral-900) light:bg-(--qd-color-neutral-100)"
          style={{ height }}
        >
          <div className="relative flex h-11 shrink-0 items-center gap-2 border-b px-4">
            <Dots />
            <span className="absolute left-1/2 flex h-7 w-80 -translate-x-1/2 items-center justify-center gap-1.5 rounded-md bg-background/70 text-xs text-muted-foreground">
              <Lock aria-hidden className="size-3" />
              {address}
            </span>
          </div>
          {app("")}
        </div>
      )
    case "mono":
      return (
        <div
          className="flex flex-col border border-b-0 border-(--web-line-strong) bg-background"
          style={{ height }}
        >
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-(--web-line-strong) px-3 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 bg-(--web-indigo)" />
              <span className="size-1.5 bg-(--web-line-strong)" />
              <span className="size-1.5 bg-(--web-line-strong)" />
            </span>
            <span>{caption}</span>
            <span>{address}</span>
          </div>
          {app("")}
        </div>
      )
    case "bare":
      return (
        <div
          className="flex flex-col overflow-clip rounded-t-2xl border border-b-0"
          style={{ height }}
        >
          {app("")}
        </div>
      )
    default:
      return (
        <div
          className="web-plate flex flex-col rounded-t-[28px] border-b-0 px-3"
          style={{ height }}
        >
          <div className="flex h-10 shrink-0 items-center gap-2 px-3">
            <Dots />
          </div>
          {app("rounded-t-[14px]", "border border-b-0")}
        </div>
      )
  }
}

export function BrowserWindow({
  label,
  width,
  height,
  maxWidth = width + BEZEL * 2,
  minScale = 0.5,
  fade = true,
  still = false,
  chrome = "plate",
  address = "cloud.qdrant.io",
  caption = "Qdrant Cloud",
  glow = false,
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
  // The frame (exploring): "plate", the website's, unless a look being compared asks for another.
  chrome?: WindowChrome
  // The address in the title bar, and the caption across a mono bar.
  address?: string
  caption?: string
  // The hover glow (testing): an indigo light in the glass that follows the pointer while it's over the window.
  glow?: boolean
  className?: string
  children: React.ReactNode
}) {
  const { bezel, bar, radius, side: sidePx = 0 } = chromes[chrome]
  const frameW = width + bezel * 2
  const frameH = height + bar
  const ref = React.useRef<HTMLDivElement>(null)
  const light = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(Math.min(1, maxWidth / frameW))
  // How far past its container the window runs on a phone: to the screen's right edge.
  const [bleed, setBleed] = React.useState(0)

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      // The glass's sides are px on the page, so they come off the width before the app is fitted.
      const fits = (Math.min(maxWidth, el.clientWidth) - sidePx * 2) / frameW
      setScale(Math.max(minScale, fits))
      setBleed(
        fits < minScale
          ? Math.max(
              0,
              document.documentElement.clientWidth -
                el.getBoundingClientRect().right
            )
          : 0
      )
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    window.addEventListener("resize", fit)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", fit)
    }
  }, [frameW, maxWidth, minScale, sidePx])

  // The glass's sides and rim at the app's own size, so they're 6px and 1px on the page.
  const side = sidePx / scale
  const edge = sidePx ? 1 / scale : 0
  const outer = (radius + side) * scale

  return (
    // The outer box measures the page's column; the window inside runs past it to the screen's edge on a phone.
    <div ref={ref} className={cn("w-full", className)} style={{ maxWidth }}>
      <div
        role={still ? "img" : "group"}
        aria-label={label}
        // A section may turn pointer events off on a bare visual (the hero); an interactive window takes them back. Clip,
        // not hidden: a focused control can't scroll the frame itself.
        className={cn(
          "group/window relative overflow-clip",
          !still && "pointer-events-auto"
        )}
        style={{ height: frameH * scale, marginRight: -bleed }}
        // The glow follows the pointer: its place goes straight into the light's style, with no render.
        onPointerMove={
          glow
            ? (e) => {
                const el = light.current
                if (!el) return
                const box = e.currentTarget.getBoundingClientRect()
                el.style.setProperty("--glow-x", `${e.clientX - box.left}px`)
                el.style.setProperty("--glow-y", `${e.clientY - box.top}px`)
              }
            : undefined
        }
      >
        {glow && (
          // The light: an indigo glow at the pointer, shown only in the glass (the bar and the sides; the app's area
          // masked out), drawn first so the glass sits over it and softens it. Hidden until the pointer is over the
          // window.
          <div
            ref={light}
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/window:opacity-100"
            style={{
              borderStyle: "solid",
              borderColor: "transparent",
              borderWidth: `${bar * scale + edge * scale}px ${sidePx ? sidePx + 1 : 2}px 0`,
              borderRadius: `${outer}px ${outer}px 0 0`,
              background: `radial-gradient(${GLOW_RADIUS}px circle at var(--glow-x, -999px) var(--glow-y, -999px), color-mix(in oklab, var(--qd-color-indigo-400) 70%, transparent), transparent 70%) border-box`,
              mask: "linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)",
              maskComposite: "exclude",
            }}
          />
        )}
        <PortalHost>
          <div
            inert={still}
            data-context="product"
            className="text-foreground"
            // Scaled with a transform; its menus open in PortalHost's unscaled layer, beside their controls.
            style={{
              width: frameW + side * 2,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            <Frame
              chrome={chrome}
              height={frameH}
              side={side}
              edge={edge}
              address={address}
              caption={caption}
            >
              {children}
            </Frame>
          </div>
        </PortalHost>
        {fade && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-background"
          />
        )}
      </div>
    </div>
  )
}
