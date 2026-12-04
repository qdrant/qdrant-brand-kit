"use client"

import * as React from "react"
import { Check, Copy, X } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { cn } from "@qdrant/design-system/lib/utils"

// The website's copy button (design lead, 2026-12-02): every piece of code a visitor might run or paste has one, a
// quiet icon button that copies the text exactly and shows a check for two seconds. Code panels and tabs put it at
// the right of their title bar, outside the tabs, or in the code's top-right corner when they have none; one-line
// snippets (CopySnippet) and install commands put it at the line's end. When the browser has no clipboard or refuses
// it, the button shows an x in the error color for two seconds instead, and its title says to select the code. A
// screen reader hears "Copied" or "Couldn't copy" through a live region.
export function CopyButton({
  text,
  label = "Copy",
  title,
  className,
}: {
  text: string
  // What a screen reader hears, "Copy" by default.
  label?: string
  title?: string
  className?: string
}) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const show = (next: "copied" | "failed") => {
    setState(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), 2000)
  }
  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("No clipboard")
      await navigator.clipboard.writeText(text)
      show("copied")
    } catch {
      show("failed")
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={state === "failed" ? "Couldn't copy: select the code to copy it" : title}
        className={cn("shrink-0", className)}
        onClick={copy}
      >
        {state === "copied" ? <Check className="text-(--web-success)" /> : state === "failed" ? <X className="text-destructive" /> : <Copy />}
      </Button>
      <span aria-live="polite" className="sr-only">
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : ""}
      </span>
    </>
  )
}
