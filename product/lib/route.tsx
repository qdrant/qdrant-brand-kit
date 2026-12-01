"use client"

import * as React from "react"

import type { ClusterTab, Plan, Provider } from "../content/console"

// Where the user is in a product, kept in local state: no URL, no backend. A placement starts the app on any route
// and the side menu, tabs, rows and buttons move between them.
export type ProductRoute =
  // Qdrant Cloud Console
  | { screen: "clusters" }
  | { screen: "cluster"; cluster: string; tab: ClusterTab }
  // `focus` scrolls the form to one of its parts when it opens, for a placement that shows that part. `plan` is the
  // deployment type it opens on (Dedicated Cluster by default).
  | {
      screen: "create-cluster"
      plan?: Plan
      focus?: "type" | "details" | "provider" | "settings"
      provider?: Provider
    }
  | { screen: "scale-cluster"; cluster: string }
  | { screen: "hybrid" }
  | { screen: "serverless-spaces" }
  | { screen: "serverless-space"; space?: string }
  // Qdrant Web UI (a cluster's Cluster UI)
  | { screen: "collections"; cluster?: string }
  | {
      screen: "collection"
      cluster?: string
      collection: string
      point?: number
    }

export type ProductScreen = ProductRoute["screen"]

export const webUiScreens: ProductScreen[] = ["collections", "collection"]
export const isWebUi = (route: ProductRoute) =>
  webUiScreens.includes(route.screen)

type ProductContext = {
  route: ProductRoute
  go: (route: ProductRoute) => void
}

const Context = React.createContext<ProductContext | null>(null)

export function ProductRouter({
  start,
  children,
}: {
  start: ProductRoute
  children: React.ReactNode
}) {
  const [route, go] = React.useState<ProductRoute>(start)
  const value = React.useMemo(() => ({ route, go }), [route])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useProduct() {
  const context = React.useContext(Context)
  if (!context)
    throw new Error(
      "A product screen needs a ProductRouter (product/app.tsx) around it."
    )
  return context
}

// Scrolls a screen's scroll box so the part marked data-anchor={anchor} is at its top. Walks the offsets up to the
// box (which is relative), so it holds inside a zoomed browser window and never scrolls the page itself.
export function scrollToAnchor(root: HTMLElement, anchor: string) {
  const target = root.querySelector<HTMLElement>(`[data-anchor="${anchor}"]`)
  if (!target) return
  let top = 0
  let el: HTMLElement | null = target
  while (el && el !== root && root.contains(el)) {
    top += el.offsetTop
    el = el.offsetParent as HTMLElement | null
  }
  root.scrollTop = Math.max(0, top - 24)
}
