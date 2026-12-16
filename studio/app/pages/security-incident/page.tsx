import type * as React from "react"

import { SecurityIncidentPage } from "@qdrant/web/pages/security-incident"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Security Incident · Qdrant Studio" }

// Sticky parts of the page stop under the studio's 48px top bar.
export default function Page() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <SecurityIncidentPage />
    </div>
  )
}
