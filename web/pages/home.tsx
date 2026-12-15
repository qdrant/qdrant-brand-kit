
import { HomeRelaunchPage } from "./home-relaunch"

// The home page: Home B, the visual direction the team chose for the whole website (2026-12-14), in place of the
// qdrant.tech home rebuilt from the section library (2026-11-26 to 2026-12-14). It's the relaunch draft
// (pages/home-relaunch.tsx) with its copy, in the Home B look:
// - Vector flows in dust in the hero and the closing call to action (patterns/explorations/vector-flow.tsx), and Home A's
//   polygon vector globe on the call to action's right, whole: 640px, all of it on screen, its bottom behind the
//   footer's cards (visuals/vector-globe.tsx; design lead, 2026-12-14: the dust planet before).
// - The footer with no wordmark band: the logo opens its link columns, the social marks under it, in place of the
//   Follow Us column (design lead, 2026-12-14).
// - Behind the whole page the stars, and the pointer as a magnet on the dust in its cursor frame, as on every page
//   (lib/page.tsx, since 2026-12-14).
// - The hero chart with no glass cube behind it, the dust passing behind it; every section title in a cell, 64px above
//   and under it.
// - The Enterprise bento in Home A's look (design lead, 2026-12-14): its graphics in the polygon style (the SSO bridge,
//   the compliance badges' indigo corner glow, the monitoring graph's deep fill, the tenants' tags, the mesh globe),
//   with Home A's indigo horizon at the top of the Security tile and the same horizon in the Compliance tile's
//   top-right corner.
// - The results and the Telekom quote as one section, the quote card the cards' gap under the result cards.
// Its look (no lines, cards, the colors, radius, buttons and spacing, the stars) is the website's own since 2026-12-14,
// so the page has no styles of its own.
export function HomePage() {
  return (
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
  )
}
