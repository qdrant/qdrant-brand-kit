"use client"

import { usePathname } from "next/navigation"

import { SubNav } from "@/components/sub-nav"
import { spaceTabs } from "@/lib/space"

// The Visuals bar under the studio's menu (design lead, 2026-12-10), the studio's one sub-menu (components/sub-nav.tsx,
// design lead, 2026-12-11: pills, no counts): the space theme's option tabs (LED last), Dust, the set of dust shapes with the
// home's stream first (design lead, 2026-12-14), then the page drafts that try them: Home A,
// PR 72's home page, Home B, the vector flows with the pointer's spider and cursor frame, Home C, the same page as A
// with the haze, and Home D, with the LED planets (design lead, 2026-12-12: Home B was Home E until then, and the
// others each moved one letter on). Home E, the vector flows that Home B was copied from, is hidden from the bar for
// now (design lead, 2026-12-14); its page stays at /visuals/home-e. The In a section examples were dropped (design
// lead, 2026-12-10).
const tabs = [
  ...spaceTabs.map(({ id, label }) => ({ href: `/visuals/${id}`, label })),
  { href: "/visuals/dust", label: "Dust" },
  { href: "/visuals/home-a", label: "Home A" },
  { href: "/visuals/home-b", label: "Home B" },
  { href: "/visuals/home-c", label: "Home C" },
  { href: "/visuals/home-d", label: "Home D" },
]

export function VisualsNav() {
  const pathname = usePathname()
  return <SubNav label="Visuals" items={tabs.map((tab) => ({ ...tab, active: pathname === tab.href }))} />
}
