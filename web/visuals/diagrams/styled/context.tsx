"use client"

import * as React from "react"

import { getDiagramStyle, tones, type DiagramStyle, type Tone } from "@qdrant/diagrams/kit"

// A diagram style for a whole page (marketing designer, 2026-12-01, exploring): the studio's Diagrams (Kit, Articles) opens
// the home page with one style applied to every graphic, to judge a style on a real page. Nothing on the website sets
// it: without a provider every graphic is the one the page has today (home.tsx).

export type PageDiagramStyle = { style: DiagramStyle; tone: Tone }

const Context = React.createContext<PageDiagramStyle | null>(null)

export const usePageDiagramStyle = () => React.useContext(Context)

// id: a style's id (kit/styles.ts); tone: a family, or the style's own when it's missing or unknown.
export function DiagramStyleProvider({
  id,
  tone,
  children,
}: {
  id?: string | null
  tone?: string | null
  children: React.ReactNode
}) {
  const style = id ? getDiagramStyle(id) : undefined
  const value = React.useMemo<PageDiagramStyle | null>(
    () => (style ? { style, tone: tones.includes(tone as Tone) ? (tone as Tone) : style.tone } : null),
    [style, tone]
  )
  return <Context.Provider value={value}>{children}</Context.Provider>
}
