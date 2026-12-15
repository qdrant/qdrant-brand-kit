"use client"

import * as React from "react"

import { BenchmarkReportPage, type ReportId } from "./benchmark-report"
import { BenchmarksHubPage } from "./benchmarks-hub"

// The benchmarks page and its reports in one place (proposal, PMM 2026-12-15): the hub, and a report at
// #report/single-node (and #report/opensearch once it's cleared). Only a report's own address or one of the hub's anchors switches pages;
// a report's own contents (#abstract, …) keep it open. On the website each report has its own URL.
const hubAnchors = ["", "#featured", "#log", "#datasets", "#faq"]
// The OpenSearch report is held until it's cleared (PMM 2026-12-15): add "opensearch" back here to open it.
const reportIds: ReportId[] = ["single-node"]

function reportFrom(hash: string): ReportId | null {
  const id = hash.startsWith("#report/") ? hash.slice("#report/".length) : ""
  return reportIds.find((r) => r === id) ?? null
}

export function BenchmarksSite() {
  const [report, setReport] = React.useState<ReportId | null>(null)
  React.useEffect(() => {
    const onHash = (first?: boolean) => {
      const hash = window.location.hash
      setReport((was) => {
        const next =
          reportFrom(hash) ?? (hubAnchors.includes(hash) ? null : was)
        if (!first && was !== next) {
          // A new page starts at its top, or at the hub section it was sent to.
          requestAnimationFrame(() => {
            const target =
              !next && hash ? document.getElementById(hash.slice(1)) : null
            if (target) target.scrollIntoView()
            else window.scrollTo(0, 0)
          })
        }
        return next
      })
    }
    onHash(true)
    const listener = () => onHash()
    window.addEventListener("hashchange", listener)
    return () => window.removeEventListener("hashchange", listener)
  }, [])
  return report ? (
    <BenchmarkReportPage key={report} id={report} />
  ) : (
    <BenchmarksHubPage />
  )
}
