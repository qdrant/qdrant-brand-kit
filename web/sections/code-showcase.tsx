"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { Code, languageOf } from "../lib/code"
import { CopyButton } from "../lib/copy-button"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { type } from "../lib/type"
import { tabBarClass, tabClass } from "../lib/tabs"

export type CodeShowcaseProps = SectionProps & {
  header: HeaderProps
  // The same call in each language, one tab each.
  tabs: { label: string; file?: string; code: string }[]
  // What the call returns, beside the code.
  result?: { label?: string; code: string }
  // split: code and result side by side under the heading. aside: the heading on the left, the code on the right.
  layout?: "split" | "aside"
}

// Code beside what it returns (2026-11-21): language tabs over one code panel, and the response next to it, on
// plates in one tray, so a developer sees the call and its result together.
export function CodeShowcase({ header, tabs, result, layout = "split", theme, surface, pattern, cardPattern, id, className }: CodeShowcaseProps) {
  const [active, setActive] = React.useState(0)
  const tab = tabs[active] ?? tabs[0] ?? { label: "", code: "" }

  const panel = (
    <div className={cn("web-tray grid gap-1.5 rounded-[calc(var(--radius-xl)+6px)]", result && layout === "split" && "lg:grid-cols-2")}>
      <figure className="web-plate flex min-w-0 flex-col overflow-hidden rounded-xl">
        {/* The tabs scroll on their own when they don't fit; the file name and the copy button sit outside them, so
            the button stays in view and the tab group holds only tabs. */}
        <div className={cn(tabBarClass, "overflow-visible")}>
          <div role="tablist" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {tabs.map((t, i) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={tabClass(i === active)}
              >
                {t.label}
              </button>
            ))}
          </div>
          {tab.file && <span className="shrink-0 pr-1 font-mono text-xs text-muted-foreground">{tab.file}</span>}
          {/* Copies the open tab's code, at the bar's right (design lead, 2026-12-02). */}
          <CopyButton text={tab.code} label={`Copy ${tab.label} code`} />
        </div>
        <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-foreground">
          <Code code={tab.code} language={languageOf(tab.file) !== "text" ? languageOf(tab.file) : languageOf(tab.label)} />
        </pre>
      </figure>
      {result && (
        <figure className="web-plate flex min-w-0 flex-col overflow-hidden rounded-xl">
          <figcaption className="border-b border-(--web-line) px-4 py-3 font-mono text-xs text-muted-foreground">
            Response
          </figcaption>
          <pre className="flex-1 overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-foreground">
            <Code code={result.code} language="json" />
          </pre>
          {result.label && <p className={cn(type.xsmall, "border-t border-(--web-line) px-4 py-3")}>{result.label}</p>}
        </figure>
      )}
    </div>
  )

  const action = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  if (layout === "aside") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid items-start gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-(--qd-layout-column-gap)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={action} />
        {panel}
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      <SectionHeader layout={action ? "action" : "stacked"} kicker={header.kicker} title={header.title} description={header.description} actions={action} />
      {panel}
    </Section>
  )
}
