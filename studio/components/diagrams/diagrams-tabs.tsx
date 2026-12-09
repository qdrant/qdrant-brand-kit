"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

// The Diagrams page's tabs (design lead, 2026-11-30): the kit's parts, the styles being explored, qdrant.tech's article
// figures rebuilt with the kit, and every diagram on the website today.
export const diagramsTabs = [
  { href: "/diagrams/kit", label: "Kit" },
  { href: "/diagrams/styles", label: "Styles" },
  { href: "/diagrams/articles", label: "Articles" },
  { href: "/diagrams/gallery", label: "Gallery" },
]

export function DiagramsTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Diagrams" className="flex flex-wrap items-center gap-1">
      {diagramsTabs.map((tab) => {
        const active = pathname.startsWith(tab.href)
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm hover:bg-muted",
              active
                ? "bg-muted font-semibold text-foreground"
                : "text-muted-foreground"
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
