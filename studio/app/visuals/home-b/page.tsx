import type * as React from "react"

import { HomePage } from "@qdrant/web/pages/home"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Home B · Visuals · Qdrant Studio" }

// Home B: the direction the team chose (2026-12-14), now the website's home page (web/pages/home.tsx, Pages > Home),
// kept here beside the other drafts. Sticky parts of the page stop under the studio's 48px top bar.
export default function HomeB() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <HomePage />
    </div>
  )
}
