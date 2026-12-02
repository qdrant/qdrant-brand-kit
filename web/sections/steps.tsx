import { cn } from "@qdrant/design-system/lib/utils"

import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { LinkButton } from "../lib/link-button"
import { Node } from "../lib/node"
import { Plate } from "../lib/plate"

export type StepsProps = SectionProps & {
  header: HeaderProps
  steps: { label?: string; title?: string; text: string }[]
  // row: steps side by side on a line with a node each. list: steps down a line, beside the heading.
  // Proposals (2026-11-24): cells, each step a cell of a hairline grid led by a large mono number; pipeline, each
  // step on a plate, the plates joined by a line through a node, like stages in a deploy pipeline.
  layout?: "row" | "list" | "cells" | "pipeline"
}

// Steps in order (2026-11-21), joined by a line with a node at each step, the same node as where the page's lines
// meet. Each step has a mono label (Step 01), an optional title and its text. The label is indigo, like the large
// numbers (design lead, 2026-12-01), in the indigo text role so it keeps AA at 12px: indigo-400 on dark, 700 on light.
export function Steps({ header, steps, layout = "row", theme, surface, pattern, cardPattern, id, className }: StepsProps) {
  const label = (s: StepsProps["steps"][number], i: number) => s.label ?? `Step ${String(i + 1).padStart(2, "0")}`
  // The heading's action, a button beside or under the text (2026-11-26).
  const actions = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  if (layout === "list") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid gap-12 lg:grid-cols-2 lg:gap-(--qd-layout-column-gap)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} className="lg:sticky lg:top-24 lg:self-start" />
        <ol className="flex flex-col border-l border-(--web-line)">
          {steps.map((s, i) => (
            <li key={i} className="relative flex flex-col gap-2 pb-10 pl-8 last:pb-0">
              <Node solid className="absolute top-1.5 -left-1" />
              <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{label(s, i)}</span>
              {s.title && <h3 className={heading.card}>{s.title}</h3>}
              <p className={cn(type.body, !s.title && "text-foreground")}>{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>
    )
  }

  const cols = steps.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"

  if (layout === "cells") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} layout="split" />
        <ol className={cn("web-grid grid-cols-1", cols)}>
          {steps.map((s, i) => (
            <li key={i} className="flex flex-col gap-3 px-6 pt-8 pb-10">
              {/* In the indigo of every large number on the site, --web-number (design lead, 2026-12-01). */}
              <span className="font-mono text-6xl tracking-tight text-(--web-number) tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              {/* The big number is the step's label; a label of its own shows only when the step has one (2026-11-26). */}
              {s.label && <span className="mt-6 font-mono text-xs text-(--web-indigo-text) uppercase">{s.label}</span>}
              {s.title && <h3 className={heading.card}>{s.title}</h3>}
              <p className={cn(type.body, !s.title && "text-foreground")}>{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>
    )
  }

  if (layout === "pipeline") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} align="center" className="mx-auto" />
        <ol className={cn("grid gap-10 md:gap-12", cols)}>
          {steps.map((s, i) => (
            <li key={i} className="relative flex">
              {/* Every node between the plates filled, like the first one, with 4px clear of the line on each side
                  (design lead, 2026-12-01). */}
              {i < steps.length - 1 && (
                <span aria-hidden className="absolute top-1/2 -right-12 hidden w-12 items-center gap-1 md:flex">
                  <span className="h-px flex-1 bg-(--web-line-strong)" />
                  <Node solid active className="mx-auto" />
                  <span className="h-px flex-1 bg-(--web-line-strong)" />
                </span>
              )}
              <Plate as="div" className="flex flex-1 flex-col gap-3 rounded-xl p-6">
                {/* The label alone: no 1/3 count beside it (design lead, 2026-12-01). */}
                <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{label(s, i)}</span>
                {s.title && <h3 className={heading.card}>{s.title}</h3>}
                <p className={cn(type.body, !s.title && "text-foreground")}>{s.text}</p>
              </Plate>
            </li>
          ))}
        </ol>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} />
      <ol className={cn("grid gap-10 md:gap-(--web-card-gap)", steps.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3")}>
        {/* The lines keep the 16px card gap; each step's text keeps 24px clear on its right, so the texts sit 40px
            apart (design lead, 2026-12-01). The padding sits under the line, which runs the step's full width. */}
        {steps.map((s, i) => (
          <li key={i} className="relative flex flex-col gap-3 border-t border-(--web-line) pt-8 md:pr-6">
            <Node solid className="absolute -top-[4.5px] left-0" />
            <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{label(s, i)}</span>
            {s.title && <h3 className={heading.card}>{s.title}</h3>}
            <p className={cn(type.body, !s.title && "text-foreground")}>{s.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
