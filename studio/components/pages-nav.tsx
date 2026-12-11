"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

import { PageViewSwitch } from "@/components/web/page-view"
import { webPageGroups, webPages, type WebPageGroup } from "@/lib/web-pages"

// The Pages bar (design lead, 2026-12-02): Pages is its own item in the studio's top menu, out of Web, so its pages get
// the bar under it. Group tabs (design lead, 2026-12-11; until then every group on the bar at once, five rows deep), in
// the pills of the studio's other sub-menus (Design System, Diagrams). The first row has the pages outside a menu (Home,
// Pricing, Contact Us) as pages of their own and a tab for each group of lib/web-pages.ts, with no divider, in
// `rowOrder` (design lead, 2026-12-11). The second row has the pages of the chosen tab, in 12px links, wrapping rather than
// scrolling; with no tab chosen (on Home, Pricing or Contact Us) there's no second row. The tab of the open page is
// chosen until another is picked, and again after each page change. The Desktop / Mobile switch sits at the first
// row's right end (2026-12-01, web/page-view.tsx).

const mainPages = webPages.filter((page) => !page.group)

const groups = webPageGroups
  .map((group) => ({ name: group, pages: webPages.filter((page) => page.group === group) }))
  .filter((group) => group.pages.length > 0)

function isActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function groupOf(pathname: string): WebPageGroup | null {
  return groups.find((group) => group.pages.some((page) => isActive(page.href, pathname)))?.name ?? null
}

// The first row's order (design lead, 2026-12-11): Home, the groups in qdrant.tech's menu order, Pricing and Contact
// Us, then Legal last. A page or group missing here goes at the end, so none is ever left out.
const rowOrder: string[] = ["/pages/home", "Products", "Developers", "Resources", "Company", "Paid", "/pages/pricing", "/pages/contact", "Legal"]

type RowItem = { kind: "page"; page: (typeof webPages)[number] } | { kind: "group"; name: WebPageGroup }

const rowItems: RowItem[] = [
  ...mainPages.map((page) => ({ kind: "page" as const, page })),
  ...groups.map(({ name }) => ({ kind: "group" as const, name })),
].sort((a, b) => {
  const at = (item: RowItem) => {
    const i = rowOrder.indexOf(item.kind === "page" ? item.page.href : item.name)
    return i === -1 ? rowOrder.length : i
  }
  return at(a) - at(b)
})

const pill = (on: boolean) =>
  cn(
    "block rounded-md px-3 py-1.5 text-sm whitespace-nowrap hover:bg-muted",
    on ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
  )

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
  const [picked, setPicked] = React.useState<{ pathname: string; group: WebPageGroup } | null>(null)
  const group = picked?.pathname === pathname ? picked.group : groupOf(pathname)
  const current = groups.find(({ name }) => name === group)

  return (
    <div className="flex flex-col gap-1 border-b px-4 py-1.5">
      <div className="flex items-center gap-3">
        <nav aria-label="Pages and page groups" className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {rowItems.map((item) => {
            if (item.kind === "page") {
              const active = isActive(item.page.href, pathname)
              return (
                <Link
                  key={item.page.href}
                  href={item.page.href}
                  aria-current={active ? "page" : undefined}
                  className={pill(active)}
                >
                  {item.page.label}
                </Link>
              )
            }
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={item.name === group}
                onClick={() => setPicked({ pathname, group: item.name })}
                className={pill(item.name === group)}
              >
                {item.name}
              </button>
            )
          })}
        </nav>
        {pathname !== "/pages" && (
          <div className="shrink-0">
            <PageViewSwitch />
          </div>
        )}
      </div>
      {current && (
        <nav aria-label={`${current.name} pages`} className="pl-1">
          <PageLinks pages={current.pages} pathname={pathname} />
        </nav>
      )}
    </div>
  )
}
