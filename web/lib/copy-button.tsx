"use client"

import * as React from "react"
import { Check, Copy, X } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { cn } from "@qdrant/design-system/lib/utils"

// The website's copy button (design lead, 2026-12-02): every piece of code a visitor might run or paste has one, a
// quiet icon button that copies the text exactly and shows a check for two seconds. Code panels and tabs put it at
// the right of their title bar, outside the tabs, or in the code's top-right corner when they have none; one-line
// snippets (CopySnippet) and install commands put it at the line's end. When the browser refuses the clipboard (a page
// in a frame without clipboard access, like the studio's previews until 2026-12-05), it copies through a hidden text
// field instead, so a click shows the check (design lead, 2026-12-05). Only when both fail does the button show an x
// in the error color for two seconds, its title saying to select the code. A screen reader hears "Copied" or
// "Couldn't copy" through a live region.
// The older way to copy, for when the Clipboard API is refused: select the text in a hidden field and copy it. The
// field takes focus to be selected, so focus goes back to where it was (the button) once it's removed, and a
// keyboard user stays in place (the review, 2026-12-09).
function copyThroughField(text: string) {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const field = document.createElement("textarea")
  field.value = text
  field.setAttribute("readonly", "")
  field.style.position = "fixed"
  field.style.opacity = "0"
  document.body.append(field)
  field.select()
  field.setSelectionRange(0, text.length)
  try {
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    field.remove()
    focused?.focus({ preventScroll: true })
  }
}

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
      show(copyThroughField(text) ? "copied" : "failed")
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
