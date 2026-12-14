import type * as React from "react"

import { DustCursor } from "../visuals/dust-cursor"
import { DustStars } from "../visuals/dust-stars"
import { HomeRelaunchPage } from "./home-relaunch"

// The home page: Home B, the visual direction the team chose for the whole website (2026-12-14), in place of the
// qdrant.tech home rebuilt from the section library (2026-11-26 to 2026-12-14). It's the relaunch draft
// (pages/home-relaunch.tsx) with its copy, in the Home B look:
// - Vector flows in dust in the hero and the closing call to action (patterns/explorations/vector-flow.tsx), and Home A's
//   polygon vector globe on the call to action's right, whole: 640px, all of it on screen, its bottom behind the
//   footer's cards (visuals/vector-globe.tsx; design lead, 2026-12-14: the dust planet before).
// - The footer with no wordmark band: the logo opens its link columns, the social marks under it, in place of the
//   Follow Us column (design lead, 2026-12-14).
// - Behind the whole page, a very sparse field of stars in the same dust (visuals/dust-stars.tsx); the wrapper isolates
//   its stacking so the field stays under the content.
// - The pointer as a magnet on the dust, the particle under it picked as a vector and linked to its 3 nearest
//   neighbors (patterns/explorations/dust.ts, data-dust-hover="vectors"), in the page's cursor frame, which grows to
//   wrap a button under it (visuals/dust-cursor.tsx).
// - The hero chart with no glass cube behind it, the dust passing behind it; every section title in a cell, 64px above
//   and under it.
// - The Enterprise bento in Home A's look (design lead, 2026-12-14): its graphics in the polygon style (the SSO bridge,
//   the compliance badges' indigo corner glow, the monitoring graph's deep fill, the tenants' tags, the mesh globe),
//   with Home A's indigo horizon at the top of the Security tile and the same horizon in the Compliance tile's
//   top-right corner.
// - The results and the Telekom quote as one section, the quote card the cards' gap under the result cards.
// - The page's own styles (web.css, [data-home-e] and [data-home-b]): the primary buttons in indigo, the secondary a
//   contrast level lower, no rails or horizontal lines, the cards 8px apart, every radius 4px, and 72px around the
//   sections without a title. They move into the components as the direction is applied to the rest of the website.
export function HomePage() {
  return (
    <div
      data-home-e=""
      data-home-b=""
      data-dust-hover="vectors"
      className="relative isolate"
      style={
        {
          "--qd-layout-section-padding-min": "72px",
          "--qd-layout-section-padding-max": "72px",
          // Every radius 4px: the radius primitives and shadcn's names, set here because the names resolve the
          // primitives at the root.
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
      <DustStars />
      <DustCursor />
      <HomeRelaunchPage
        heroInteractive
        heroChartBare
        heroPattern="flow-wave-long-dust"
        bandPattern={[]}
        cellPattern=""
        logoPattern=""
        securityPattern="space-horizon"
        ctaPattern={[]}
        ctaWhole
        footerWordmark="none"
        headerCells
        quoteWithResults
      />
    </div>
  )
}
