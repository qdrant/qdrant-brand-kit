"use client"

import * as React from "react"

import { Node } from "./node"

// The status page's link (Footer's status, design lead, 2026-12-12): Qdrant's live status, read once when the page
// loads from the status page's public feed (status.qdrant.io is a Better Stack page; index.json's aggregate_state,
// readable from any site). Its label and hexagon follow the state: "All systems normal" in teal (the design lead's
// label), and for the others the status page's own words, "Degraded" in orange, "Downtime" in the error red and "Under
// maintenance" in blue. Until the feed answers, or if it can't be read, it shows the normal label, as the page did
// before it was live. The hexagon pulses very lightly every 6 seconds (.web-status-pulse in styles/web.css).

const FEED = "https://status.qdrant.io/index.json"

const STATES = {
  operational: { label: "All systems normal", color: "var(--web-tone-teal-fg)" },
  degraded: { label: "Degraded", color: "var(--web-tone-orange-fg)" },
  downtime: { label: "Downtime", color: "var(--web-tone-error-fg)" },
  maintenance: { label: "Under maintenance", color: "var(--web-tone-blue-fg)" },
} as const
type State = keyof typeof STATES

export function StatusLink({ href }: { href: string }) {
  const [state, setState] = React.useState<State>("operational")
  React.useEffect(() => {
    const abort = new AbortController()
    fetch(FEED, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { data?: { attributes?: { aggregate_state?: string } } } | null) => {
        const live = d?.data?.attributes?.aggregate_state
        if (live && live in STATES) setState(live as State)
      })
      .catch(() => {})
    return () => abort.abort()
  }, [])
  const { label, color } = STATES[state]
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
      style={{ "--web-status": color } as React.CSSProperties}
    >
      <span className="web-status-pulse relative grid place-items-center">
        <Node color={color} />
      </span>
      <span aria-live="polite">{label}</span>
    </a>
  )
}
