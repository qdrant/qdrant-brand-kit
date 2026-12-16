import { Suspense } from "react"

import { WebFrame } from "@/components/web/frame"

export const metadata = { title: "Frame · Qdrant Studio" }

// Renders website sections alone, without the studio's menu, for the Web page's canvas, docs and builder, which
// show it in iframes so each frame has its own width (desktop or phone) and theme.
// No scrollbar inside the frame: on a Mac set to always show scroll bars, the frame's document drew a 15px one, so
// pages in the studio's Mobile view laid out at 375px instead of 390. The page still scrolls by wheel and touch
// (Head of Growth's review of the responsiveness check, approved by the design lead, 2026-12-15). Only this route.
const hideScrollbar = "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}"

export default function Frame() {
  return (
    <Suspense>
      <style>{hideScrollbar}</style>
      <WebFrame />
    </Suspense>
  )
}
