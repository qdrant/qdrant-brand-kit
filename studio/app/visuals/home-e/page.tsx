import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home E · Visuals · Qdrant Studio" }

// Home E: Home D with vector flows instead of its LED walls (design lead, 2026-12-12, exploring): fluid shapes of
// vectors (web/patterns/explorations/vector-flow.tsx), in the Planet ring's dust, and only in the hero and the closing
// call to action: a wave along the hero's lower part, and in the CTA, laid out as Home A's (the text on the left), the
// vector planet remade in the same dust on its right where Home A has the vector globe (visuals/dust-planet.tsx; an
// orbit of dust around the centered heading earlier that day), in place of the LED Earth; and the footer's wordmark in the same dust, still, parting under the pointer like the flows
// (wordmark-dust.tsx). The hero chart has no glass cube behind it, and the dust passes behind it (design lead,
// 2026-12-12). The band under the logos, the section titles' cells and the testimonial's logo box have no pattern (a helix,
// a stream and a swirl in hexagons, tried earlier that day). Otherwise Home D, which is: Home A with the LED wall: the twinkling LED wall of the band under the logos as its hero's background and the
// CTA's, with the LED Earth and its satellite in the CTA in place of the vector globe (design lead, 2026-12-11; an LED
// gas giant before):
// supporting graphics, sparse, behind the page's diagrams in priority. Every LED wall on it but the footer's is in the
// three main colors, with a third LED size (twinkle-dots-color, design lead, 2026-12-11). Every section's title in a cell
// from rail to rail over that LED wall, 64px above and under it, with a line at its bottom (design lead, 2026-12-11,
// exploring). The cells under the titles, with the content, 64px at the top and bottom like the titles' (web.css), and
// the sections without a title 72px, at every width, by setting the layout's section padding on the page (design lead,
// 2026-12-11; 64px earlier that day). Its copy is the draft's, not site copy. Sticky
// parts of the page stop under the studio's 48px top bar. Its 4px radius, indigo buttons, 8px card gap, missing lines and
// stars, tests for this page on 2026-12-12, are the website's own since 2026-12-14 (web.css, lib/page.tsx).
export default function HomeE() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      {/* The hero chart's three.js cube, pulse and framed tabs, tried here first (design lead, 2026-12-10). */}
      <HomeRelaunchPage
        heroInteractive
        heroChartBare
        heroPattern="flow-wave-long-dust"
        bandPattern={[]}
        cellPattern=""
        logoPattern=""
        ctaPattern={[]}
        ctaVisual="dust-planet"
        footerWordmark="dust"
        headerCells
      />
    </div>
  )
}
