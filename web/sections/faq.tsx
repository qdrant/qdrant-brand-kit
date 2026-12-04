"use client"

import * as React from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@qdrant/design-system/components/ui/accordion"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Faq as FaqItem } from "../content/conversion"
import { LinkButton } from "../lib/link-button"
import { Inline } from "../lib/inline"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { Node } from "../lib/node"

export type FaqProps = SectionProps & {
  // split, the default (design lead, 2026-12-04): the heading on the left, the questions on the right. categories:
  // the same, with a vertical menu of the categories under the heading and each category's questions under its
  // sub-heading. The narrow, centered column was removed on 2026-12-04 (design lead).
  layout?: "split" | "categories"
  header: HeaderProps
  items?: FaqItem[]
  categories?: { label: string; items: FaqItem[] }[]
}

// The questions on the website's hairlines: no box around the list, a line between questions, the answer in
// body text.
function Questions({ items }: { items: FaqItem[] }) {
  return (
    <Accordion className="rounded-none border-0 border-y border-(--web-line)">
      {items.map((item) => (
        <AccordionItem key={item.question} value={item.question} disabled={!item.answer && !item.list?.length} className="border-(--web-line) data-open:bg-transparent">
          <AccordionTrigger className="py-5 text-(length:--qd-font-size-16) leading-(--qd-line-height-150) font-medium text-foreground hover:no-underline hover:text-(--web-link) aria-expanded:text-foreground">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className={cn(type.body, "flex flex-col gap-3 pb-6")}>
            {item.answer && (
              <p>
                <Inline text={item.answer} />
              </p>
            )}
            {item.list && (
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-(--web-line-strong)">
                {item.list.map((li) => (
                  <li key={li}>
                    <Inline text={li} />
                  </li>
                ))}
              </ul>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

// Questions and answers (2026-11-21): the site's own questions, word for word, in an accordion.
export function Faq({ layout = "split", header, items = [], categories = [], theme, surface, pattern, cardPattern, id, className }: FaqProps) {
  const [active, setActive] = React.useState(0)
  const baseId = `faq${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  // The categories' menu follows the scroll: the current one is the last whose top has passed a third of the way
  // down the screen.
  React.useEffect(() => {
    if (layout !== "categories") return
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(`[id^="${baseId}-"][data-faq-category]`))
    if (!blocks.length) return
    const update = () => {
      const line = window.innerHeight / 3
      let current = 0
      blocks.forEach((b, i) => {
        if (b.getBoundingClientRect().top <= line) current = i
      })
      setActive(current)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [layout, baseId, categories.length])
  const actions = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  if (layout === "categories") {
    // The heading and a vertical menu of the categories on the left, sticky from lg; every category's questions on
    // the right under its own sub-heading, like the default split (design lead, 2026-12-04; tabs over one category at
    // a time until then). The menu is the website's vertical list: a line with a node at each item, the current one
    // filled in indigo and in the text color, the others quiet and muted. It follows the scroll and jumps to a
    // category on click. Under lg the menu hides and the categories stack under the heading.
    const anchor = (i: number) => `${baseId}-${i}`
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)">
        <div className="flex flex-col gap-10 lg:sticky lg:top-24">
          <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} />
          <nav aria-label="Categories" className="hidden lg:block">
            <ul className="flex flex-col border-l border-(--web-line)">
              {categories.map((c, i) => {
                const on = i === active
                return (
                  <li key={c.label} className="relative">
                    <Node clear quiet={!on} className="absolute top-3.5 -left-1" />
                    <a
                      href={`#${anchor(i)}`}
                      aria-current={on ? "true" : undefined}
                      onClick={(e) => {
                        e.preventDefault()
                        setActive(i)
                        document.getElementById(anchor(i))?.scrollIntoView({ behavior: "smooth", block: "start" })
                      }}
                      className={cn(
                        "block py-2 pl-6 text-(length:--qd-font-size-14) leading-(--qd-line-height-150) transition-colors outline-none focus-visible:underline",
                        on ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {c.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
        <div className="flex flex-col gap-12">
          {categories.map((c, i) => (
            <div key={c.label} id={anchor(i)} data-faq-category={i} className="flex scroll-mt-24 flex-col gap-4">
              <h3 className={heading.card}>{c.label}</h3>
              <Questions items={c.items} />
            </div>
          ))}
        </div>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)">
      <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={actions} />
      <Questions items={items} />
    </Section>
  )
}
