"use client"

import * as React from "react"

// How far a tab stays from the row's edge when the row scrolls to it: the fade's 32px (web.css) and 4px more, so a
// selected tab is never under the fade. tabListClass's scroll padding (scroll-px-9) is the same 36px, so a swipe that
// snaps to a tab leaves it clear of the fade too.
const CLEAR = 36

// Keeps the selected tab of a row of tabs in view where the row scrolls sideways (on phones, design lead,
// 2026-12-03): when the selection changes (aria-selected, aria-checked or .web-selected), when the row resizes and
// when its tabs change (a filter's counts, say), the row scrolls just enough to show the whole tab clear of the fade,
// smoothly on a selection unless reduced motion is on. It scrolls only to a tab's snap point or the row's ends, so
// the row's mandatory snapping never pulls it back, and it scrolls the row only, never the page. It also marks the
// side with more tabs (data-more: start, end or both), which web.css fades out. Pass the ref to the row (the element
// with tabListClass).
export function useTabRow<T extends HTMLElement = HTMLDivElement>() {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    const row = ref.current
    if (!row) return
    const mark = () => {
      const start = row.scrollLeft > 1
      const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
      const more = start && end ? "both" : start ? "start" : end ? "end" : null
      if (more) row.dataset.more = more
      else delete row.dataset.more
    }
    const show = (smooth: boolean) => {
      const max = row.scrollWidth - row.clientWidth
      const tab = row.querySelector<HTMLElement>('[aria-selected="true"], [aria-checked="true"], .web-selected')
      if (max <= 0 || !tab) return mark()
      const box = row.getBoundingClientRect()
      const at = (el: Element) => el.getBoundingClientRect().left - box.left + row.scrollLeft
      const clamp = (x: number) => Math.min(max, Math.max(0, x))
      const start = at(tab)
      const end = start + tab.getBoundingClientRect().width
      const now = row.scrollLeft
      let to = now
      if (start - now < CLEAR) to = clamp(start - CLEAR)
      else if (end - now > row.clientWidth - CLEAR) {
        // The first snap point (a tab's start less the clear space, or the row's end) that shows the tab's end.
        const need = Math.min(max, end + CLEAR - row.clientWidth)
        const points = [...row.children].map((el) => clamp(at(el) - CLEAR)).concat(max)
        to = Math.min(...points.filter((p) => p >= need - 0.5))
      }
      if (Math.abs(to - now) >= 1) {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        row.scrollTo({ left: to, behavior: smooth && !still ? "smooth" : "auto" })
      }
      mark()
    }
    show(false)
    // A new selection scrolls smoothly; a change to the tabs themselves (added, removed, relabeled) places it at once.
    const watch = new MutationObserver((changes) => show(changes.every((c) => c.type === "attributes")))
    watch.observe(row, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-checked", "class"],
    })
    const size = new ResizeObserver(() => show(false))
    size.observe(row)
    row.addEventListener("scroll", mark, { passive: true })
    return () => {
      watch.disconnect()
      size.disconnect()
      row.removeEventListener("scroll", mark)
    }
  }, [])
  return ref
}
