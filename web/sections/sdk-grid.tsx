"use client"

import * as React from "react"

import { BrandMark } from "@qdrant/diagrams/brandmark"

import type { Sdk } from "../content/platform"
import { ArrowLink } from "../lib/arrow-link"
import { CopySnippet } from "../lib/copy-snippet"
import { LinkButton } from "../lib/link-button"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading } from "../lib/type"
import { tabBarClass, tabClass } from "../lib/tabs"

export type SdkGridProps = SectionProps & {
  header: HeaderProps
  items: Sdk[]
  // grid: every library in a hairline cell grid. tabs: one tab per language over its install line.
  layout?: "grid" | "tabs"
}

// The library's name as a plain card title, after its language's marks, each on a small tile with only a border
// (design lead, 2026-12-03): the marks from the diagram system's collection, in the text color.
function Name({ sdk }: { sdk: Sdk }) {
  return (
    <div className="flex items-center gap-3">
      {sdk.marks?.map((mark) => (
        <span key={mark} className="grid size-10 shrink-0 place-items-center rounded-lg border border-(--web-line-strong) text-foreground">
          <BrandMark name={mark} size={20} />
        </span>
      ))}
      <h3 className={heading.card}>{sdk.name}</h3>
    </div>
  )
}

// The install line to copy, or, for a library the docs give no line for, its registry link.
function Install({ sdk }: { sdk: Sdk }) {
  if (sdk.install) return <CopySnippet text={sdk.install} language="shell" className="max-w-none" />
  if (sdk.registry)
    return (
      <ArrowLink href={sdk.registry.href} className="text-sm">
        {sdk.registry.label}
      </ArrowLink>
    )
  return null
}

function Links({ sdk }: { sdk: Sdk }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {[sdk.repo, sdk.docs, sdk.release].filter(Boolean).map((l) => (
        <ArrowLink key={l!.href} href={l!.href} className="text-sm">
          {l!.label}
        </ArrowLink>
      ))}
    </div>
  )
}

// Qdrant's official client libraries (2026-11-21): each language with its marks and name, its install line as the
// docs give it, and links to its repository, docs and releases.
export function SdkGrid({ header, items, layout = "grid", theme, surface, pattern, cardPattern, id, className }: SdkGridProps) {
  const [active, setActive] = React.useState(0)
  const current = items[active] ?? items[0]

  const action = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={className}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)"
    >
      <SectionHeader
        layout={action ? "action" : "stacked"}
        kicker={header.kicker}
        title={header.title}
        description={header.description}
        actions={action}
      />
      {layout === "tabs" ? (
        <div className="web-tray rounded-[calc(var(--radius-xl)+6px)]">
          <div className="web-plate flex flex-col overflow-hidden rounded-xl">
            <div role="tablist" aria-label="Language" className={tabBarClass}>
              {items.map((sdk, i) => {
                const on = i === active
                return (
                  <button
                    key={sdk.name}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    className={tabClass(on)}
                  >
                    {sdk.name}
                  </button>
                )
              })}
            </div>
            {current && (
              <div role="tabpanel" className="flex flex-col gap-5 p-5 md:p-6">
                <Name sdk={current} />
                <Install sdk={current} />
                <Links sdk={current} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <ul className="web-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {items.map((sdk) => (
            <li key={sdk.name} className="flex min-w-0 flex-col gap-5 px-6 py-8">
              <Name sdk={sdk} />
              <div className="flex min-h-10 items-center">
                <Install sdk={sdk} />
              </div>
              <Links sdk={sdk} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
