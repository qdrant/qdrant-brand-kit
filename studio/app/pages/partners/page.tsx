import type * as React from "react"

import { PartnersPage } from "@qdrant/web/pages/partners"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Partners · Qdrant Studio" }

// Sticky parts of the page stop under the studio's 48px top bar.
export default function Page() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <PartnersPage />
    </div>
  )
}
