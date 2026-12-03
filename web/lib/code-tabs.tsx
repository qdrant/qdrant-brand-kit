"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { Code, type CodeLanguage } from "./code"
import { CopyButton } from "./copy-button"
import { tabBarClass, tabClass } from "./tabs"

// The same code in more than one form, one tab each (Python and Rust, an SDK and a CLI), in the code panel's frame:
// the tabs in its title bar, like the code showcase's (2026-11-26). For a section's visual slot; the frame around
// it (tray and plate) comes from the section.
export function CodeTabs({
  tabs,
  className,
}: {
  tabs: { label: string; code: string; language?: CodeLanguage }[]
  className?: string
}) {
  const [active, setActive] = React.useState(0)
  const tab = tabs[active] ?? tabs[0]
  return (
    <figure
      className={cn(
        "flex min-w-0 flex-col overflow-hidden bg-card text-left",
        className
      )}
    >
      <div role="tablist" className={tabBarClass}>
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
        {/* Copies the open tab's code (design lead, 2026-12-02). */}
        {tab && <CopyButton text={tab.code} label={`Copy ${tab.label} code`} className="ml-auto" />}
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-foreground">
        {tab && <Code code={tab.code} language={tab.language ?? "text"} />}
      </pre>
    </figure>
  )
}
