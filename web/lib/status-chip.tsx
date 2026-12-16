import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Tone } from "./tone"

// A status as a chip: the product tags' pill (.web-tone-tag) in its color family, led by a dot of it (design lead,
// 2026-12-15). A security advisory's status, on its row in the list and over its title on its own page.
export function StatusChip({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("web-tone-tag inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-0.5 text-sm font-medium", `web-tone-${tone}`, className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-(--tone-fg)" />
      {children}
    </span>
  )
}
