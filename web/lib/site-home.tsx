"use client"

import * as React from "react"

// Where the logo links: the site's home, "/" on qdrant.tech. The studio sets it to the website's Home page in its
// Pages tab, and to nothing in its previews, so the logo never opens the studio's own home (design lead, 2026-12-01).
const SiteHome = React.createContext("/")

export function SiteHomeProvider({ href, children }: { href: string; children: React.ReactNode }) {
  return <SiteHome.Provider value={href}>{children}</SiteHome.Provider>
}

export function useSiteHome() {
  return React.useContext(SiteHome)
}
