"use client"

import * as React from "react"

import { SelectContent as BaseSelectContent } from "@qdrant/design-system/components/ui/select"
import { cn } from "@qdrant/design-system/lib/utils"

// A product screen's popups render inside the product, not on <body>, so they keep its theme and
// data-context="product" (a page around it can be light or marketing). ProductApp and ProductPart host them in their
// root; a container that scales the app (a browser window, a card) wraps it in PortalHost, an unscaled layer over
// it, so a popup opens at the page's scale right beside its control. Screens import SelectContent from here.

export const PortalContext = React.createContext<HTMLElement | null>(null)

export function SelectContent(
  props: React.ComponentProps<typeof BaseSelectContent>
) {
  const container = React.useContext(PortalContext)
  // Under the trigger, not over it: Base UI's align-with-trigger mode reads the trigger's scale and lands off in a
  // scaled browser window.
  return (
    <BaseSelectContent
      container={container ?? undefined}
      alignItemWithTrigger={false}
      {...props}
    />
  )
}

// An unscaled layer for popups, over the box it's in (which must be positioned), and the context that sends them there.
export function PortalHost({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const [host, setHost] = React.useState<HTMLDivElement | null>(null)
  return (
    <PortalContext.Provider value={host}>
      {children}
      <div
        ref={setHost}
        data-context="product"
        className={cn(
          "pointer-events-none absolute inset-0 z-20 [&>*]:pointer-events-auto",
          className
        )}
      />
    </PortalContext.Provider>
  )
}
