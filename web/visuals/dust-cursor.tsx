"use client"

import * as React from "react"

import { ScrambleText } from "../lib/scramble-text"
import { dustCursor } from "../patterns/explorations/dust"

// The cursor frame (Home B, design lead, 2026-12-12): the spider's frame (patterns/explorations/dust.ts) as one frame
// for the page, in the cards' tray material (.web-tray in web.css: its band's fill and its outer line) at Home B's
// strength (.web-cursor-frame: the trays went quieter on 2026-12-15 and the frame kept it). It follows the pointer as a 20px square with the page's 4px corners wherever it is on the page
// (design lead, 2026-12-12: the frame stays when the space background has no spider; only while the pointer had a
// vector pinned before), and over anything clickable (a button, a link, a tab, a field; design lead, 2026-12-12: buttons first) it
// grows to wrap it as a tray wraps a card: 4px around it, its corners 4px rounder than the element's; the spider lets
// go while it's there. Like a tray it paints only its 4px band and its line, never over what it holds, so a button's
// fill and text stay as they are; around the pointer its middle is open too. It eases to each new place and size in about a tenth of a second,
// and fades out when the pointer leaves the page. Reduced motion: it moves at once. It takes no pointer events and sits over the
// content and the sticky navbar (z-40), so the navbar's links and buttons get it too; only the page's own elements (inside its data-web-page root, lib/page.tsx) count, not the
// studio's.

// The picked vector's label (design lead, 2026-12-12): its vector to the frame's right, as the footer CTA globe's
// labels are written (visuals/vector-globe.tsx: 10px mono, a little tracked, in the secondary text color), 8px from
// the frame; when the pointer moves to another vector it writes itself in, as the hero's code window does
// (lib/scramble-text.tsx). Only with the spider, not around a button or over the page's background.
const SIZE = 20
const RADIUS = 4
// The tray's band and line: 4px inside its 1px line.
const BAND = 4 + 1
// What it wraps: anything clickable.
const CLICKABLE =
  'a[href], button, [role="button"], [role="tab"], [role="link"], input, select, textarea, summary, label[for]'

// Only with a mouse or trackpad and room for it: a device that hovers with a fine pointer, at least 640px wide. Touch
// devices and phone widths never mount it, so a tap never leaves a frame behind, and neither does the studio's Mobile
// view frame (design lead, 2026-12-16).
const FINE_POINTER = "(hover: hover) and (pointer: fine) and (min-width: 640px)"
const subscribe = (change: () => void) => {
  const query = window.matchMedia(FINE_POINTER)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}

export function DustCursor() {
  const fine = React.useSyncExternalStore(subscribe, () => window.matchMedia(FINE_POINTER).matches, () => false)
  return fine ? <CursorFrame /> : null
}

