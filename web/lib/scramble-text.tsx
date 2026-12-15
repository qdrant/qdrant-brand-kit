"use client"

import * as React from "react"

import { useReducedMotion } from "./use-reduced-motion"

// A line of code that writes itself in when it changes (design lead, 2026-12-10, Home A: fast and subtle): for 450ms
// its letters and digits show random ones, settling left to right; quotes, brackets and spaces stay put, so the line
// keeps its shape. Not on the first render, and not for reduced motion. Screen readers get the line itself. Shared by
// the hero's code window (visuals/home-relaunch.tsx) and Home B's picked vector (visuals/dust-cursor.tsx).
const SCRAMBLE_MS = 450
const SCRAMBLE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789"
export function ScrambleText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const still = useReducedMotion()
  const [shown, setShown] = React.useState(text)
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current || still) {
      first.current = false
      setShown(text)
      return
    }
    let raf = 0
    let lastFrame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const k = (now - start) / SCRAMBLE_MS
      if (k >= 1) {
        setShown(text)
        return
      }
      // About 30 frames a second is enough for the letters to read as changing.
      if (now - lastFrame > 33) {
        lastFrame = now
        const settled = Math.floor(k * text.length)
        setShown(
          Array.from(text, (ch, i) =>
            i < settled || !/[a-z0-9]/i.test(ch)
              ? ch
              : SCRAMBLE_CHARS[
                  Math.floor(Math.random() * SCRAMBLE_CHARS.length)
                ]!
          ).join("")
        )
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, still])
  return (
    <span className={className}>
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
