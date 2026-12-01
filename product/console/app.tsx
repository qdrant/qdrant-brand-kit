"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { useHug } from "../lib/hug"
import { type ProductRoute, scrollToAnchor, useProduct } from "../lib/route"
import { ClusterScreen } from "./cluster"
import { ClustersScreen } from "./clusters"
import { CreateClusterScreen } from "./create-cluster"
import { HybridEnvironmentScreen } from "./hybrid"
import { ScaleClusterScreen } from "./scale-cluster"
import { ConsoleShell } from "./shell"
import { SpaceScreen, SpacesScreen } from "./serverless"

// The Qdrant Cloud Console: the shell around whichever screen the route names. `scroll` lets the screen scroll
// inside the app (the studio); without it the app is cut at its frame's bottom, as a placement on a page shows it,
// so the page's own scroll is never caught. The box is relative so dialogs open over the screen, inside the app.

function Screen({ route }: { route: ProductRoute }) {
  switch (route.screen) {
    case "clusters":
      return <ClustersScreen />
    case "cluster":
      return <ClusterScreen cluster={route.cluster} tab={route.tab} />
    case "create-cluster":
      return <CreateClusterScreen />
    case "scale-cluster":
      return <ScaleClusterScreen cluster={route.cluster} />
    case "hybrid":
      return <HybridEnvironmentScreen />
    case "serverless-spaces":
      return <SpacesScreen />
    case "serverless-space":
      return <SpaceScreen space={route.space} />
    default:
      return null
  }
}

const keyOf = (route: ProductRoute) => JSON.stringify(route)

export function ConsoleApp({ scroll }: { scroll?: boolean }) {
  const { route } = useProduct()
  const box = React.useRef<HTMLDivElement>(null)
  // A new screen opens at its top, or at the part its route asks for.
  React.useLayoutEffect(() => {
    const root = box.current
    if (!root) return
    if (route.screen === "create-cluster" && route.focus)
      scrollToAnchor(root, route.focus)
    else root.scrollTop = 0
  }, [route])
  useHug(box, !scroll, keyOf(route))
  return (
    <ConsoleShell
      menu={
        route.screen !== "create-cluster" && route.screen !== "scale-cluster"
      }
    >
      <div
        ref={box}
        className={cn(
          "relative min-h-0 flex-1",
          scroll ? "overflow-y-auto" : "overflow-hidden"
        )}
      >
        <Screen
          key={route.screen === "cluster" ? route.cluster : keyOf(route)}
          route={route}
        />
      </div>
    </ConsoleShell>
  )
}
