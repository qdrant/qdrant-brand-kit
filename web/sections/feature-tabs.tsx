"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Feature } from "../content/sections"
import { ArrowLink } from "../lib/arrow-link"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { Node } from "../lib/node"
import { tabClass, tabListClass } from "../lib/tabs"
import { useReducedMotion } from "../lib/use-reduced-motion"
import { useTabRow } from "../lib/use-tab-row"

export type FeatureTabsProps = SectionProps & {
  header: HeaderProps
  items: Feature[]
  // vertical: the list on the left, the media on the right.
  // top (kept 2026-12-01): the titles as a row of tabs on a tray above the media, the active one's text
  // beside them. The app window layout was dropped (design lead, 2026-11-30).
  layout?: "vertical" | "top"
  // autoplay (proposal, PMM 2026-12-04, from Meina and Daniel's 1:1): milliseconds per tab. The tabs advance on their
  // own, with a progress line on the active one, pause while the pointer is over the section, and stop for good once
  // the reader picks one. Still for reduced motion.
  autoplay?: number
}

// The active item's media: its visual (a product screen or diagram from web/visuals) on a plate in a tray that hugs
// it, bare for a visual with its own look (visualFrame "none"), or a placeholder until a page supplies one, like
// feature rows (2026-11-26: the home page's tabs).
// `end`: from lg the visual sits at the end of its column, on the container's right edge like the header's right
// column above it, as a feature row's media does (2026-11-30). Otherwise it's centered.
function TabMedia({ item, end = false }: { item?: Feature; end?: boolean }) {
  if (item?.visual && item.visualFrame === "none") return <div className={cn("flex w-full min-w-0 justify-center", end && "lg:justify-end")}>{item.visual}</div>
  if (item?.visual) {
    return (
      <div className={cn("web-tray mx-auto w-fit max-w-full min-w-0 rounded-[calc(var(--radius-xl)+4px)]", end && "lg:mr-0")}>
        <Plate className="overflow-hidden rounded-xl">{item.visual}</Plate>
      </div>
    )
  }
  return (
    <div className="web-tray rounded-[calc(var(--radius-xl)+4px)]">
      <MediaFrame label={item?.title ?? "Image"} className="web-plate" />
    </div>
  )
}

// Features as a list on the left that switches the media on the right (2026-11-21). The active item shows its
// text, its link and a node on the rail beside the list; the others show their title only. On phones the list
// stacks above the media.
export function FeatureTabs({ header, items, layout = "vertical", autoplay, theme, surface, pattern, cardPattern, id, className }: FeatureTabsProps) {
  const tabRow = useTabRow()
  const [active, setTab] = React.useState(0)
  const [held, setHeld] = React.useState(false)
  const [hover, setHover] = React.useState(false)
  const still = useReducedMotion()
  const playing = Boolean(autoplay) && !held && !hover && !still
  React.useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setTab((i) => (i + 1) % items.length), autoplay)
    return () => window.clearTimeout(t)
  }, [playing, active, autoplay, items.length])
  const setActive = (i: number) => {
    setHeld(true)
    setTab(i)
  }
  const progress = playing ? (
    <span key={active} aria-hidden className="web-tab-progress" style={{ animationDuration: `${autoplay}ms` }} />
  ) : null
  const current = items[active]
  const headerAction = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined

  if (layout === "top") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={headerAction} align="center" className="mx-auto" />
        <div className="flex flex-col gap-8" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          <div role="tablist" ref={tabRow} className={cn(tabListClass, "self-center")}>
            {items.map((item, i) => {
              const on = i === active
              return (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className={tabClass(on)}
                >
                  {item.title}
                </button>
              )
            })}
          </div>
          {(current?.text || current?.link) && (
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
              {current.text && <p className={type.body}>{current.text}</p>}
              {current.link && (
                <ArrowLink href={current.link.href} className="text-sm">
                  {current.link.label}
                </ArrowLink>
              )}
              {current.links?.map((l) => (
                <ArrowLink key={l.href} href={l.href} className="text-sm">
                  {l.label}
                </ArrowLink>
              ))}
            </div>
          )}
          <TabMedia item={current} />
        </div>
      </Section>
    )
  }

  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={headerAction} layout={headerAction ? "split" : undefined} />
      <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)">
        <ul role="tablist" aria-orientation="vertical" className="flex flex-col border-l border-(--web-line)">
          {items.map((item, i) => {
            const on = i === active
            return (
              <li key={item.title} className="relative">
                <Node clear quiet={!on} className="absolute top-5 -left-1" />
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className="flex w-full flex-col gap-2 py-3.5 pl-6 text-left outline-none focus-visible:underline"
                >
                  <span className={cn(heading.card, "text-lg transition-colors", !on && "text-muted-foreground hover:text-foreground")}>
                    {item.title}
                  </span>
                  {on && item.text && <span className={type.small}>{item.text}</span>}
                  {on && progress}
                </button>
                {on && item.link && (
                  <ArrowLink href={item.link.href} className="mb-3.5 ml-6 text-sm">
                    {item.link.label}
                  </ArrowLink>
                )}
                {/* A tab's extra links (Feature.links), under its main link (proposal, PMM, 2026-12-10: more cross-links
                    to the technical articles). */}
                {on &&
                  item.links?.map((l) => (
                    <ArrowLink key={l.href} href={l.href} className="mb-3.5 ml-6 text-sm">
                      {l.label}
                    </ArrowLink>
                  ))}
              </li>
            )
          })}
        </ul>
        <TabMedia item={items[active]} end />
      </div>
    </Section>
  )
}
