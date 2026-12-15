"use client"

import * as React from "react"

// The page's endless CSS animations, paused while they're off screen (2026-12-15: the logo marquees, the hero's beam,
// the compliance tile's pulse and the footer's status pulse ran for the whole visit wherever the page was). Each one is
// marked data-web-offscreen while it's out of view, and web.css pauses it there (and its ::before and ::after).
const ENDLESS = ".web-marquee-track, .web-beam, .web-seal-pulse, .web-status-pulse"

export function PauseOffscreen() {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    const root = ref.current?.closest("[data-web-page]")
    if (!root) return
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-web-offscreen", !e.isIntersecting)
    })
    const watch = (el: Element) => {
      if (el.matches(ENDLESS)) seen.observe(el)
      el.querySelectorAll(ENDLESS).forEach((child) => seen.observe(child))
    }
    watch(root)
    // Sections that mount later (a lazy visual, a tab's panel) are watched as they come in.
    const added = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && watch(n))
    })
    added.observe(root, { childList: true, subtree: true })
    return () => {
      added.disconnect()
      seen.disconnect()
    }
  }, [])
  return <span ref={ref} hidden />
}
