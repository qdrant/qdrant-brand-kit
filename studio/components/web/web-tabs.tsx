"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

// The Web page's views (design lead, 2026-11-21): Canvas, every section side by side like a Figma page; Docs, one
// section at a time with its variants, modes and how to use it; Patterns; and Builder, to put pages together from the
// sections. Whole pages are Pages, in the studio's top menu (design lead, 2026-12-02; it was the last tab here).
const tabs = [
  { href: "/web/canvas", label: "Canvas" },
  { href: "/web/docs", label: "Docs" },
  { href: "/web/patterns", label: "Patterns" },
  { href: "/web/builder", label: "Builder" },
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

export function WebTabs() {
  const pathname = usePathname()
  return (
    <div className="border-b">
      <nav
        aria-label="Web"
        className="flex items-center gap-1 overflow-x-auto overflow-y-hidden px-6 py-2"
      >
        {tabs.map((tab) => (
          <Tab key={tab.href} {...tab} active={pathname.startsWith(tab.href)} />
        ))}
      </nav>
    </div>
  )
}
