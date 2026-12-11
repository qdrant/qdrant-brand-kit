"use client"

import * as React from "react"

// Whether the visitor prefers reduced motion, kept in step with the setting. Still (true) on the server, so nothing
// moves before the page knows.
const QUERY = "(prefers-reduced-motion: reduce)"
const subscribe = (on: () => void) => {
  const q = window.matchMedia(QUERY)
  q.addEventListener("change", on)
  return () => q.removeEventListener("change", on)
}

export function useReducedMotion() {
  return React.useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true)
}
