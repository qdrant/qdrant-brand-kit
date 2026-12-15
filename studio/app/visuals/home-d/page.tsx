import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home D · Visuals · Qdrant Studio" }

// Home D: Home A with the LED wall: the twinkling LED wall of the band under the logos as its hero's background and the
// CTA's, with the LED Earth and its satellite in the CTA in place of the vector globe (design lead, 2026-12-11; an LED
// gas giant before):
// supporting graphics, sparse, behind the page's diagrams in priority. Every LED wall on it but the footer's is in the
// three main colors, with a third LED size (twinkle-dots-color, design lead, 2026-12-11). Every section's title in a cell
// from rail to rail over that LED wall, 64px above and under it, with a line at its bottom (design lead, 2026-12-11,
// exploring). The cells under the titles, with the content, 64px at the top and bottom like the titles' (web.css), and
// the sections without a title 72px, at every width, by setting the layout's section padding on the page (design lead,
// 2026-12-11; 64px earlier that day). Its copy is the draft's, not site copy. Sticky
// parts of the page stop under the studio's 48px top bar.
export default function HomeD() {
  return (
    <div
      style={
        {
          "--web-sticky-top": "3rem",
          "--qd-layout-section-padding-min": "72px",
          "--qd-layout-section-padding-max": "72px",
        } as React.CSSProperties
      }
    >
      <WebBody />
      {/* The hero chart's three.js cube, pulse and framed tabs, tried here first (design lead, 2026-12-10). */}
      <HomeRelaunchPage
        heroGlass
        ledPattern="twinkle-dots-color"
        heroPattern="twinkle-dots-color"
        securityPattern="twinkle-dots-color"
        ctaPattern={["twinkle-dots-color"]}
        moments="planets"
        headerCells
      />
    </div>
  )
}
