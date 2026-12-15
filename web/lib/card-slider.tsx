"use client"

import * as React from "react"

import { useCarousel } from "@qdrant/design-system/components/ui/carousel"
import { cn } from "@qdrant/design-system/lib/utils"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { useReducedMotion } from "./use-reduced-motion"

// A row of cards that slides (design lead, 2026-12-12, Home E's results): three cards in view from lg, two from sm and
// one with the next one peeking on phones, the rest hidden past the container's edge, never past it. Two square buttons
// on the card surface, with Lucide's arrows, move it one card at a time, and each turns off at its end; a touch
// swipe or a trackpad moves it too, snapping to a card. The buttons sit in the section's heading, on its right
// (SectionHeader's actions), and the cards under it, so a Slider around both shares the row between them.

type SliderState = {
  track: React.RefObject<HTMLUListElement | null>
  start: boolean
  end: boolean
  update: () => void
}

const SliderContext = React.createContext<SliderState | null>(null)

export function Slider({ children }: { children: React.ReactNode }) {
  const track = React.useRef<HTMLUListElement>(null)
  const [edges, setEdges] = React.useState({ start: true, end: false })
  const update = React.useCallback(() => {
    const el = track.current
    if (!el) return
    const start = el.scrollLeft <= 1
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
  }, [])
  const value = React.useMemo(
    () => ({ track, ...edges, update }),
    [edges, update]
  )
  return (
    <SliderContext.Provider value={value}>{children}</SliderContext.Provider>
  )
}

// The website's previous and next buttons, for every row that steps through items (design lead, 2026-12-14: the home's
// slider buttons for every carousel; round outline or secondary buttons with chevrons before): the cards' surface
// (web-plate: its fill, edge and shadow, and the page's radius), square, 40px, with Lucide's arrows, the card gap
// apart, each turned off at its end where the row doesn't loop. They sit at the top, in the section's heading on its
// right (SectionHeader's actions), never under the row (design lead, 2026-12-14). The labels name what they move to,
// for screen readers.
export function ArrowButtons({
  previous,
  next,
  className,
}: {
  previous: { label: string; onClick: () => void; disabled?: boolean }
  next: { label: string; onClick: () => void; disabled?: boolean }
  className?: string
}) {
  const button =
    "web-plate grid size-10 place-items-center rounded-(--radius) text-foreground transition-colors outline-none hover:bg-(--web-card-hover) focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color) disabled:pointer-events-none disabled:opacity-40"
  return (
    <div className={cn("flex gap-(--web-card-gap)", className)}>
      <button type="button" aria-label={previous.label} disabled={previous.disabled} onClick={previous.onClick} className={button}>
        <ArrowLeft aria-hidden className="size-4" />
      </button>
      <button type="button" aria-label={next.label} disabled={next.disabled} onClick={next.onClick} className={button}>
        <ArrowRight aria-hidden className="size-4" />
      </button>
    </div>
  )
}

// The slider's two buttons: they move it one card at a time.
export function SliderButtons({ label }: { label: string }) {
  const slider = React.useContext(SliderContext)
  const reduce = useReducedMotion()
  if (!slider) return null
  const go = (dir: 1 | -1) => {
    const el = slider.track.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({
      left: dir * (card.offsetWidth + gap),
      behavior: reduce ? "auto" : "smooth",
    })
  }
  return (
    <ArrowButtons
      previous={{ label: `Previous ${label}`, disabled: slider.start, onClick: () => go(-1) }}
      next={{ label: `Next ${label}`, disabled: slider.end, onClick: () => go(1) }}
    />
  )
}

// The same buttons for the design system's Carousel (one item at a time, the Qdrant Edge page's demos), inside it.
export function CarouselButtons({ label, className }: { label: string; className?: string }) {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel()
  return (
    <ArrowButtons
      className={className}
      previous={{ label: `Previous ${label}`, disabled: !canScrollPrev, onClick: scrollPrev }}
      next={{ label: `Next ${label}`, disabled: !canScrollNext, onClick: scrollNext }}
    />
  )
}

// The cards' row: it scrolls sideways with no scrollbar, snapping to a card. It's padded a little above and below
// (and pulled back by as much) so the cards' shadows aren't cut off, inside a wrapper, so a rule that sets the margin
// of what follows a heading (Home E's header cells) leaves that pull alone.
export function SliderTrack({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const slider = React.useContext(SliderContext)
  const update = slider?.update
  React.useEffect(() => {
    const el = slider?.track.current
    if (!el || !update) return
    update()
    el.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", update)
      ro.disconnect()
    }
  }, [slider?.track, update])
  return (
    <div>
      <ul
        ref={slider?.track}
        className={cn(
          "-my-4 flex snap-x snap-mandatory gap-(--web-card-gap) overflow-x-auto overscroll-x-contain py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // Three cards in view from lg, two from sm, and on phones one with the next peeking.
          "[&>li]:shrink-0 [&>li]:basis-[85%] [&>li]:snap-start sm:[&>li]:basis-[calc((100%-var(--web-card-gap))/2)] lg:[&>li]:basis-[calc((100%-2*var(--web-card-gap))/3)]",
          className
        )}
      >
        {children}
      </ul>
    </div>
  )
}
