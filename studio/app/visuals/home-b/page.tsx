import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home B · Visuals · Qdrant Studio" }

// Home B: the home page (web/pages/home.tsx, Pages > Home) duplicated as its own draft (design lead, 2026-12-15), with
// the vector morph in the hero chart's place and frame: the same points as a ringed planet, a cluster map and quantized
// storage, switched by the chart's tabs (visuals/vector-morph.tsx, from the hero lab's Vector Morph). Everything else is
// the home's. Sticky parts of the page stop under the studio's 48px top bar.
export default function HomeB() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <HomeRelaunchPage heroVisual="morph" />
    </div>
  )
}
