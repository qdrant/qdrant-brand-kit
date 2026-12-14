import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { CopySnippet, type AgentId } from "../lib/copy-snippet"
import { ActionGroup, LinkButton } from "../lib/link-button"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"

export type CtaProps = SectionProps & {
  // centered: a closing statement with room around it. panel: a framed card, heading left and actions right.
  // band: one slim line between sections.
  // command (proposed 2026-11-24, approved by the design lead 2026-12-04): the title as a command at a prompt in a
  // terminal window, with a blinking caret, the description under it and the actions below.
  layout?: "centered" | "panel" | "band" | "command"
  title: string
  description?: string
  primary: Link
  secondary?: Link
  // proposal (Neil, Dec 11 Slack): "Replace 'Agent Skills and MCP' with the 'Give this to your agent' prompt thing from
  // the homepage". The hero's prompt for agents (CopySnippet); in the centered layout it sits above the title like an
  // eyebrow, as in a hero, so the buttons stand alone.
  snippet?: { label?: string; text: string; agents?: AgentId[] }
  // beam (proposal, Neil, Dec 11 Slack): the hero's light around the prompt, so it reads as something to copy.
  beam?: boolean
  // centered: a command to run (an install line), under the buttons as the site's line to copy, small and in mono,
  // never as a button's label (design lead, 2026-12-09).
  command?: string
  // centered: a graphic behind the section inside its rails, cropped by them, with the text and actions aligned left
  // and the section its usual height (design lead, 2026-12-10, Home A's vector globe, large and peeking in at the
  // right). The graphic places itself; it shows from lg, where there's room beside the text.
  visual?: React.ReactNode
}

// A call to action (2026-11-21). Use one centered CTA to close a page, a panel or a band inside it. No glows or
// patterns for now: the library sets layouts and the baseline first, and effects come in a later style stage.
export function Cta({ layout = "centered", title, description, primary, secondary, snippet, beam, command, visual, theme, surface, pattern, cardPattern, framePattern, id, className }: CtaProps) {
  // The large button closes a page (centered, panel, command); a band sits in the page's content, where every button
  // is the medium 36px one (design lead, 2026-12-10).
  const size = layout === "band" ? "default" : "lg"
  const actions = (
    <ActionGroup className={cn("flex flex-wrap gap-3", layout === "centered" && !visual && "justify-center")}>
      <LinkButton href={primary.href} size={size}>
        {primary.label}
      </LinkButton>
      {secondary && (
        <LinkButton href={secondary.href} size={size} variant="secondary">
          {secondary.label}
        </LinkButton>
      )}
    </ActionGroup>
  )

  if (layout === "band") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} framePattern={framePattern} spacing="compact" id={id} className={className}>
        {/* The buttons on the right sit on the text's last line (design lead, 2026-12-10: a button right of text aligns to the bottom). */}
        <div className="web-cells web-bleed flex flex-col gap-6 py-8 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <p className={heading.card}>{title}</p>
            {description && <p className={type.body}>{description}</p>}
          </div>
          {actions}
        </div>
      </Section>
    )
  }

  if (layout === "command") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} framePattern={framePattern} id={id} className={className} innerClassName="flex justify-center">
        <Plate className="flex w-full max-w-4xl flex-col rounded-2xl">
          <div className="flex items-center gap-2 border-b border-(--web-line) px-5 py-3.5">
            {[0, 1, 2].map((i) => (
              <span key={i} aria-hidden className="web-window-dot size-2.5 rounded-full" />
            ))}
            <span className="ml-3 font-mono text-xs text-muted-foreground">qdrant</span>
          </div>
          <div className="flex flex-col gap-10 p-8 md:p-12">
            <div className="flex flex-col gap-4">
              <h2 className={cn(heading.section, "text-balance")}>
                <span aria-hidden className="mr-4 font-mono text-[0.6em] text-(--web-indigo)">
                  &gt;
                </span>
                {title}
                <span aria-hidden className="web-caret ml-2 inline-block h-[0.8em] w-[0.45em] translate-y-[0.08em] bg-foreground" />
              </h2>
              {description && <p className={type.lead}>{description}</p>}
            </div>
            {actions}
          </div>
        </Plate>
      </Section>
    )
  }

  if (layout === "panel") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} framePattern={framePattern} spacing="compact" id={id} className={className}>
        <Plate className="grid gap-8 rounded-2xl p-8 md:p-12 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 className={heading.section}>{title}</h2>
            {description && <p className={type.lead}>{description}</p>}
          </div>
          {actions}
        </Plate>
      </Section>
    )
  }

  if (visual) {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} framePattern={framePattern} frame={<div className="absolute inset-0 hidden lg:block">{visual}</div>} spacing="none" id={id} className={cn("py-26", className)} innerClassName="pointer-events-none">
        {/* The text and actions in the left half at most, clear of the graphic, and 104px above and below at every
            size, inside the rule's 80 to 120px (design lead, 2026-12-10; 80px before). The section's content lets the
            pointer through to the graphic, which can answer it (Home C's Mars lifts its points, design lead,
            2026-12-12); only the text and actions take it. */}
        <div className="pointer-events-auto flex flex-col items-start gap-8 lg:max-w-1/2">
          <h2 className={cn(heading.statement, "max-w-(--web-measure-title) text-balance")}>{title}</h2>
          {description && <p className={cn(type.lead, "max-w-(--web-measure)")}>{description}</p>}
          {actions}
          {command && <CopySnippet text={command} language="shell" className="w-full max-w-sm" />}
        </div>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} framePattern={framePattern} id={id} className={className} innerClassName="flex flex-col items-center gap-8 text-center">
      {/* proposal (Neil, Dec 11 Slack): the prompt for agents reads like an eyebrow, 16px above the title, as in the hero. */}
      {snippet && <div className="-mb-4 flex justify-center">{beam ? <span className="web-beam web-beam--prompt"><CopySnippet label={snippet.label} text={snippet.text} agents={snippet.agents} /></span> : <CopySnippet label={snippet.label} text={snippet.text} agents={snippet.agents} />}</div>}
      <h2 className={cn(heading.statement, "max-w-(--web-measure-title) text-balance")}>{title}</h2>
      {/* Centered, so it grows wider than the reading measure for balance (design lead, 2026-12-01), in characters (web.css). */}
      {description && <p className={cn(type.lead, "max-w-(--web-measure-centered)")}>{description}</p>}
      {actions}
      {command && <CopySnippet text={command} language="shell" className="w-full max-w-sm text-left" />}
    </Section>
  )
}
