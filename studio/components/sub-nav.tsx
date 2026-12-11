import Link from "next/link"

import { cn } from "@qdrant/design-system/lib/utils"

// The studio's sub-menu (design lead, 2026-12-11): every page with tabs opens on this bar alone, under the top menu,
// with no heading or description. One look everywhere, the App page's bar: a full-width row with a line under it, the
// tabs as pills (14px, the chosen one filled and semibold), and the page's own switches, if any, at its right end.

export const subNavBar = "flex flex-wrap items-center gap-3 border-b px-4 py-2"

export function subNavPill(on: boolean) {
  return cn(
    "block shrink-0 rounded-md px-3 py-1.5 text-sm whitespace-nowrap hover:bg-muted",
    on ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
  )
}

export function SubNav({
  label,
  items,
  end,
}: {
  label: string
  items: { href: string; label: string; active: boolean }[]
  end?: React.ReactNode
}) {
  return (
    <div className={subNavBar}>
      <nav aria-label={label} className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={subNavPill(item.active)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {end && <div className="flex shrink-0 items-center gap-3">{end}</div>}
    </div>
  )
}
