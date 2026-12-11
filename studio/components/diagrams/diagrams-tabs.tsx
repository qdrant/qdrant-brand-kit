"use client"

import { usePathname } from "next/navigation"

import { SubNav } from "@/components/sub-nav"

// The Diagrams page's tabs (design lead, 2026-11-30): the kit's parts, qdrant.tech's article figures rebuilt with the kit,
// and every diagram on the website today. Styles, the styles being explored, was removed for now (design lead,
// 2026-12-11), and so were Kit's and Articles' style switches: Plated is the default.
export const diagramsTabs = [
  { href: "/diagrams/kit", label: "Kit" },
  { href: "/diagrams/articles", label: "Articles" },
  { href: "/diagrams/gallery", label: "Gallery" },
]

export function DiagramsTabs() {
  const pathname = usePathname()
  return (
    <SubNav
      label="Diagrams"
      items={diagramsTabs.map((tab) => ({ ...tab, active: pathname.startsWith(tab.href) }))}
    />
  )
}
