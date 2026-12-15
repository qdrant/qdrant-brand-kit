import type * as React from "react"

import { HomeRelaunchPage } from "@qdrant/web/pages/home-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home (Dec 14 draft) · Qdrant Studio" }

// The relaunch draft beside the live home page, for review (PMM, 2026-12-03).
export default function HomeRelaunch() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <HomeRelaunchPage securityPattern="space-horizon" />
    </div>
  )
}
