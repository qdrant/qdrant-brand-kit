
import { HomeRelaunchPage } from "./home-relaunch"

// The home page: Home B, the visual direction the team chose for the whole website (2026-12-14), in place of the
// qdrant.tech home rebuilt from the section library (2026-11-26 to 2026-12-14). It's the relaunch draft
// (pages/home-relaunch.tsx) with its copy, in the Home B look:
// - The vector flow in dust in the hero (patterns/explorations/vector-flow.tsx, the Hero's default pattern), and Home A's
//   polygon vector globe on the call to action's right, whole: 640px, all of it on screen, its bottom behind the
//   footer's cards (visuals/vector-globe.tsx; design lead, 2026-12-14: the dust planet before).
// - The footer with no wordmark band: the logo opens its link columns, the social marks under it, in place of the
//   Follow Us column (design lead, 2026-12-14).
// - Behind the whole page the stars, and the pointer as a magnet on the dust in its cursor frame, as on every page
//   (lib/page.tsx, since 2026-12-14).
// - The hero chart with no glass cube behind it, the dust passing behind it; the Why Qdrant heading a super-heading,
//   its line and button on its right (FeatureRows' default).
// - The Enterprise bento in Home A's look (design lead, 2026-12-14): its graphics in the polygon style (the SSO bridge,
//   the compliance badges' indigo corner glow, the monitoring graph's deep fill, the tenants' tags, the mesh globe),
//   with the website's layered glow (patterns/glow.tsx, design lead, 2026-12-14) from the top of the Security tile and
//   from the Compliance tile's top-right corner, and in the monitoring graph's fill.
// - The results and the Telekom quote as one section, the quote card the cards' gap under the result cards (a lead
//   quote right after the results joins them).
// Its look (no lines, cards, the colors, radius, buttons and spacing, the stars) is the website's own since 2026-12-14,
// and every setting above is HomeRelaunchPage's default or its sections' (design lead, 2026-12-14), so the page passes
// nothing and has no styles of its own.
// The 2026-12-15 review (Head of Growth; the CTO on the hero), set here so the drafts in the studio's Visuals keep their
// own: the abstract vector planet in the hero ("Hero should be abstract", "keep it as the abstract saturn"); the
// Enterprise bento without its indigo glows ("too loud on color compared to rest of page"); and the closing call to
// action's dust planet (Home E's) in place of the polygon globe ("CTA polygon doesn't match the galaxy/stars visual
// aesthetic"; the other pages keep the Cta's globe until the design lead decides). For the design lead's review: the
// settings move into HomeRelaunchPage's defaults if they're kept.
export function HomePage() {
  return <HomeRelaunchPage heroVisual="planet" quietEnterprise ctaVisual="dust-planet" />
}
