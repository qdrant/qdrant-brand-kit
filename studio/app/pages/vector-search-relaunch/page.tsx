import type * as React from "react"

import { VectorSearchRelaunchPage } from "@qdrant/web/pages/vector-search-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Vector Search Engine (Dec 14 draft) · Qdrant Studio" }

// The relaunch draft of /qdrant-vector-database/, for review (PMM, 2026-12-04).
export default function VectorSearchRelaunch() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <VectorSearchRelaunchPage />
    </div>
  )
}
