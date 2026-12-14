"use client"

import * as React from "react"

import { PatternLayers } from "../patterns"

// Section titles as cells (design lead, 2026-12-11, Home D, exploring): a page that sets HeaderCells puts every section's
// heading block (SectionHeader, never a page's H1) in a cell from rail to rail at the top of its section, 64px above and
// under the text whether or not it has a line or a button, over the page's LED wall, and a line at its bottom. The
// section starts at the cell, with no padding above it, and its content starts 64px under the cell's line, or on it
// when the content is a hairline grid, which shares the line (web.css, [data-web-header-cell]).
const HeaderCellContext = React.createContext<string[] | undefined>(undefined)

export function HeaderCells({ pattern, children }: { pattern?: string[]; children: React.ReactNode }) {
  return <HeaderCellContext.Provider value={pattern}>{children}</HeaderCellContext.Provider>
}

export function HeaderCell({ off, children }: { off?: boolean; children: React.ReactNode }) {
  const pattern = React.useContext(HeaderCellContext)
  if (!pattern || off) return <>{children}</>
  return (
    <div data-web-header-cell className="web-bleed relative py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <PatternLayers ids={pattern} />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}
