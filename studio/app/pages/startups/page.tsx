import type * as React from "react"

import { StartupsPage } from "@qdrant/web/pages/startups"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Startup Program · Qdrant Studio" }

// Sticky parts of the page stop under the studio's 48px top bar.
export default function Page() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <StartupsPage />
    </div>
  )
}
