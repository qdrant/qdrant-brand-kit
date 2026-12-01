"use client"

import * as React from "react"

// A product screen hugs its content (design lead, 2026-11-30): a container that shows the app (a browser window, an
// inset) never leaves empty space under the last part it shows, so the side menu shortens with it and its footer
// sits just under the content. The container provides HugContext with the box that cuts the app (its right edge
// decides what's shown); the app reports the height it needs to show the screen's lowest visible part, and the
// container shows the smaller of that and its own height (a longer screen is cut there).

export type Hug = {
  report: (height: number) => void
  clip: React.RefObject<HTMLElement | null>
}

export const HugContext = React.createContext<Hug | null>(null)

// The app's height, in its own px, down to the bottom of the screen's lowest part that starts left of the clip's
// right edge, plus the screen's bottom padding. A part further right (a column the frame cuts off) doesn't count,
// nor does a box holding one. A screen that fills its box (the Web UI's graph) reports the box's height.
function measure(root: HTMLElement, screen: HTMLElement, right: number) {
  const rootRect = root.getBoundingClientRect()
  const scale = rootRect.height / root.offsetHeight || 1
  const all = Array.from(screen.querySelectorAll<HTMLElement>("*"))
  const hidden = new Set<Element>()
  for (const el of all) {
    if (el.getBoundingClientRect().left < right - 1) continue
    for (let p: Element | null = el; p && !hidden.has(p); p = p.parentElement) {
      hidden.add(p)
      if (p === screen) break
    }
  }
  if (!hidden.has(screen))
    return (screen.getBoundingClientRect().bottom - rootRect.top) / scale
  let bottom = screen.getBoundingClientRect().top
  for (const el of all) {
    if (hidden.has(el)) continue
    const rect = el.getBoundingClientRect()
    if (rect.width && rect.height) bottom = Math.max(bottom, rect.bottom)
  }
  const padding = parseFloat(getComputedStyle(screen).paddingBottom) || 0
  return (bottom - rootRect.top) / scale + padding
}

// Called by the app with its screen box (the one that scrolls in the studio): reports the height whenever the screen,
// the box or the clip changes size.
export function useHug(
  box: React.RefObject<HTMLElement | null>,
  active: boolean,
  key: unknown
) {
  const hug = React.useContext(HugContext)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!hug || !active || !el) return
    const root = el.closest<HTMLElement>("[data-context=product]") ?? el
    const update = () => {
      const screen = el.firstElementChild as HTMLElement | null
      if (!screen) return
      const right = hug.clip.current?.getBoundingClientRect().right ?? Infinity
      hug.report(Math.ceil(measure(root, screen, right)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    if (hug.clip.current) observer.observe(hug.clip.current)
    return () => observer.disconnect()
  }, [box, hug, active, key])
}
