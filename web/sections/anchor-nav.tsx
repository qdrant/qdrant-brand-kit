"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { Section, type SectionProps } from "../lib/section"
import { smoothScrollTo } from "../lib/smooth-scroll"

export type AnchorNavProps = SectionProps & {
  // The page's parts, each an in-page link (#id).
  items: Link[]
  // A quiet label before the tabs, from md.
  label?: string
  // Stick to the top of the page while it scrolls.
  sticky?: boolean
  // tabs: anchor tabs on one line, scrolling sideways on phones.
  layout?: "tabs"
}

// A sticky in-page nav for long pages (2026-11-21): anchor tabs on one line, the active one marked in indigo. It
// follows the reader: the part nearest the top of the screen is the active tab (scroll-spy), and a click marks the
// tab right away. Parts it can't find on the page leave the active tab to clicks. A click scrolls to its part with an
// ease (lib/smooth-scroll.ts), stopping just under the nav, and the tabs don't follow the scroll on the way there.
// Sticky, its background covers what scrolls under it, the page's at 85% with a blur, like the navbar's, and its bottom
// line marks its edge (the sections have no background of their own since 2026-12-14).
export function AnchorNav({
  items,
  label,
  sticky = true,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: AnchorNavProps) {
  const [active, setActive] = React.useState(items[0]?.href ?? "")
  const listRef = React.useRef<HTMLUListElement>(null)
  const navRef = React.useRef<HTMLElement>(null)
  // True while a click's scroll runs, so scroll-spy doesn't mark the parts it passes.
  const jumping = React.useRef(false)

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setActive(href)
    const target = href.startsWith("#") ? document.getElementById(href.slice(1)) : null
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    // Stop under the nav: its own height plus where it sticks, and a little air.
    const bar = navRef.current?.closest("section")
    const offset = bar ? (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + 32 : 32
    jumping.current = true
    history.pushState(null, "", href)
    void smoothScrollTo(target, offset).then(() => {
      jumping.current = false
    })
  }

  // Scroll-spy: watch the parts the tabs point to, and mark the one in the top part of the screen.
  React.useEffect(() => {
    const targets = items
      .map((item) => (item.href.startsWith("#") ? document.getElementById(item.href.slice(1)) : null))
      .filter((el): el is HTMLElement => Boolean(el))
    if (targets.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0] && !jumping.current) setActive(`#${visible[0].target.id}`)
      },
      { rootMargin: "-20% 0px -70% 0px" }
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  // Whether more links sit past the list's right edge: then it fades there, the cue that it scrolls (its scrollbar is
  // hidden; responsiveness check, 2026-12-15).
  const [more, setMore] = React.useState(false)
  React.useEffect(() => {
    const list = listRef.current
    if (!list) return
    const check = () => setMore(list.scrollLeft + list.clientWidth < list.scrollWidth - 1)
    check()
    const observer = new ResizeObserver(check)
    observer.observe(list)
    list.addEventListener("scroll", check, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener("scroll", check)
    }
  }, [])

  // Keep the active tab in view when the list scrolls sideways.
  React.useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!list || !el) return
    const left = el.offsetLeft
    const right = left + el.offsetWidth
    if (left < list.scrollLeft) list.scrollLeft = left
    else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth
  }, [active])

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="none"
      id={id}
      className={cn(
        "border-b border-(--web-line)",
        sticky && "sticky top-[calc(var(--web-sticky-top,0px)+var(--web-nav-offset,0px))] z-20 bg-background/85 backdrop-blur-md",
        className
      )}
    >
      {/* From lg to xl the label sits on its own line above the links, which take the full width: beside it at 1024px
          the links ran past the edge, cut mid-word (Managed Cloud; responsiveness check, 2026-12-15). From xl, one row. */}
      <nav ref={navRef} aria-label={label ?? "On this page"} className="flex flex-col xl:flex-row xl:items-center xl:gap-8">
        {label && (
          <span className="hidden shrink-0 font-mono text-xs text-muted-foreground uppercase lg:block lg:max-xl:pt-5">{label}</span>
        )}
        <ul
          ref={listRef}
          className={cn(
            "relative -mx-6 flex min-w-0 flex-1 overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden",
            label && "lg:max-xl:-ml-4",
            more && "[mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)]"
          )}
        >
          {items.map((item, i) => {
            const on = item.href === active
            return (
              <li key={item.href} className={cn("shrink-0", i === 0 && "xl:ml-auto")}>
                <a
                  href={item.href}
                  aria-current={on ? "location" : undefined}
                  onClick={(event) => go(event, item.href)}
                  className={cn(
                    "relative flex h-14 items-center px-4 text-sm whitespace-nowrap outline-none focus-visible:underline",
                    on ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden
                    className={cn("absolute inset-x-4 bottom-0 h-0.5 transition-colors", on ? "bg-(--web-indigo)" : "bg-transparent")}
                  />
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </Section>
  )
}
