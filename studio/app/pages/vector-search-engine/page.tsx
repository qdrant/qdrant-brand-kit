import type * as React from "react"

import { VectorSearchRelaunchPage } from "@qdrant/web/pages/vector-search-relaunch"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Vector Search Engine · Qdrant Studio" }

// The relaunch page is Vector Search Engine since 2026-12-15 (PMM); the page before it is web/pages/engine.tsx.
// Sticky parts of the page stop under the studio's 48px top bar.
export default function Page() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <VectorSearchRelaunchPage />
    </div>
  )
}
