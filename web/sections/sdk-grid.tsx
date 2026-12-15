"use client"

import * as React from "react"

import { BrandMark } from "@qdrant/diagrams/brandmark"
import type { BrandName } from "@qdrant/diagrams/kit/brands"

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
  // grid: every library in a grid of cards (web.css, .web-grid). tabs: one tab per language over its install line.
  layout?: "grid" | "tabs"
}

// Each language's own color, from Simple Icons (the same source as the marks), per theme: a color that would fall
// under 3:1 on the page is left out, and the mark takes the text color there (design lead, 2026-12-03). Rust's and
// Java's marks are black, so they always take the text color; .NET's purple on dark and JavaScript's yellow and Go's
// blue on light fall under 3:1.
const markColors: Partial<Record<BrandName, { dark?: string; light?: string }>> = {
  python: { dark: "#3776AB", light: "#3776AB" },
  javascript: { dark: "#F7DF1E" },
  typescript: { dark: "#3178C6", light: "#3178C6" },
  go: { dark: "#00ADD8" },
  dotnet: { light: "#512BD4" },
}

// The library's name as a plain card title, after its language's marks, each on a small tile with only a border,
// about as tall as the title's line (design lead, 2026-12-03): the marks from the diagram system's collection, in
// their language's color.
function Name({ sdk }: { sdk: Sdk }) {
  return (
    <div className="flex items-center gap-3">
      {/* Two marks sit 8px apart, one step closer than the 12px to the name (design lead, 2026-12-03). */}
      {sdk.marks && sdk.marks.length > 0 && (
        <div className="flex shrink-0 gap-2">
          {sdk.marks.map((mark) => (
            <span
              key={mark}
              className="web-brand-mark grid size-8 place-items-center rounded-md border border-(--web-line-strong)"
              style={{ "--mark-dark": markColors[mark]?.dark, "--mark-light": markColors[mark]?.light } as React.CSSProperties}
            >
              <BrandMark name={mark} size={16} />
            </span>
          ))}
        </div>
      )}
      <h3 className={heading.card}>{sdk.name}</h3>
    </div>
  )
}

// The install line to copy, or, for a library the docs give no line for, its registry link.
function Install({ sdk }: { sdk: Sdk }) {
  // min-w-0: in the grid's row it may shrink below its text, so a long command truncates inside the card on phones.
  if (sdk.install) return <CopySnippet text={sdk.install} language="shell" className="min-w-0 max-w-none" />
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
        <div className="web-tray rounded-[calc(var(--radius-xl)+4px)]">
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
            <li key={sdk.name} className="row-span-3 grid min-w-0 grid-cols-1 grid-rows-subgrid gap-y-5 px-(--web-rail-gap) py-8">
              <Name sdk={sdk} />
              <div className="flex min-h-10 min-w-0 items-center">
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
