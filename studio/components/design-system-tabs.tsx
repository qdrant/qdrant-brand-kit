"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

// The Design System's three tabs (design lead, 2026-11-21; Overview added as the first on 2026-12-01): Overview, almost
// every component at once; Components, the list of components and each one's page; and Variations, whole alternative
// looks of the design system.
const tabs = [
  { href: "/design-system", label: "Overview" },
  { href: "/design-system/components", label: "Components" },
  { href: "/design-system/variations", label: "Variations" },
]

// Which tab a path belongs to: a component's own page (/design-system/<name>) is under Components.
function tabOf(pathname: string) {
  if (pathname === "/design-system") return "Overview"
  if (pathname.startsWith("/design-system/variations")) return "Variations"
  return "Components"
}

export function DesignSystemTabs() {
  const pathname = usePathname()
  const current = tabOf(pathname)

  return (
    <nav aria-label="Design System" className="flex items-center gap-1 border-b px-6 py-2">
      {tabs.map((tab) => {
        const active = tab.label === current
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm hover:bg-muted",
              active ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
