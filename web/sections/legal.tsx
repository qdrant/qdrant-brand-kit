import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { ProseBlock } from "../content/listings"
import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"
import { Contents, Prose } from "./article"

export type LegalProps = SectionProps & {
  title: string
  // A line under the title, like the date it took effect, when the page has one.
  updated?: string
  contentsTitle?: string
  // Which headings the contents list: the numbered sections only (2), or their subsections too (3).
  contentsDepth?: 2 | 3
  blocks: ProseBlock[]
}

// A legal page (2026-11-21), laid out like a blog post (design lead, 2026-12-05): the title on the text's left edge
// (2026-12-09; centered until then), then the numbered sections at 18px in a 600px column with the contents on its right, the two together at the center of
// the page, 96px apart; the contents sticky as the reader scrolls from lg, and above the text on smaller screens.
export function Legal({
  title,
  updated,
  contentsTitle = "Contents",
  contentsDepth = 3,
  blocks,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: LegalProps) {
  const entries = blocks.flatMap((b) =>
    b.type === "h2" || (b.type === "h3" && Number(contentsDepth) === 3)
      ? [{ id: b.id, label: b.text, level: b.type === "h2" ? 2 : 3 }]
      : []
  )
  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="compact"
      id={id}
      className={cn("overflow-visible", className)}
    >
      {/* The title starts at the text's left edge, in the text's column, so the page keeps one alignment (design
          lead, 2026-12-09: centered over the left-aligned text until then, from 2026-12-05). The contents sit on the
          right from the title down. */}
      <div className="grid grid-cols-1 items-start gap-y-10 lg:grid-cols-[minmax(0,600px)_16rem] lg:justify-center lg:gap-x-(--qd-spacing-96) lg:gap-y-14">
        <header className="flex flex-col items-start gap-6 lg:col-start-1 lg:row-start-1">
          <h1 className={cn(heading.page, "text-balance")}>{title}</h1>
          {updated && <p className={type.small}>{updated}</p>}
        </header>
        <aside className="min-w-0 lg:sticky lg:top-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto">
          <Contents title={contentsTitle} entries={entries} />
        </aside>
        {/* The text reads like a post's: 18px in a 600px column, filling it instead of stopping at the reading measure. */}
        <div
          className="max-w-[600px] min-w-0 lg:col-start-1 lg:row-start-2"
          style={{ "--web-measure": "none" } as React.CSSProperties}
        >
          <Prose blocks={blocks} size="lead" />
        </div>
      </div>
    </Section>
  )
}
