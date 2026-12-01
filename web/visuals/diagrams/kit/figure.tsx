"use client"

import type * as React from "react"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@qdrant/design-system/components/ui/toggle-group"
import { cn } from "@qdrant/design-system/lib/utils"

// The frame of an interactive diagram (proposal, 2026-11-30), the pattern about 110 of qdrant.tech's 180 article and docs
// figures share: a row of controls above (one choice of a few: a mode, a step, a setting), the drawing, and a status
// line under it that says in words what the drawing shows, read out to screen readers and reserving its lines so the
// page never jumps. A title and caption are optional. The drawing (a SceneCanvas in a DiagramFrame, usually) is the
// children; it takes role="img" and its label from `label`.

export type FigureChoice = { value: string; label: string }

export function DiagramFigure({
  label,
  title,
  choices,
  value,
  onChange,
  controls,
  status,
  statusLines = 2,
  caption,
  className,
  children,
}: {
  label: string
  title?: string
  choices?: FigureChoice[]
  value?: string
  onChange?: (value: string) => void
  // More controls beside the choices: a switch, a replay button.
  controls?: React.ReactNode
  status?: React.ReactNode
  statusLines?: 1 | 2 | 3
  caption?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={cn("flex w-fit max-w-full flex-col gap-3", className)}>
      {title && (
        <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
          {title}
        </p>
      )}
      {(choices || controls) && (
        <div className="flex flex-wrap items-center gap-3">
          {choices && (
            <ToggleGroup
              aria-label={`${label}: choose`}
              variant="outline"
              size="sm"
              value={value ? [value] : []}
              onValueChange={(next: unknown[]) => {
                const v = next[0]
                if (typeof v === "string") onChange?.(v)
              }}
            >
              {choices.map((c) => (
                <ToggleGroupItem
                  key={c.value}
                  value={c.value}
                  className="font-mono text-xs uppercase"
                >
                  {c.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {controls}
        </div>
      )}
      <div role="img" aria-label={label}>
        {children}
      </div>
      {status !== undefined && (
        <p
          aria-live="polite"
          className="max-w-[60ch] text-sm text-muted-foreground"
          style={{ minHeight: `calc(${statusLines} * 1.5em)` }}
        >
          {status}
        </p>
      )}
      {caption && (
        <figcaption className="text-xs text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
