"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"
import { getSection } from "@qdrant/web/registry"

import { useQueuedFrame } from "./frame-queue"

// The frame's URL for one section variant.
export function frameSrc(
  section: string,
  variant: string,
  theme: "dark" | "light",
  key: string,
  extra: Record<string, string> = {}
) {
  const q = new URLSearchParams({ section, variant, theme, key, ...extra })
  const min = section ? getSection(section)?.variants.find((v) => v.id === variant)?.frameMinHeight : undefined
  if (min) q.set("min", String(min))
  return `/web/frame?${q}`
}

// Listens for a frame's height reports (components/web/frame.tsx).
export function useFrameHeight(key: string, initial = 600) {
  const [height, setHeight] = React.useState(initial)
  React.useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "qd-frame-height" && e.data.key === key) setHeight(Math.max(40, e.data.height))
    }
    window.addEventListener("message", onMessage)
    // A frame that loaded before this listener (the first ones on a page, before it hydrates) reported its height to
    // no one, and reports again only when it changes: read it once here (same origin) (2026-11-30).
    const raf = requestAnimationFrame(() => {
      const frame = document.querySelector<HTMLIFrameElement>(`iframe[src*="key=${key}"]`)
      const root = frame?.contentDocument?.body?.querySelector<HTMLElement>("div[data-web]")
      if (root) setHeight(Math.max(40, root.scrollHeight))
    })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("message", onMessage)
    }
  }, [key])
  return height
}

// A key that matches between the server and the browser, so each frame's height reports reach the right frame.
export function useFrameKey() {
  return `f${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
}

// A section in an iframe at a real viewport width (1440 for desktop, 390 for a phone), scaled down to fit the
// space it's given, and as tall as its content.
export function FrameView({
  section,
  variant,
  theme,
  width = 1440,
  query,
  className,
}: {
  section: string
  variant: string
  theme: "dark" | "light"
  width?: number
  query?: Record<string, string>
  className?: string
}) {
  const key = useFrameKey()
  const height = useFrameHeight(key)
  const box = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(1)
  const [frameRef, frameUrl] = useQueuedFrame(frameSrc(section, variant, theme, key, query))

  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  return (
    <div ref={box} className={cn("w-full min-w-0", className)}>
      <div
        className="overflow-hidden rounded-lg border border-border"
        style={{ height: height * scale, width: width * scale, maxWidth: "100%" }}
      >
        <iframe
          allow="clipboard-write"
          title={`${section} ${variant} ${theme}`}
          ref={frameRef}
          src={frameUrl}
          scrolling="no"
          className="origin-top-left border-0"
          style={{ width, height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  )
}
