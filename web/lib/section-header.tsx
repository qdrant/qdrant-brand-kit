import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { Inline } from "./inline"
import { ActionGroup } from "./link-button"
import { heading, type } from "./type"
import { Cube } from "./node"
import { HeaderCell } from "./header-cell"

// A hyphenated word in a title never breaks at its hyphen (design lead, 2026-12-05): "High-" alone at a line's end reads
// as a broken word, so "High-Performance" wraps as one word.
function whole(title: React.ReactNode): React.ReactNode {
  if (typeof title !== "string" || !/\S-\S/.test(title)) return title
  return title.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  )
}

// The heading block that opens most sections (2026-11-21): an optional kicker in mono capitals, the title, a
// line or two of text, and actions.
// - stacked: one column, left-aligned or centered.
// - split: the title on the left, the text and actions on the right, from lg.
// - action: the title and text on the left, one action pinned to the right on the same line, from md.
export function SectionHeader({
  kicker,
  title,
  description,
  actions,
  align = "left",
  layout = "stacked",
  as: Heading = "h2",
  cell = true,
  superHeading = false,
  size = "lead",
  className: classNameProp,
}: {
  kicker?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  align?: "left" | "center"
  // "action-top" and "split-top" (proposals, PMM, Meina, 2026-12-10): the action or the text level with the title's top, not its last line
  layout?: "stacked" | "split" | "split-top" | "action" | "action-top"
  as?: "h1" | "h2" | "h3"
  // cell: on a page with HeaderCells, the block in its title cell (lib/header-cell.tsx); false for a heading that isn't
  // a section's title (a single feature row's). A page's H1 never is one.
  cell?: boolean
  // superHeading: a heading over content made of headed blocks (the feature rows, each with its own heading), 128px
  // above it, the sections' gap, instead of 48px, so the headings under it read as its children (web.css,
  // .web-super-heading; design lead, 2026-12-14).
  superHeading?: boolean
  // The description's size: the 18px lead by default, or the 16px body (the page header's split layout, design lead,
  // 2026-12-15).
  size?: "lead" | "body"
  className?: string
}) {
  const className = cn(superHeading && "web-super-heading", classNameProp)
  const titleClass = cn(Heading === "h1" ? heading.page : heading.section, "text-balance")
  // A left-aligned heading block is one box as wide as its text's reading measure (design lead, 2026-12-01): the
  // kicker, title and description wrap at the same edge. The box sets the lead's 18px so its 52ch is the description's
  // own measure. A page's H1 (a hero) keeps its layout's width: at 56px the measure would break it into three or four
  // lines. A centered block grows wider for balance instead, still counted in characters (web.css): the title up to
  // about 45 at its own size, the text up to about 77.
  const centered = align === "center"
  // A heading with no text beside or under it (only a kicker, or an action) takes more width (design lead,
  // 2026-12-05): there's no lead to keep in step with, so the title wraps at its own measure, about 45 characters at
  // its size (--web-measure-title, the centered title's), and a split header without its text on the right becomes
  // the action layout, the title on the left and the action pinned right, instead of half the width.
  const wide = !description && Heading !== "h1" && !centered
  const shape = wide && layout === "split" ? "action" : layout
  const box = Heading === "h1" || centered ? undefined : wide ? "min-w-0" : "max-w-(--web-measure) text-(length:--qd-font-size-18)"
  const titleWidth = wide && "max-w-(--web-measure-title)"
  // The kicker starts with the brandmark's cube (Cube, design lead, 2026-12-03; the lines' hexagon node until then),
  // centered on the kicker's first line, however many lines it takes (design lead, 2026-11-24).
  const kickerEl = kicker ? (
    <p className={cn(type.kicker, "flex items-start gap-2.5")}>
      <span className="flex h-[1lh] shrink-0 items-center">
        <Cube />
      </span>
      {kicker}
    </p>
  ) : null
  // "\n" inside a paragraph starts a new line (2026-12-11).
  const leadClass = cn(size === "body" ? type.body : type.lead, "text-pretty", centered && "mx-auto max-w-(--web-measure-centered)", typeof description === "string" && description.includes("\n") && "whitespace-pre-line")
  // A string can mark `code`, **bold** and [links](href) (2026-12-02), and hold more than one paragraph, a blank line
  // between them, each its own paragraph 16px apart (the review, 2026-12-09: until then they ran together).
  const paragraphs = typeof description === "string" ? description.split("\n\n") : null
  const descriptionEl = !description ? null : paragraphs && paragraphs.length > 1 ? (
    <div className="flex flex-col gap-4">
      {paragraphs.map((para) => (
        <p key={para} className={leadClass}>
          <Inline text={para} />
        </p>
      ))}
    </div>
  ) : (
    <p className={leadClass}>{typeof description === "string" ? <Inline text={description} /> : description}</p>
  )

  let el: React.ReactNode
  if (shape === "split" || shape === "split-top") {
    el = (
      <div className={cn("grid gap-6 lg:grid-cols-2 lg:gap-x-(--web-split-gap)", className)}>
        <div className="flex flex-col gap-4">
          {kickerEl}
          <Heading className={titleClass}>{whole(title)}</Heading>
        </div>
        <div className={cn("flex flex-col gap-6", shape === "split-top" ? "justify-start" : "justify-end")}>
          {descriptionEl}
          {actions && <ActionGroup className="flex flex-wrap gap-3">{actions}</ActionGroup>}
        </div>
      </div>
    )
  } else if (shape === "action" || shape === "action-top") {
    el = (
      <div className={cn("flex flex-col gap-6 md:flex-row md:justify-between", shape === "action-top" ? "md:items-start" : "md:items-end", className)}>
        <div className={cn("flex flex-col gap-4", box ?? "max-w-2xl", wide && "md:flex-1")}>
          {kickerEl}
          <Heading className={cn(titleClass, titleWidth)}>{whole(title)}</Heading>
          {descriptionEl}
        </div>
        {actions && <ActionGroup className="flex shrink-0 flex-wrap gap-3">{actions}</ActionGroup>}
      </div>
    )
  } else {
    el = (
      <div
        className={cn(
          "flex flex-col gap-4",
          box,
          centered ? "items-center text-center" : "items-start",
          className
        )}
      >
        {kickerEl}
        <Heading className={cn(titleClass, (centered || wide) && "max-w-(--web-measure-title)")}>{whole(title)}</Heading>
        {descriptionEl}
        {actions && (
          <ActionGroup className={cn("mt-4 flex flex-wrap gap-3", centered && "justify-center")}>{actions}</ActionGroup>
        )}
      </div>
    )
  }

  return <HeaderCell off={!cell || Heading === "h1"}>{el}</HeaderCell>
}
