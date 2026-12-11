"use client"

import { usePathname } from "next/navigation"

import { SubNav } from "@/components/sub-nav"

// The Web page's views (design lead, 2026-11-21): Canvas, every section side by side like a Figma page; Docs, one
// section at a time with its variants, modes and how to use it; Patterns; and Builder, to put pages together from the
// sections. Whole pages are Pages, in the studio's top menu (design lead, 2026-12-02; it was the last tab here).
const tabs = [
  { href: "/web/canvas", label: "Canvas" },
  { href: "/web/docs", label: "Docs" },
  { href: "/web/patterns", label: "Patterns" },
  { href: "/web/builder", label: "Builder" },
]

export function WebTabs() {
  const pathname = usePathname()
  return (
    <SubNav
      label="Web"
      items={tabs.map((tab) => ({ ...tab, active: pathname.startsWith(tab.href) }))}
    />
  )
}
