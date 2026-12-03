"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

import { webPageGroups, webPages } from "@/lib/web-pages"

import { PageViewSwitch } from "./page-view"

// The Web page's views (design lead, 2026-11-21): Canvas, every section side by side like a Figma page; Docs, one
// section at a time with its variants, modes and how to use it; Patterns; Builder, to put pages together from the
// sections; and Pages, whole pages, last. While Pages is open, its pages sit in a second row under the bar, grouped as
// qdrant.tech's main menu groups them (design lead, 2026-12-02; they outgrew the bar's row): the pages outside a menu
// first, then each group after a divider and its name, wrapping onto another line rather than scrolling
// (lib/web-pages.ts). A Desktop / Mobile switch sits at the bar's right end (2026-12-01, page-view.tsx).
const tabs = [
  { href: "/web/canvas", label: "Canvas" },
  { href: "/web/docs", label: "Docs" },
  { href: "/web/patterns", label: "Patterns" },
  { href: "/web/builder", label: "Builder" },
  { href: "/web/pages", label: "Pages" },
]

function Tab({
  href,
  label,
  active,
}: {
  href: string
  label: string
  active: boolean
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-md px-3 py-1.5 text-sm whitespace-nowrap hover:bg-muted",
        active
          ? "bg-muted font-semibold text-foreground"
          : "text-muted-foreground"
      )}
    >
      {label}
    </Link>
  )
}

function PageTabs({
  pages,
  pathname,
}: {
  pages: typeof webPages
  pathname: string
}) {
  return (
    <ul className="flex flex-wrap items-center gap-1">
      {pages.map((page) => (
        <li key={page.href}>
          <Tab
            {...page}
            active={
              pathname === page.href || pathname.startsWith(`${page.href}/`)
            }
          />
        </li>
      ))}
    </ul>
  )
}

export function WebTabs() {
  const pathname = usePathname()
  const inPages = pathname.startsWith("/web/pages")
  return (
    <div className="border-b">
      <div className="flex items-center gap-3 px-6 py-2">
        <nav
          aria-label="Web"
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden py-px"
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.href}
              {...tab}
              active={pathname.startsWith(tab.href)}
            />
          ))}
        </nav>
        {inPages && pathname !== "/web/pages" && (
          <div className="shrink-0">
            <PageViewSwitch />
          </div>
        )}
      </div>
      {inPages && (
        <nav
          aria-label="Pages"
          className="flex flex-wrap items-center gap-x-1 gap-y-1 border-t px-6 py-2"
        >
          <PageTabs
            pages={webPages.filter((page) => !page.group)}
            pathname={pathname}
          />
          {webPageGroups
            .filter((group) => webPages.some((page) => page.group === group))
            .map((group) => (
              <div
                key={group}
                role="group"
                aria-label={group}
                className="flex flex-wrap items-center gap-1"
              >
                <span
                  aria-hidden
                  className="mx-2 h-5 w-px shrink-0 bg-border"
                />
                <span className="px-1 text-xs text-muted-foreground">
                  {group}
                </span>
                <PageTabs
                  pages={webPages.filter((page) => page.group === group)}
                  pathname={pathname}
                />
              </div>
            ))}
        </nav>
      )}
    </div>
  )
}
