"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { cn } from "@qdrant/design-system/lib/utils"

// The website's copy button (design lead, 2026-12-02): every piece of code a visitor might run or paste has one, a
// quiet icon button that copies the text exactly and shows a check for two seconds. Code panels and tabs put it at
// the right of their title bar, or in the code's top-right corner when they have none; one-line snippets
// (CopySnippet) and install commands put it at the line's end.
export function CopyButton({
  text,
  label = "Copy",
  title,
  className,
}: {
  text: string
  // What a screen reader hears, "Copy code" by default.
  label?: string
  title?: string
  className?: string
}) {
  const [copied, setCopied] = React.useState(false)
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? "Copied" : label}
      title={title}
      className={cn("shrink-0", className)}
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        })
      }}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  )
}
