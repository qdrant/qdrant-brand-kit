import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home A · Visuals · Qdrant Studio" }

// Home A: product marketing's home page draft from PR 72 (the Dec 14 relaunch mock), in Visuals so the visual layer
// can be tried on it beside the live home page (design lead, 2026-12-10). Its copy is the draft's, not site copy.
// Spacing on trial here only (design lead, 2026-12-11): every section's top and bottom 80px at every width (80px, then
// 120px from lg, elsewhere) and every heading 48px from its content (40px, then 64px from lg, elsewhere), by setting
// the layout's spacing variables on the page.
// The Filter, Fuse, and Rerank band under the logos without its LED wall (design lead, 2026-12-12).
// Sticky parts of the page stop under the studio's 48px top bar.
export default function HomeA() {
  return (
    <div
      data-home-a=""
      style={
        {
          "--web-sticky-top": "3rem",
          "--qd-layout-section-padding-min": "80px",
          "--qd-layout-section-padding-max": "80px",
          "--qd-layout-heading-to-content-min": "48px",
          "--qd-layout-heading-to-content-max": "48px",
        } as React.CSSProperties
      }
    >
      <WebBody />
      {/* The hero chart's three.js cube, pulse and framed tabs, tried here first (design lead, 2026-12-10). */}
      <HomeRelaunchPage heroPattern="space-horizon" securityPattern="space-horizon" heroGlass ledPattern="twinkle-dots" ctaPattern={["space-horizon"]} ctaVisual="globe" whyBand />
    </div>
  )
}
