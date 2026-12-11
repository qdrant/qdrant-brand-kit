"use client"

import { usePathname } from "next/navigation"

import { SubNav } from "@/components/sub-nav"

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
    <SubNav
      label="Design System"
      items={tabs.map((tab) => ({ ...tab, active: tab.label === current }))}
    />
  )
}
