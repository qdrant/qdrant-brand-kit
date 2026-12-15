import type * as React from "react"

import { BenchmarksSite } from "@qdrant/web/pages/benchmarks-site"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Benchmarks (Dec 16 draft) · Qdrant Studio" }

// The new /benchmarks page, a draft for the Dec 16 launch (PMM, 2026-12-14), with its reports at #report/… (2026-12-15). Sticky parts stop under the studio's 48px top bar.
export default function Page() {
  return (
    <div style={{ "--web-sticky-top": "3rem" } as React.CSSProperties}>
      <WebBody />
      <BenchmarksSite />
    </div>
  )
}
