import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { LinkButton } from "../lib/link-button"
import { IconTile } from "../lib/tone"
import { Inline } from "../lib/inline"

export type StepsProps = SectionProps & {
  header: HeaderProps
  // icon (proposal, PMM 2026-12-09): a Lucide icon on the step's tile in place of its number, for stages that explain
  // how something works and aren't a count of things to do (the FPO design registry's icon flow).
  // link (proposal, PMM 2026-12-09): one arrow link under a step's text, for a stage with a story or docs page behind it.
  steps: { label?: string; title?: string; text: string; icon?: string; link?: Link }[]
  // row: steps side by side on a line through their numbers. list: steps down a line, beside the heading. The cells
  // and the pipeline left on 2026-12-03 (design lead).
  layout?: "row" | "list"
}

// Steps in order (2026-11-21), joined by a line through each step's number. Each step has its number on an icon tile (see `number`), an optional title and its text; a label of its own,
// when it has one, is mono in the indigo text role (indigo-400 on dark, 700 on light), which keeps AA at 12px.
export function Steps({ header, steps, layout = "row", theme, surface, pattern, cardPattern, id, className }: StepsProps) {
  // Each step's number on an icon tile, the icons' size (md), in the color families' order like the number tags (01
  // indigo, 02 teal, 03 blue…), instead of a "Step 01" label, on the line in the node's place (design lead,
  // 2026-12-03). A label of its own shows under it only when the step has one.
  const number = (i: number, className?: string) =>
    steps[i]?.icon ? (
      <IconTile name={steps[i]?.icon} className={className} />
    ) : (
      <IconTile number={String(i + 1).padStart(2, "0")} className={className} />
    )
  // The heading's action, a button beside or under the text (2026-11-26).
  const actions = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  if (layout === "list") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid gap-12 lg:grid-cols-2 lg:gap-x-(--web-split-gap)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} className="lg:sticky lg:top-24 lg:self-start" />
        {/* Beside the heading, the steps start level with the title, not the kicker (design lead, 2026-12-03): 34px
            down, the kicker's one line (12px at 150%, 18px) and its 16px gap to the title. The line sits half a tile
            (20px) in, so the number tiles on it start at the column's edge, never past it. */}
        <ol className={cn("ml-5 flex flex-col border-l border-(--web-line)", header.kicker && "lg:mt-[34px]")}>
          {steps.map((s, i) => (
            <li key={i} className="relative flex min-h-20 flex-col gap-2 pt-2 pb-10 pl-11 last:min-h-10 last:pb-0">
              {/* The number's tile on the line where the node was, centered on it and 8px clear of it, the text 24px
                  to its right with its first line level with the tile's middle (design lead, 2026-12-03). A step is
                  at least as tall as its tile, so the next one starts 40px below the tile or the text, whichever
                  ends lower: never less, even after a one-line step (design lead, 2026-12-03). */}
              {number(i, "web-tile-clear absolute top-0 -left-[20.5px]")}
              {s.label && <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{s.label}</span>}
              {s.title && <h3 className={heading.card}>{s.title}</h3>}
              <p className={cn(type.body, "break-words", !s.title && "text-foreground")}><Inline text={s.text} /></p>
            {s.link && <ArrowLink href={s.link.href}>{s.link.label}</ArrowLink>}
            </li>
          ))}
        </ol>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      {/* With the text and its button on the right (split), the steps start 80px under the heading from lg instead of
          48px: the steps' row of icons and lines read as part of the button's column at 48px (design lead, 2026-12-15). */}
      <SectionHeader layout={header.layout} kicker={header.kicker} title={header.title} description={header.description} actions={actions} className={header.layout?.startsWith("split") ? "lg:mb-[calc(var(--qd-spacing-80)-var(--qd-layout-heading-to-content-max))]" : undefined} />
      {/* Four steps two by two at md, four across from lg: four across left about 120px for each text at 768px
          (responsiveness check). */}
      <ol className={cn("grid gap-10 md:gap-0", steps.length === 4 ? "md:grid-cols-2 md:gap-y-14 lg:grid-cols-4 lg:gap-y-0" : "md:grid-cols-3")}>
        {/* One line across the steps, each number's tile 8px clear of it on both sides; each step's text keeps 48px
            clear on its right, so the texts sit 48px apart (design lead, 2026-12-03; 40px from 2026-12-01). */}
        {steps.map((s, i) => (
          <li key={i} className="relative flex flex-col gap-3 border-t border-(--web-line) pt-11 md:pr-12">
            {/* The number's tile on the line where the node was, centered on it and 8px clear of it, the text 24px
                under it (design lead, 2026-12-03). */}
            {number(i, "web-tile-clear absolute -top-[20.5px] left-0")}
            {s.label && <span className="font-mono text-xs text-(--web-indigo-text) uppercase">{s.label}</span>}
            {s.title && <h3 className={heading.card}>{s.title}</h3>}
            <p className={cn(type.body, "break-words", !s.title && "text-foreground")}><Inline text={s.text} /></p>
            {s.link && <ArrowLink href={s.link.href}>{s.link.label}</ArrowLink>}
          </li>
        ))}
      </ol>
    </Section>
  )
}
