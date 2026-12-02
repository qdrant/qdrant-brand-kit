"use client"

import * as React from "react"

// Frames load a few at a time (2026-12-01). The canvas and the docs hold up to a hundred same-origin frames, which
// share one browser process; loaded together, they ask for thousands of files at once and Chrome refuses the excess
// (every request of a frame failing at once, its CSS and scripts too), so sections showed unstyled. Each frame waits
// its turn once it's near the screen, and one that still comes up without the site's styles or scripts loads again.

const AT_ONCE = 4
const RETRIES = 3
// A frame that never finishes loading gives its turn up after this long.
const TURN_MS = 15000

let running = 0
const waiting: (() => void)[] = []

function take(start: () => void) {
  if (running < AT_ONCE) {
    running++
    start()
  } else waiting.push(start)
}

function giveBack() {
  const next = waiting.shift()
  if (next) next()
  else running = Math.max(0, running - 1)
}

function leave(start: () => void) {
  const i = waiting.indexOf(start)
  if (i >= 0) waiting.splice(i, 1)
}

// Loaded well: the design system's tokens are there (its CSS) and React has hydrated the page (its scripts).
function healthy(frame: HTMLIFrameElement) {
  try {
    const doc = frame.contentDocument
    if (!doc || doc.location.href === "about:blank") return true
    const styled = getComputedStyle(doc.documentElement).getPropertyValue("--background").trim() !== ""
    const root = doc.querySelector("[data-web]") ?? doc.body
    const hydrated = Object.keys(root).some((k) => k.startsWith("__react"))
    return styled && hydrated
  } catch {
    return true
  }
}

function withRetry(src: string, n: number) {
  return `${src}${src.includes("?") ? "&" : "?"}retry=${n}`
}

// The iframe's ref and the src it should have right now: none until its turn, then src.
export function useQueuedFrame(src: string) {
  const ref = React.useRef<HTMLIFrameElement>(null)
  const [current, setCurrent] = React.useState<string>()

  React.useEffect(() => {
    const frame = ref.current
    if (!frame) return
    let tries = 0
    let holding = false
    let turn: ReturnType<typeof setTimeout> | undefined
    let check: ReturnType<typeof setTimeout> | undefined

    const release = () => {
      if (!holding) return
      holding = false
      clearTimeout(turn)
      giveBack()
    }
    const start = () => {
      holding = true
      turn = setTimeout(release, TURN_MS)
      setCurrent(tries ? withRetry(src, tries) : src)
    }
    const onLoad = () => {
      if (!holding) return
      release()
      // Hydration finishes a moment after the load event.
      check = setTimeout(() => {
        if (tries < RETRIES && !healthy(frame)) {
          tries++
          take(start)
        }
      }, 1500)
    }

    frame.addEventListener("load", onLoad)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        io.disconnect()
        take(start)
      },
      { rootMargin: "1200px" }
    )
    io.observe(frame)
    return () => {
      io.disconnect()
      frame.removeEventListener("load", onLoad)
      leave(start)
      release()
      clearTimeout(check)
    }
  }, [src])

  return [ref, current] as const
}
