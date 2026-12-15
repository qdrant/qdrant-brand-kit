import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home C · Visuals · Qdrant Studio" }

// Home C: Home A with Depth haze in the hero instead of the indigo light (design lead, 2026-12-10), the same stars and
// hover; no pattern in the Why band and none behind the Enterprise bento, the hero's Space, haze in the closing call
// to action, every haze in the hero's indigo, and in the footer the legal bar over the Qdrant wordmark,
// in a faint neutral gradient, cut by the footer's bottom edge, with no outline and no haze; the haze inside the rails except in the hero and the footer (design lead,
// 2026-12-11; the haze in the bento, teal in the CTA, the LED wordmark under the legal bar, and then a
// glass wordmark over the haze, the haze in its letters and its outline, before). The call to action laid out like Home
// A's, its text on the left and a large planet on the right cut by the rails, the planet the Planets page's Point cloud
// Mars in indigo, 10% smaller than Home A's globe (design lead, 2026-12-12; the haze planet in a dark amaranth, and in a
// dark indigo, before). The lead testimonial's logo on Space's star field, with no haze, in place of the LED wall
// (design lead, 2026-12-12; on the hero's Space, haze, earlier that day). Its copy is the draft's (PR 72), not site copy.
// Sticky parts of the page stop under the studio's 48px top bar.
export default function HomeC() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <HomeRelaunchPage heroPattern="space-haze" heroGlass whyBand ctaPattern={["space-haze"]} ctaPlanet="mars" logoPattern="space" quotesContrast securityPattern="depth-haze" footerWordmark="fade" />
    </div>
  )
}
