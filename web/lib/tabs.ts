import { cn } from "@qdrant/design-system/lib/utils"

// One tab button for the whole website (design lead, 2026-11-30): every row of tabs or toggle (pricing's deployment,
// feature tabs, a code panel's language, a chart's options, FAQ and integration categories, grid or list) uses the
// same pill: Mona Sans at 14px, the selected one filled with the text color (.web-selected), the others muted, never an
// underline. A row on its own sits in a tray (`tabListClass`); a row in a panel's header sits on its header bar.
// compact: a long row of tabs, like the filtered search benchmark's 11 datasets, at 12px, the smallest size the
// website sets, still 24px tall for the pointer and with the same contrast and focus ring (design lead, 2026-12-09).
export function tabClass(on: boolean, className?: string, size: "default" | "compact" = "default") {
  return cn(
    "shrink-0 snap-start rounded-md whitespace-nowrap outline-none",
    size === "compact" ? "min-h-6 px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
    "focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)",
    on ? "web-selected" : "text-muted-foreground hover:text-foreground",
    className
  )
}

// A row of tabs on its own: a tray that hugs them, on one line. Where the tabs don't fit (on phones), the row scrolls
// sideways and swipes, snapping to a tab, with no scrollbar, fading on the side with more tabs, and keeps the selected
// tab in view (useTabRow, in use-tab-row.ts) (design lead, 2026-12-03; it wrapped onto more lines from 2026-12-02). Its
// corners are the tab's 8px plus the tray's 4px padding, 12px, like every tray, so the two curves run parallel (design
// lead, 2026-12-03; 16px around a 6px padding from 2026-12-01, 8px both before). A row of options in a form (radio pills) wraps instead: add
// flex-wrap.
export const tabListClass =
  "web-tray inline-flex max-w-full snap-x snap-mandatory scroll-px-9 gap-1 overflow-x-auto overscroll-x-contain rounded-[calc(var(--radius-xl)+4px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"

// A row of tabs in a panel's header (a code panel, the benchmark chart, the SDK grid): the header bar with a hairline under it.
// Where its tabs don't fit (phones) it scrolls sideways with no scrollbar, like a row of tabs on its own.
export const tabBarClass =
  "flex items-center gap-1 overflow-x-auto border-b border-(--web-line) px-2 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
