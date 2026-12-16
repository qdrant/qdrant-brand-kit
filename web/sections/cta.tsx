import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { CopySnippet, type AgentId } from "../lib/copy-snippet"
import { ActionGroup, LinkButton } from "../lib/link-button"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"
import { DustPlanet } from "../visuals/dust-planet"

export type CtaProps = SectionProps & {
  // closing (the default): the home's closing call to action, every page's since 2026-12-14 (design lead; a centered
  // statement until then): the text and actions on the left, in the left half at most, and a graphic on the right.
  // panel: a framed card, heading left and actions right. band: one slim card between sections.
  // command (proposed 2026-11-24, approved by the design lead 2026-12-04): the title as a command at a prompt in a
  // terminal window, with a blinking caret, the description under it and the actions below.
  layout?: "closing" | "panel" | "band" | "command"
  title: string
  description?: string
  primary: Link
  secondary?: Link
  // proposal (Head of Growth, 2026-12-11): the hero's prompt for agents (CopySnippet), in place of a link to Agent Skills and MCP;
  // in the closing layout it sits above the title like an eyebrow, as in a hero, so the buttons stand alone.
  snippet?: { label?: string; text: string; agents?: AgentId[] }
  // beam (proposal, Head of Growth, 2026-12-11): the hero's light around the prompt, so it reads as something to copy.
  beam?: boolean
  // closing: a command to run (an install line), under the buttons as the site's line to copy, small and in mono,
  // never as a button's label (design lead, 2026-12-09).
  command?: string
  // closing: the graphic behind the section, on the right, inside its frame (the container and --web-rail-gap on each
  // side); it places itself, and shows from lg, where there's room beside the text. Left out, it's the dust planet
  // (CtaPlanet, below). null for none (a landing page's minimal footer).
  visual?: React.ReactNode
  // closing: what sits behind it. planet (the default): the dust planet on the right (or the page's visual). dust: the
  // secondary version, the dust pattern the hero had (the vector flow in dust, flow-wave-long-dust) across the whole
  // section instead, with no graphic, and the text and actions centered (design lead, 2026-12-15). A pattern the page
  // passes takes its place.
  backdrop?: "planet" | "dust"
}

// The closing call to action's graphic unless a page gives its own: the dust planet (visuals/dust-planet), Home E's,
// so the page closes in the galaxy and stars of the rest of it (design lead, 2026-12-15; Home A's polygon vector globe,
// whole, from 2026-12-14). In the right corner: the sphere about 390px across, its ring running past the rails' right
// side, in a 1000px by 700px box, its center 39px under the section's middle height and 167px inside the rails' right
// side (40px further left than Home E's, design lead, 2026-12-15). It's cropped at the screen's sides and the section's
// top and bottom, never at the rails (web.css, .web-cta-full).
function CtaPlanet() {
  return <DustPlanet className="absolute top-[calc(50%+39px)] right-0 h-[700px] w-[1000px] max-w-none translate-x-[333px] -translate-y-1/2" />
}

// A call to action (2026-11-21). Use one closing CTA to close a page, right before the footer, and a panel or a band
// inside it.
export function Cta({ layout = "closing", title, description, primary, secondary, snippet, beam, command, visual, backdrop = "planet", theme, surface, pattern, cardPattern, framePattern, id, className }: CtaProps) {
  // The large button closes a page (closing, panel, command); a band sits in the page's content, where every button
  // is the medium 36px one (design lead, 2026-12-10).
  const size = layout === "band" ? "default" : "lg"
  const actions = (
    <ActionGroup className="flex flex-wrap gap-3">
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
        {/* On a card (a row between two hairlines until 2026-12-14). The buttons on the right sit on the text's last line
            (design lead, 2026-12-10: a button right of text aligns to the bottom). */}
        <Plate className="flex flex-col gap-6 rounded-xl p-8 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <p className={heading.card}>{title}</p>
            {description && <p className={type.body}>{description}</p>}
          </div>
          {actions}
        </Plate>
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

  // closing: the home's (design lead, 2026-12-14).
  const dust = backdrop === "dust"
  const graphic = dust ? null : visual === undefined ? <CtaPlanet /> : visual
  const layers = dust ? (pattern ?? ["flow-wave-long-dust"]) : pattern
  const prompt = snippet && <CopySnippet label={snippet.label} text={snippet.text} agents={snippet.agents} />
  return (
    <Section data-web-stars="" theme={theme} surface={surface} pattern={layers} cardPattern={cardPattern} framePattern={framePattern} frame={graphic ? <div className="absolute inset-0 hidden lg:block">{graphic}</div> : undefined} spacing="none" id={id} className={cn("web-cta-visual py-26", !dust && visual === undefined && "web-cta-full", className)} innerClassName="pointer-events-none">
      {/* The text and actions in the left half at most, clear of the graphic, and 104px above and below at every size
          (design lead, 2026-12-10), the footer's cards right under it (web.css, .web-cta-visual + .web-footer). The
          section's content lets the pointer through to the graphic, which can answer it (Home C's Mars lifts its
          points, design lead, 2026-12-12); only the text and actions take it. */}
      {/* With the dust backdrop there's no graphic beside them, so they're centered (design lead, 2026-12-15). */}
      <div className={cn("pointer-events-auto flex flex-col gap-8", dust ? "mx-auto items-center text-center" : "items-start lg:max-w-1/2")}>
        {/* proposal (Head of Growth, 2026-12-11): the prompt for agents reads like an eyebrow, 16px above the title, as in the hero. */}
        {prompt && <div className="-mb-4 flex">{beam ? <span className="web-beam web-beam--prompt">{prompt}</span> : prompt}</div>}
        <h2 className={cn(heading.statement, "max-w-(--web-measure-title) text-balance")}>{title}</h2>
        {description && <p className={cn(type.lead, "max-w-(--web-measure)")}>{description}</p>}
        {dust ? <div className="flex justify-center">{actions}</div> : actions}
        {command && <CopySnippet text={command} language="shell" className="w-full max-w-sm" />}
      </div>
    </Section>
  )
}
