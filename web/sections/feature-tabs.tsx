"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Feature } from "../content/sections"
import { ArrowLink } from "../lib/arrow-link"
import { ArrowButtons } from "../lib/card-slider"
import { LinkButton } from "../lib/link-button"
import { MediaFrame } from "../lib/media-frame"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { Icon } from "../lib/icon"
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
  // stack (proposal, PMM 2026-12-10: the engine's layers): the items as a stack of rows on the left, the stack itself
  // the tabs, and the active row's title, text and links on the right. Each row is its icon and tag in Mona Sans, with a
  // hairline above it: the others in the secondary text color, the active one in the text color with its detail line
  // under it and the progress line along its hairline (design lead, 2026-12-15, from a reference; boxed rows with the
  // tags in mono capitals before).
  layout?: "vertical" | "top" | "stack"
  // visual (proposal, PMM 2026-12-10, Neil: HNSW at the core, the features built on it): the section's own visual,
  // beside the header from lg, under it on phones. With tabs on top it's the stage: the tags as tabs, then the active
  // item's text beside the stage, the item's own visual in place of it when it has one.
  visual?: React.ReactNode
  // autoplay (proposal, PMM 2026-12-04, from Meina and Daniel's 1:1): milliseconds per tab. The tabs advance on their
  // own, with a progress line on the active one, pause while the pointer is over the section, and stop for good once
  // the reader picks one. Still for reduced motion.
  autoplay?: number
  // autoplayDelay (proposal, PMM 2026-12-10, Meina: hold the deploy stage's rest frame first): milliseconds before the
  // first tab lights up and the autoplay starts. No tab is current until then, or until the reader picks one. Vertical
  // layout only; no wait for reduced motion.
  autoplayDelay?: number
  // stage (proposal, PMM 2026-12-10, Meina: the deploy story): one visual for the whole vertical list that stays
  // mounted and takes the active tab's index, in place of each item's own visual, at its own width beside the list.
  stage?: (active: number) => React.ReactNode
  // next (proposal, PMM 2026-12-11, Neil: no autoplay on the feature tabs, a way to step through them): a Previous and
  // Next pair under the tab's text and stage, right-aligned: the design system's round outline arrow buttons, as on the
  // Edge page's demo carousel (Meina: "the next button isn't obvious", reuse a brand kit pattern). They loop.
  // A step control, not a call to action (Meina, Dec 11). Tabs on top with a visual or stage, and the vertical layout (the platform section, Meina, Dec 11).
  next?: boolean
  // axis (proposal, PMM 2026-12-11, Neil: "an arrow up ... the layers are not just a list, but increasing abstraction"):
  // stack layout only. An indigo hairline with an arrowhead runs up beside the stack, from the last row to the first,
  // with this label in mono capitals along it.
  axis?: string
  // facts (proposal, PMM 2026-12-08, the benchmarks page's featured benchmark): facts in a row of hairline cells
  // under the tabs and the media, like a report's setup (moved from above the tabs, PMM 2026-12-15). Vertical layout only.
  facts?: Feature[]
  // spacing (proposal, PMM 2026-12-08): compact is 80px above and below instead of 120px, for a section that opens a
  // dense page.
  spacing?: "default" | "compact"
}

