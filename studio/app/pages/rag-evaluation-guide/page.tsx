import type * as React from "react"

import { RagEvaluationGuidePage } from "@qdrant/web/pages/rag-evaluation-guide"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "RAG Evaluation Guide · Qdrant Studio" }

// The RAG evaluation guide's download page (/rag/rag-evaluation-guide/), reskinned in the new kit (PMM, 2026-12-10).
export default function RagEvaluationGuide() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <RagEvaluationGuidePage />
    </div>
  )
}
