"use client"

import * as React from "react"

// Keeps the selected tab of a row of tabs in view where the row scrolls sideways (on phones, design lead,
// 2026-12-03): when the selection changes (aria-selected, aria-checked or .web-selected), the row scrolls just enough
// to show the whole tab, smoothly unless reduced motion is on. It scrolls the row only, never the page. Pass the ref
// to the row (the element with tabListClass). It also marks the side with more tabs (data-more: start, end or both),
// which web.css fades out.
export function useTabRow<T extends HTMLElement = HTMLDivElement>() {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    const row = ref.current
    if (!row) return
    const show = (smooth: boolean) => {
      if (row.scrollWidth <= row.clientWidth) return
      const tab = row.querySelector<HTMLElement>('[aria-selected="true"], [aria-checked="true"], .web-selected')
      if (!tab) return
      const r = row.getBoundingClientRect()
      const t = tab.getBoundingClientRect()
      const pad = 6
      const dx = t.left < r.left + pad ? t.left - r.left - pad : t.right > r.right - pad ? t.right - r.right + pad : 0
      if (!dx) return
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      row.scrollBy({ left: dx, behavior: smooth && !still ? "smooth" : "auto" })
    }
    const mark = () => {
      const start = row.scrollLeft > 1
      const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
      const more = start && end ? "both" : start ? "start" : end ? "end" : null
      if (more) row.dataset.more = more
      else delete row.dataset.more
    }
    show(false)
    mark()
    const watch = new MutationObserver(() => show(true))
    watch.observe(row, { subtree: true, attributes: true, attributeFilter: ["aria-selected", "aria-checked", "class"] })
    const size = new ResizeObserver(mark)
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
