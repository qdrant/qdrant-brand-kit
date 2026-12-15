import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home · Qdrant Studio" }

// The relaunch page is Home since 2026-12-15 (PMM); the page before it is web/pages/home.tsx.
// Sticky parts of the page stop under the studio's 48px top bar.
export default function Home() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <HomeRelaunchPage />
    </div>
  )
}
