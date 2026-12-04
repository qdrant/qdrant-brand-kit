import { cn } from "@qdrant/design-system/lib/utils"

import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { LinkButton } from "../lib/link-button"
import { LinkNode } from "../lib/node"
import { Plate } from "../lib/plate"
import { IconTile, toneAt } from "../lib/tone"

export type StepsProps = SectionProps & {
  header: HeaderProps
  steps: { label?: string; title?: string; text: string }[]
  // row: steps side by side on a line with a node each. list: steps down a line, beside the heading. cells, each step
  // a cell of a hairline grid led by a large mono number; pipeline, each step on a plate, the plates joined by a line
  // through a node, like stages in a deploy pipeline (proposed 2026-11-24, kept by the design lead 2026-12-02).
  layout?: "row" | "list" | "cells" | "pipeline"
}

// Steps in order (2026-11-21), joined by a line with a node at each step, the same node as where the page's lines
// meet. Each step has its number on an icon tile (see `number`), an optional title and its text; a label of its own,
// when it has one, is mono in the indigo text role (indigo-400 on dark, 700 on light), which keeps AA at 12px.
export function Steps({ header, steps, layout = "row", theme, surface, pattern, cardPattern, id, className }: StepsProps) {
  // Each step's number on an icon tile, the icons' size (md), in the color families' order like the number tags (01
  // indigo, 02 teal, 03 blue…), instead of a "Step 01" label: in the pipeline first, then the row and the list,
  // where it sits on the line in the node's place (design lead, 2026-12-03). A label of its own shows under it only when the step has one. The cells keep their
  // large numbers.
  const number = (i: number, className?: string) => (
    <IconTile number={String(i + 1).padStart(2, "0")} tone={toneAt(i)} className={className} />
  )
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
        {/* Beside the heading, the steps start level with the title, not the kicker (design lead, 2026-12-03): 34px
            down, the kicker's one line (12px at 150%, 18px) and its 16px gap to the title. The line sits half a tile
            (20px) in, so the number tiles on it start at the column's edge, never past it. */}
        <ol className={cn("ml-5 flex flex-col border-l border-(--web-line)", header.kicker && "lg:mt-[34px]")}>
          {steps.map((s, i) => (
            <li key={i} className="relative flex flex-col gap-2 pt-2 pb-10 pl-11 last:pb-0">
              {/* The number's tile on the line where the node was, centered on it and 8px clear of it, the text 24px
                  to its right with its first line level with the tile's middle (design lead, 2026-12-03). */}
              {number(i, "web-tile-clear absolute top-0 -left-[20.5px]")}
              {s.label && <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{s.label}</span>}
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
              {/* Every node between the plates filled, like the first one, clear of its line (LinkNode, design lead,
                  2026-12-01). */}
              {i < steps.length - 1 && <LinkNode className="absolute top-1/2 -right-12 hidden w-12 md:flex" />}
              <Plate as="div" className="flex flex-1 flex-col gap-3 rounded-xl p-6">
                {number(i, "mb-3")}
                {s.label && <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{s.label}</span>}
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
      <ol className={cn("grid gap-10 md:gap-0", steps.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3")}>
        {/* One line across the steps, each number's tile 8px clear of it on both sides; each step's text keeps 40px
            clear on its right, so the texts sit 40px apart (design lead, 2026-12-01). */}
        {steps.map((s, i) => (
          <li key={i} className="relative flex flex-col gap-3 border-t border-(--web-line) pt-11 md:pr-10">
            {/* The number's tile on the line where the node was, centered on it and 8px clear of it, the text 24px
                under it (design lead, 2026-12-03). */}
            {number(i, "web-tile-clear absolute -top-[20.5px] left-0")}
            {s.label && <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{s.label}</span>}
            {s.title && <h3 className={heading.card}>{s.title}</h3>}
            <p className={cn(type.body, !s.title && "text-foreground")}>{s.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
