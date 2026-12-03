import { cn } from "@qdrant/design-system/lib/utils"

// One tab button for the whole website (design lead, 2026-11-30): every row of tabs or toggle (pricing's deployment,
// feature tabs, a code panel's language, a chart's options, FAQ and integration categories, grid or list) uses the
// same pill: Mona Sans at 14px, the selected one filled with the text color (.web-selected), the others muted, never an
// underline. A row on its own sits in a tray (`tabListClass`); a row in a panel's header sits on its header bar.
export function tabClass(on: boolean, className?: string) {
  return cn(
    "shrink-0 rounded-md px-3 py-1.5 text-sm whitespace-nowrap outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)",
    on ? "web-selected" : "text-muted-foreground hover:text-foreground",
    className
  )
}

// A row of tabs on its own: a tray that hugs them, wrapping onto another line when they don't fit, never scrolling
// sideways where a tab would be cut at the screen's edge (design lead, 2026-12-02). Its corners are
// the tab's 8px plus the 7px between them (6px padding and the border), rounded to 16px, so the two curves run
// parallel (design lead, 2026-12-01; 8px both before).
export const tabListClass = "web-tray inline-flex max-w-full flex-wrap gap-1 rounded-(--qd-radius-md)"

// A row of tabs in a panel's header (a code panel, the benchmark chart, the SDK grid): the header bar with a hairline under it.
export const tabBarClass = "flex items-center gap-1 overflow-x-auto border-b border-(--web-line) px-2 py-1.5"
