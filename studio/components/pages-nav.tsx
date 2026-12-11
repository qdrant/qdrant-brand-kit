"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

import { PageViewSwitch } from "@/components/web/page-view"
import { webPageGroups, webPages, type WebPageGroup } from "@/lib/web-pages"

// The Pages bar (design lead, 2026-12-02): Pages is its own item in the studio's top menu, out of Web, so its pages get
// the bar under it. Group tabs (design lead, 2026-12-11; until then every group on the bar at once, five rows deep),
// in the pills of the studio's other sub-menus (Design System, Diagrams): the first row has a tab for each group of lib/web-pages.ts, Main for the pages outside a menu, then the groups in
// qdrant.tech's menu order; the second row has the pages of the chosen tab, in 12px links, wrapping rather than
// scrolling. The tab of the open page is chosen until another is picked, and again after each page change. The
// Desktop / Mobile switch sits at the first row's right end (2026-12-01, web/page-view.tsx).

const MAIN = "Main" as const
type Group = typeof MAIN | WebPageGroup

const groups: { name: Group; pages: typeof webPages }[] = [
  { name: MAIN, pages: webPages.filter((page) => !page.group) },
  ...webPageGroups.map((group) => ({
    name: group,
    pages: webPages.filter((page) => page.group === group),
  })),
].filter((group) => group.pages.length > 0)

function isActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function groupOf(pathname: string): Group {
  return groups.find((group) => group.pages.some((page) => isActive(page.href, pathname)))?.name ?? MAIN
}

function PageLinks({ pages, pathname }: { pages: typeof webPages; pathname: string }) {
  return (
    <ul className="flex flex-wrap items-center gap-0.5">
      {pages.map((page) => {
        const active = isActive(page.href, pathname)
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
  // The tab picked on this page; after a page change, the open page's tab again.
  const [picked, setPicked] = React.useState<{ pathname: string; group: Group } | null>(null)
  const group = picked?.pathname === pathname ? picked.group : groupOf(pathname)

  const current = groups.find(({ name }) => name === group) ?? groups[0]

  return (
    <div className="flex flex-col gap-1 border-b px-4 py-1.5">
      <div className="flex items-center gap-3">
        <div role="group" aria-label="Page groups" className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {groups.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === group}
              onClick={() => setPicked({ pathname, group: name })}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm whitespace-nowrap hover:bg-muted",
                name === group ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
              )}
            >
              {name}
            </button>
          ))}
        </div>
        {pathname !== "/pages" && (
          <div className="shrink-0">
            <PageViewSwitch />
          </div>
        )}
      </div>
      <nav aria-label={`${current.name} pages`} className="pl-1">
        <PageLinks pages={current.pages} pathname={pathname} />
      </nav>
    </div>
  )
}
