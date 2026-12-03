"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

import { PageViewSwitch } from "@/components/web/page-view"
import { webPageGroups, webPages } from "@/lib/web-pages"

// The Pages bar (design lead, 2026-12-02): Pages is its own item in the studio's top menu, out of Web, so its pages get
// the bar under it. They're grouped as qdrant.tech's main menu groups them (lib/web-pages.ts): the pages outside a
// menu first, then each group after a divider and its name, wrapping onto another line rather than scrolling. The
// links are 12px, smaller than the menus' 14px, so more pages fit on a line. The Desktop / Mobile switch sits at the
// bar's right end (2026-12-01, web/page-view.tsx).

function PageLinks({ pages, pathname }: { pages: typeof webPages; pathname: string }) {
  return (
    <ul className="flex flex-wrap items-center gap-0.5">
      {pages.map((page) => {
        const active = pathname === page.href || pathname.startsWith(`${page.href}/`)
        return (
          <li key={page.href}>
            <Link
              href={page.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block rounded-md px-2 py-1 text-xs whitespace-nowrap hover:bg-muted",
                active ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
              )}
            >
              {page.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function PagesNav() {
  const pathname = usePathname()
  return (
    <div className="flex items-start gap-3 border-b px-4 py-1.5">
      <nav aria-label="Pages" className="flex min-w-0 flex-1 flex-wrap items-center gap-y-1">
        <PageLinks pages={webPages.filter((page) => !page.group)} pathname={pathname} />
        {webPageGroups
          .filter((group) => webPages.some((page) => page.group === group))
          .map((group) => (
            <div key={group} role="group" aria-label={group} className="flex flex-wrap items-center gap-0.5">
              <span aria-hidden className="mx-2 h-4 w-px shrink-0 bg-border" />
              <span className="px-1 text-xs font-medium text-foreground">{group}</span>
              <PageLinks pages={webPages.filter((page) => page.group === group)} pathname={pathname} />
            </div>
          ))}
      </nav>
      {pathname !== "/pages" && (
        <div className="shrink-0">
          <PageViewSwitch />
        </div>
      )}
    </div>
  )
}
