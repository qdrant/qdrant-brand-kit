import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

// A text link with a chevron after it, in the link color (indigo, web.css) ("Read the Docs >"). A link, not a
// call-to-action button, so it may carry the icon.
//
// The chevron matches the text (design lead, 2026-11-24): it's 1em, so it follows the link's size, and its stroke is
// 2.75 on Lucide's 24-unit grid, the 0.116em stem of Mona Sans Medium, so it's as heavy as the letters. On hover and
// keyboard focus it turns into an arrow: the chevron slides right and a shaft fades in behind it (web.css,
// .web-arrow). Both shapes are Lucide's own, chevron-right (m9 18 6-6-6-6) and arrow-right's shaft (M5 12h14).
export function ArrowLink({
  className,
  children,
  ...props
}: React.ComponentProps<"a">) {
  // A label given as text splits before its last word, which stays on one line with the chevron.
  const split = typeof children === "string" ? children.lastIndexOf(" ") : -1
  const head = split > 0 ? (children as string).slice(0, split + 1) : typeof children === "string" ? null : children
  const last = split > 0 ? (children as string).slice(split + 1) : typeof children === "string" ? children : null
  return (
    <a
      className={cn(
        "web-link web-arrow-link inline w-fit text-(length:--qd-font-size-16) leading-(--qd-line-height-150) font-medium underline-offset-4 hover:underline",
        className
      )}
      {...props}
    >
      {/* The chevron follows the last word, as text (2026-12-05): a link that wraps takes it to its second line with
          that word, never leaves it at the far edge or alone on a line. */}
      {head}
      <span className="whitespace-nowrap">
        {last}
        <ArrowIcon className="ml-1 inline-block size-[1em] align-[-0.15em]" />
      </span>
    </a>
  )
}

// The chevron that turns into an arrow, on its own: the link's, and a clickable card's (the resource cards, design lead,
// 2026-12-15), which turns when the card does (.web-arrow-card in web.css). Its stroke is the link's 2.75 by default,
// to match Mona Sans Medium; an icon on its own takes Lucide's 2.
export function ArrowIcon({ className, strokeWidth = 2.75 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("web-arrow overflow-visible", className)}
    >
      <path className="web-arrow-shaft" d="M6 12h11.5" />
      <path className="web-arrow-head" d="m9 18 6-6-6-6" />
    </svg>
  )
}