function CursorFrame() {
  const frame = React.useRef<HTMLDivElement>(null)
  const label = React.useRef<HTMLDivElement>(null)
  const [vector, setVector] = React.useState("")
  React.useEffect(() => {
    const el = frame.current
    if (!el) return
    const root = el.closest("[data-web-page]")
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // on: the pointer is over the page (inside its data-web-page root).
    const pointer = { x: -100, y: -100, on: false }
    let button: HTMLElement | null = null
    const now = { x: -100, y: -100, w: SIZE, h: SIZE, r: RADIUS, o: 0 }
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      // A visual with a pointer of its own (data-dust-pointer="off", the vector morph's query) takes the pointer: no
      // frame and no spider over it (2026-12-15).
      const own = e.target instanceof Element && !!e.target.closest('[data-dust-pointer="off"]')
      pointer.on = e.target instanceof Node && !!root?.contains(e.target) && !own
      const hit =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>(CLICKABLE)
          : null
      // A link stretched over its card (data-stretched) opens the whole card, so the frame wraps the card, as it does a
      // card that is a link (2026-12-15).
      // A field drawn around its input (an input group: the border on the wrapper, an icon beside the input) is wrapped
      // whole, so the frame doesn't sit inside the field's border (qdrant.tech's port, KIT-PENDING, 2026-12-16; it
      // marks its own fields data-field).
      const field = hit?.matches("input, select, textarea") ? hit.closest<HTMLElement>('[data-slot="input-group"], [data-field]') : null
      const found = field ?? (hit?.matches("[data-stretched]") ? (hit.closest<HTMLElement>(".web-plate-link") ?? hit) : hit)
      // Only the page's own elements.
      const target =
        found && root?.contains(found) && !found.closest("[aria-hidden='true']")
          ? found
          : null
      button = own ? null : target
      dustCursor.paused = !!target || own
    }
    const leave = () => {
      pointer.on = false
      button = null
      dustCursor.paused = false
    }
    let last = performance.now()
    let raf = 0
    // It draws only while something changes (2026-12-15: it ran every frame for the whole visit, about a tenth of an
    // idle page's work): it sleeps once it has reached the pointer or faded out, and the pointer, a scroll or a picked
    // vector wakes it.
    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const moved = (e: PointerEvent) => {
      move(e)
      wake()
    }
    const left = () => {
      leave()
      wake()
    }
    window.addEventListener("pointermove", moved, { passive: true })
    window.addEventListener("scroll", wake, { passive: true })
    document.documentElement.addEventListener("pointerleave", left)
    dustCursor.wake = wake
    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000)
      last = t
      const k = still ? 1 : 1 - Math.exp(-dt * 16)
      const spider = pointer.on && t - dustCursor.spider < 120
      let target: { x: number; y: number; w: number; h: number; r: number }
      if (button && button.isConnected) {
        const b = button.getBoundingClientRect()
        const r = parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0
        target = {
          x: b.left - BAND,
          y: b.top - BAND,
          w: b.width + BAND * 2,
          h: b.height + BAND * 2,
          r: r + 4,
        }
      } else
        target = {
          x: pointer.x - SIZE / 2,
          y: pointer.y - SIZE / 2,
          w: SIZE,
          h: SIZE,
          r: RADIUS,
        }
      const show = !!button || pointer.on
      // Hidden, it waits at the pointer, so it appears where it is rather than flying in.
      const ease = now.o < 0.02 ? 1 : k
      now.x += (target.x - now.x) * ease
      now.y += (target.y - now.y) * ease
      now.w += (target.w - now.w) * ease
      now.h += (target.h - now.h) * ease
      now.r += (target.r - now.r) * ease
      now.o += ((show ? 1 : 0) - now.o) * (still ? 1 : 1 - Math.exp(-dt * 10))
      el.style.transform = `translate(${now.x}px, ${now.y}px)`
      el.style.width = `${now.w}px`
      el.style.height = `${now.h}px`
      el.style.borderRadius = `${now.r}px`
      el.style.opacity = `${now.o}`
      const tag = label.current
      if (tag) {
        tag.style.transform = `translate(${now.x + now.w + 8}px, ${now.y + now.h / 2}px) translateY(-50%)`
        tag.style.opacity = `${button || !spider ? 0 : now.o}`
      }
      if (spider && !button && dustCursor.vector) setVector(dustCursor.vector)
      // Around something clickable it keeps following it (it can move as the page scrolls or the element changes size).
      const settled =
        !button &&
        !spider &&
        Math.abs(target.x - now.x) < 0.05 &&
        Math.abs(target.y - now.y) < 0.05 &&
        Math.abs(target.w - now.w) < 0.05 &&
        Math.abs(target.h - now.h) < 0.05 &&
        Math.abs(target.r - now.r) < 0.05 &&
        Math.abs((show ? 1 : 0) - now.o) < 0.005
      raf = settled ? 0 : requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      window.removeEventListener("pointermove", moved)
      window.removeEventListener("scroll", wake)
      document.documentElement.removeEventListener("pointerleave", left)
      if (dustCursor.wake === wake) dustCursor.wake = undefined
      dustCursor.paused = false
    }
  }, [])
  // data-web gives it the website's tray variables.
  return (
    <>
      <div
        ref={frame}
        data-web=""
        aria-hidden
        className="web-tray web-cursor-frame pointer-events-none fixed top-0 left-0 z-[60] box-border opacity-0"
        // The tray's band and line only: its middle (the content box, 4px inside the line) is cut out.
        style={{
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        }}
      />
      <div
        ref={label}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[60] font-mono text-[10px] leading-none tracking-[0.5px] whitespace-nowrap text-muted-foreground opacity-0"
      >
        {vector && <ScrambleText text={vector} />}
      </div>
    </>
  )
}
