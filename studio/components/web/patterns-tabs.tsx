"use client"

import { usePathname } from "next/navigation"

import { SubNav } from "@/components/sub-nav"

// The Patterns tab's pages: Library, each pattern on its own; Component Explorations, the patterns on real sections
// (2026-11-24, renamed 2026-11-26); and Pages Explorations, whole pages built from the library with a few of them
// (2026-11-26). In the studio's one sub-menu bar, like every other (design lead, 2026-12-11).
const tabs = [
  { href: "/web/patterns", label: "Library" },
  { href: "/web/patterns/explorations", label: "Component Explorations" },
  { href: "/web/patterns/pages", label: "Pages Explorations" },
]

export function PatternsTabs() {
  const pathname = usePathname()
  return (
    <SubNav
      label="Patterns"
      items={tabs.map((tab) => ({
        ...tab,
        // The Library is only its own page; the other tabs hold pages under them (Pages Explorations' pages).
        active: tab.href === "/web/patterns" ? pathname === tab.href : pathname.startsWith(tab.href),
      }))}
    />
  )
}
