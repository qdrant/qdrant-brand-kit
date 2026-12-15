"use client"

import * as React from "react"

import { PatternLayers } from "../patterns"

// Section titles as cells (design lead, 2026-12-11, Home D, exploring): a page that sets HeaderCells puts every section's
// heading block (SectionHeader, never a page's H1) in a cell across the frame at the top of its section, 64px above the
// text whether or not it has a line or a button and the heading's gap to its content under it (48px, design lead,
// 2026-12-14; 64px before), over the page's LED wall. The section starts at the cell, with no padding above it, and its
// content starts right under the cell (web.css, [data-web-header-cell]; a line at the cell's bottom until 2026-12-14).
const HeaderCellContext = React.createContext<string[] | undefined>(undefined)

export function HeaderCells({ pattern, children }: { pattern?: string[]; children: React.ReactNode }) {
  return <HeaderCellContext.Provider value={pattern}>{children}</HeaderCellContext.Provider>
}

export function HeaderCell({ off, children }: { off?: boolean; children: React.ReactNode }) {
  const pattern = React.useContext(HeaderCellContext)
  if (!pattern || off) return <>{children}</>
  return (
    <div data-web-header-cell className="web-bleed relative pt-16 pb-(--qd-layout-heading-to-content-max)">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <PatternLayers ids={pattern} />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}
