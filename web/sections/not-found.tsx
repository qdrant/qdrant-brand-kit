import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ActionGroup, LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"
import { Dust404 } from "../visuals/dust-404"

export type NotFoundProps = SectionProps & {
  // The code, drawn in dust.
  code?: string
  // How to fly the ship, under the code.
  hint?: string
  title: string
  // A help line: text and links in order.
  help?: (string | Link)[]
  primary?: Link
  secondary?: Link
}

// The 404 page (2026-11-21): the code, what happened, where to look instead, and two ways out. It fills most of the
// screen. The code is drawn in the dust pattern, with a starship that follows the pointer through it
// (visuals/dust-404.tsx; design lead, 2026-12-16, "Fly through" of five games; a big "404" in mono before), and the
// page's stars show behind the whole section (data-web-stars), so the page is in space from top to bottom. The help
// line is 16px and the title a section heading's size, under the code, which spans up to 1024px of the content
// container (design lead, 2026-12-16; the lead size, the page heading's size and the 800px narrow column before).
export function NotFound({ code = "404", hint, title, help, primary, secondary, theme, surface, pattern, cardPattern, id, className }: NotFoundProps) {
  return (
    <Section
      data-web-stars=""
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      width="content"
      id={id}
      className={cn("grid min-h-[70vh] place-items-center", className)}
      innerClassName="flex flex-col items-center gap-8 text-center"
    >
      <Dust404 code={code} hint={hint} className="max-w-5xl" />
      <div className="flex flex-col items-center gap-4">
        <h1 className={cn(heading.section, "max-w-2xl text-balance")}>{title}</h1>
        {help && help.length > 0 && (
          <p className={cn(type.body, "max-w-xl text-pretty")}>
            {help.map((part, i) =>
              typeof part === "string" ? (
                <React.Fragment key={i}>{part}</React.Fragment>
              ) : (
                <a key={i} href={part.href} className="web-link underline underline-offset-4">
                  {part.label}
                </a>
              )
            )}
          </p>
        )}
      </div>
      {(primary || secondary) && (
        <ActionGroup className="flex flex-wrap justify-center gap-3">
          {primary && (
            <LinkButton href={primary.href} size="lg">
              {primary.label}
            </LinkButton>
          )}
          {secondary && (
            <LinkButton href={secondary.href} size="lg" variant="secondary">
              {secondary.label}
            </LinkButton>
          )}
        </ActionGroup>
      )}
    </Section>
  )
}