// The active item's media: its visual (a product screen or diagram from web/visuals) on a plate in a tray that hugs
// it, bare for a visual with its own look (visualFrame "none"), or a placeholder until a page supplies one, like
// feature rows (2026-11-26: the home page's tabs).
// `end`: from lg the visual sits at the end of its column, on the container's right edge like the header's right
// column above it, as a feature row's media does (2026-11-30). Otherwise it's centered. `wide`: the media is a stage
// that keeps its own width, so it sits beside the text only from xl and centers under it below (responsiveness check).
function TabMedia({ item, end = false, wide = false }: { item?: Feature; end?: boolean; wide?: boolean }) {
  if (item?.visual && item.visualFrame === "none") return <div className={cn("flex w-full min-w-0 justify-center", end && (wide ? "xl:justify-end" : "lg:justify-end"))}>{item.visual}</div>
  if (item?.visual) {
    return (
      <div className={cn("web-tray mx-auto w-fit max-w-full min-w-0 rounded-[calc(var(--radius-xl)+4px)]", end && (wide ? "xl:mr-0" : "lg:mr-0"))}>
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
export function FeatureTabs({ header, items, layout = "vertical", visual, autoplay, autoplayDelay, stage, next, axis, facts, spacing = "default", theme, surface, pattern, cardPattern, id, className }: FeatureTabsProps) {
  const tabRow = useTabRow()
  const panelId = React.useId()
  const [active, setTab] = React.useState(0)
  const [held, setHeld] = React.useState(false)
  const [hover, setHover] = React.useState(false)
  const still = useReducedMotion()
  const [waited, setWaited] = React.useState(!autoplayDelay)
  const waiting = !waited && !held && !still
  React.useEffect(() => {
    if (!waiting) return
    const t = window.setTimeout(() => setWaited(true), autoplayDelay)
    return () => window.clearTimeout(t)
  }, [waiting, autoplayDelay])
  const playing = Boolean(autoplay) && !waiting && !held && !hover && !still
  React.useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setTab((i) => (i + 1) % items.length), autoplay)
    return () => window.clearTimeout(t)
  }, [playing, active, autoplay, items.length])
  const setActive = (i: number) => {
    setHeld(true)
    setTab(i)
  }
  // A link to an item's id (/qdrant-vector-database/#filtering) opens its tab and scrolls to the section, on load and
  // when the address's hash changes. The id is on the tab as data-anchor, not as a DOM id, so the browser doesn't jump
  // to the tab itself (KIT-PENDING in qdrant.tech's port, 2026-12-16).
  React.useEffect(() => {
    const open = (smooth: boolean) => {
      const hash = decodeURIComponent(window.location.hash.slice(1))
      const i = hash ? items.findIndex((item) => item.id === hash) : -1
      if (i < 0) return
      setHeld(true)
      setTab(i)
      const tab = document.querySelector(`[data-anchor="${CSS.escape(hash)}"]`)
      tab?.closest("section")?.scrollIntoView({ block: "start", behavior: smooth && !still ? "smooth" : "auto" })
    }
    open(false)
    const changed = () => open(true)
    window.addEventListener("hashchange", changed)
    return () => window.removeEventListener("hashchange", changed)
  }, [items, still])
  // The progress line always fills from left to right, 1px (design lead, 2026-12-15; a countdown that shrank was an
  // option from 2026-12-11).
  const bar = "web-tab-progress"
  const progress = playing ? (
    <span key={active} aria-hidden className={bar} style={{ animationDuration: `${autoplay}ms` }} />
  ) : null
  const current = items[active]
  // Previous and Next (`next`), shared by the top and vertical layouts. (Head of Growth, 2026-12-11): "make the
  // forward/back buttons more apparent", with a "2 / 6" counter before them; the website's arrow buttons, the home
  // slider's (ArrowButtons, design lead, 2026-12-14; round secondary buttons before), at the top, in the section's
  // heading on its right, after its own action and pushed to the right edge (design lead, 2026-12-14; bottom right,
  // under the tab's text and visual, from the PMM, 2026-12-11). They loop.
  const before = (active - 1 + items.length) % items.length
  const after = (active + 1) % items.length
  const stepper = next ? (
    <div className="ml-auto flex items-center gap-3">
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{active + 1} / {items.length}</span>
      <ArrowButtons
        previous={{ label: `Previous: ${items[before]?.tag ?? items[before]?.title}`, onClick: () => setActive(before) }}
        next={{ label: `Next: ${items[after]?.tag ?? items[after]?.title}`, onClick: () => setActive(after) }}
      />
    </div>
  ) : null
  const headerAction = header.action ? (
    <LinkButton href={header.action.href} variant="secondary">
      {header.action.label}
    </LinkButton>
  ) : undefined
  // The heading's actions: its own action, then the arrows. With only the arrows, the heading takes the action layout,
  // so they sit on its right, level with its last line, as on the home.
  const headerActions = headerAction || stepper ? <>{headerAction}{stepper}</> : undefined
  const headerShape = headerAction ? "split" : stepper ? "action" : undefined
  // The section's own visual sits beside its header from lg (PMM, Meina, 2026-12-10), stacked under it on phones.
  const withVisual = (h: React.ReactNode) =>
    visual ? (
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-x-(--web-split-gap)">
        {h}
        <TabMedia item={{ title: header.title, visual }} end />
      </div>
    ) : (
      h
    )
  // Arrow keys move along a tablist and select, like the tabs they are.
  const onArrows = (e: React.KeyboardEvent<HTMLElement>) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (active + step + items.length) % items.length
    setActive(next)
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  if (layout === "stack") {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
        {withVisual(<SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={headerAction} layout={headerAction ? "split" : undefined} />)}
        {/* The rows 96px from the active row's content, the wider of the side-by-side gaps (design lead, 2026-12-15). */}
        <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-x-(--qd-spacing-96)">
          {/* axis (proposal, Neil, Dec 11): an arrow up the stack's side with its label, in the foreground color (Neil, Dec 11 polish: "could be white"), bottom row to top row. */}
          <div className={cn(axis && "flex items-stretch gap-6")}>
          {axis && (
            <div className="web-axis flex shrink-0 flex-col items-center gap-1.5 font-mono text-xs uppercase">
              {/* A dashed line, 24px from the rows, all of it faint: the label at the faintest gray that passes AA, the
                  arrow and line fainter (.web-axis in web.css; design lead, 2026-12-15). */}
              <Icon name="ArrowUp" className="size-4 shrink-0 text-(--web-axis-line)" />
              <span aria-hidden className="web-axis-dash flex-1" />
              <span className="rotate-180 whitespace-nowrap text-(--web-axis-label) [writing-mode:vertical-rl]">{axis}</span>
              <span aria-hidden className="web-axis-dash flex-1" />
            </div>
          )}
          <div role="tablist" aria-orientation="vertical" aria-label={header.title} onKeyDown={onArrows} className="flex min-w-0 flex-1 flex-col">
            {items.map((item, i) => {
              const on = i === active
              return (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  data-anchor={item.id}
                  aria-selected={on}
                  aria-controls={panelId}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  className="group relative flex w-full flex-col items-start gap-1.5 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-(--web-indigo)"
                >
                  {/* The row's hairline, and on it, exactly over it, the active row's progress line, full once a row is
                      picked (design lead, 2026-12-15). */}
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-(--web-line)" />
                  {on &&
                    (playing ? (
                      <span key={active} aria-hidden className={cn(bar, "web-tab-progress--line absolute inset-x-0 top-0")} style={{ animationDuration: `${autoplay}ms` }} />
                    ) : (
                      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-(--web-indigo)" />
                    ))}
                  <span className={cn("flex items-center gap-3 text-base font-medium transition-colors", on ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                    {item.icon && <Icon name={item.icon} className={cn("size-4 shrink-0", on ? "text-(--web-indigo-text)" : "text-muted-foreground")} />}
                    {item.tag ?? item.title}
                  </span>
                  {on && item.detail && <span className={cn("text-sm text-muted-foreground", item.icon && "pl-7")}>{item.detail}</span>}
                </button>
              )
            })}
          </div>
          </div>
          {/* The active layer's heading, text and links in a card (design lead, 2026-12-15). */}
          <Plate id={panelId} role="tabpanel" className="flex flex-col items-start gap-3 rounded-xl p-6 lg:p-8">
            {/* One level over a card title's 20px: 24px, the website's H5 (design lead, 2026-12-15). */}
            <h3 className={type.h5}>{current?.title}</h3>
            {current?.text && <p className={type.body}>{current.text}</p>}
            {current?.link && (
              <ArrowLink href={current.link.href} className="text-sm">
                {current.link.label}
              </ArrowLink>
            )}
            {current?.links?.map((l) => (
              <ArrowLink key={l.href} href={l.href} className="text-sm">
                {l.label}
              </ArrowLink>
            ))}
          </Plate>
        </div>
      </Section>
    )
  }

  // Tabs on top with the section's own visual (proposal, PMM 2026-12-10, Neil: "HNSW as core... tabs in one viewport...
  // tabs across the top"): the visual is the stage every tab builds on. The header, then the tags as a row of tabs, then
  // the active item's title, text and links beside the stage, which shows the item's own visual (the stage in that
  // item's state) or the section's. One viewport at 1440x900.
  // With `stage` (proposal, PMM 2026-12-10, Meina: the search features as one story): the stage stays mounted beside the
  // text and takes the active tab, in place of any item's own visual.
  if (layout === "top" && (visual || stage)) {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-8">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={headerActions} layout={header.layout ?? (stepper && !headerAction ? "action" : undefined)} />
        <div className="flex flex-col gap-8" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          <div role="tablist" ref={tabRow} aria-label={header.title} onKeyDown={onArrows} className={cn(tabListClass, "self-start")}>
            {items.map((item, i) => {
              const on = i === active
              return (
                <button key={item.title} type="button" role="tab" data-anchor={item.id} aria-selected={on} aria-controls={panelId} tabIndex={on ? 0 : -1} onClick={() => setActive(i)} className={cn(tabClass(on), "relative overflow-hidden")}>
                  {item.tag ?? item.title}
                  {on && playing && <span key={active} aria-hidden className={cn(bar, "absolute inset-x-0 bottom-0 mt-0")} style={{ animationDuration: `${autoplay}ms` }} />}
                </button>
              )
            })}
          </div>
          {/* A stage keeps its own width, so below xl the text column beside it shrank to a word a line (responsiveness
              check): with a stage, the text sits beside it from xl and above it below. */}
          <div id={panelId} role="tabpanel" className={cn("grid grid-cols-1 items-start gap-8", stage ? "xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-x-(--web-split-gap)" : "lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-(--web-split-gap)")}>
            <div className="flex flex-col items-start gap-3">
              <h3 className={heading.card}>{current?.title}</h3>
              {current?.text && <p className={type.body}>{current.text}</p>}
              {current?.link && (
                <ArrowLink href={current.link.href} className="text-sm">
                  {current.link.label}
                </ArrowLink>
              )}
              {current?.links?.map((l) => (
                <ArrowLink key={l.href} href={l.href} className="text-sm">
                  {l.label}
                </ArrowLink>
              ))}
            </div>
            <TabMedia item={stage ? { title: header.title, visual: stage(active) } : current?.visual ? current : { title: header.title, visual }} end wide={!!stage} />
          </div>
        </div>
      </Section>
    )
  }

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
                  data-anchor={item.id}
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
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing={spacing} id={id} className={className} innerClassName={cn("flex flex-col gap-(--qd-layout-heading-to-content-min)", spacing === "default" && "lg:gap-(--qd-layout-heading-to-content-max)")}>
      {withVisual(<SectionHeader kicker={header.kicker} title={header.title} description={header.description} actions={headerActions} layout={header.layout ?? headerShape} />)}
              <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className={cn("grid grid-cols-1 items-start gap-10", stage ? "xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-x-(--web-split-gap)" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)")}>
        <ul role="tablist" aria-orientation="vertical" className="flex flex-col border-l border-(--web-line)">
          {items.map((item, i) => {
            const on = i === active && !waiting
            return (
              <li key={item.title} className="relative">
                <Node clear quiet={!on} className="absolute top-5 -left-1" />
                <button
                  type="button"
                  role="tab"
                  data-anchor={item.id}
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className="flex w-full flex-col gap-2 py-3.5 pl-6 text-left outline-none focus-visible:underline"
                >
                  <span className={cn(heading.card, "flex items-center gap-2.5 text-lg transition-colors", !on && "text-muted-foreground hover:text-foreground")}>
                    {/* A tab's concept icon before its title, when it has one (proposal, PMM 2026-12-10). */}
                    {item.icon && <Icon name={item.icon} className={cn("size-4 shrink-0", on && "text-(--web-indigo-text)")} />}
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
        <div className={cn("min-w-0", facts && facts.length > 0 && "order-first lg:order-none")}>
          <TabMedia item={stage ? { title: header.title, visual: stage(active) } : items[active]} end wide={!!stage} />
        </div>
      </div>
      {/* With facts (the benchmarks page's featured benchmark), the facts sit under the tabs and the media on every
          width, so the chart is the first thing under the heading (proposal, PMM 2026-12-15, a benchmark engineer's
          review and the product marketing lead: the result shows on landing). Phones put the media before the tabs
          and the facts two to a row. */}
      {facts && facts.length > 0 && (
        <dl className="web-grid grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.title} className="flex flex-col gap-1 px-4 py-3 sm:px-6 sm:py-4">
              <dt className={cn(type.xsmall, "font-mono uppercase")}>{f.title}</dt>
              <dd className={cn(type.small, "text-foreground")}>{f.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  )
}
