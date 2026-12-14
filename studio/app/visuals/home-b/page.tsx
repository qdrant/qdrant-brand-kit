import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"
import { DustCursor } from "@qdrant/web/visuals/dust-cursor"
import { DustStars } from "@qdrant/web/visuals/dust-stars"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home B · Visuals · Qdrant Studio" }

// Home B: Home E with its dust as vectors (design lead, 2026-12-12, exploring): the pointer is a magnet, a weaker pull
// on the particles instead of parting them, and the brighter particle under it is picked as a vector, in amaranth with
// a little glow and a frame, linked to its 3 nearest neighbors, as Home A's stars are (patterns/explorations/dust.ts,
// data-dust-hover="vectors"). Its frame is the page's cursor frame, in the cards' tray material, following the pointer
// and growing to wrap a button under it (visuals/dust-cursor.tsx). It keeps Home E's own styles (data-home-e) and its page-only settings. Otherwise Home E,
// which is:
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
// parts of the page stop under the studio's 48px top bar. Every radius on it is 4px, a test for this page only
// (design lead, 2026-12-12).
// Also a test for this page only (design lead, 2026-12-12; web.css, [data-home-e]): the primary buttons in indigo, the
// secondary one contrast level lower, no rails or horizontal lines, and the cards' gap 4px. Behind the whole page, a very
// sparse field of stars in the same dust (visuals/dust-stars.tsx, design lead, 2026-12-12); the wrapper isolates its
// stacking so the field stays under the page's content.
export default function HomeB() {
  return (
    <div
      data-home-e=""
      data-home-b=""
      data-dust-hover="vectors"
      className="relative isolate"
      style={
        {
          "--web-sticky-top": "3rem",
          "--qd-layout-section-padding-min": "72px",
          "--qd-layout-section-padding-max": "72px",
          // Every radius on the page 4px, as a test for this page only (design lead, 2026-12-12): the radius
          // primitives and shadcn's names, set here because the names resolve the primitives at the root.
          "--qd-radius-xs": "4px",
          "--qd-radius-sm": "4px",
          "--qd-radius-md": "4px",
          "--qd-radius-lg": "4px",
          "--radius": "4px",
          "--radius-xs": "4px",
          "--radius-sm": "4px",
          "--radius-md": "4px",
          "--radius-lg": "4px",
          "--radius-xl": "4px",
          "--radius-2xl": "4px",
          "--radius-3xl": "4px",
          "--radius-4xl": "4px",
        } as React.CSSProperties
      }
    >
      <WebBody />
      <DustStars />
      <DustCursor />
      {/* The hero chart's three.js cube, pulse and framed tabs, tried here first (design lead, 2026-12-10). */}
      <HomeRelaunchPage
        heroInteractive
        heroChartBare
        heroPattern="flow-wave-long-dust"
        bandPattern={[]}
        cellPattern=""
        logoPattern=""
        securityPattern=""
        ctaPattern={[]}
        ctaVisual="dust-planet"
        footerWordmark="dust"
        headerCells
        bentoLook="diagram"
      />
    </div>
  )
}
