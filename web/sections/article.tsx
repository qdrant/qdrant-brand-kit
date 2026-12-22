"use client"

import * as React from "react"
import { Info } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { ProseBlock } from "../content/listings"
import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { Authors } from "../lib/authors"
import { Code, languageOf } from "../lib/code"
import { CopyButton } from "../lib/copy-button"
import { Inline } from "../lib/inline"
import { MediaFrame } from "../lib/media-frame"
import { Section, type SectionProps } from "../lib/section"
import { StatusChip } from "../lib/status-chip"
import type { Tone } from "../lib/tone"
import { heading, type } from "../lib/type"

export type TocEntry = { id: string; label: string; level?: 2 | 3 | number }

export type ArticleProps = SectionProps & {
  title: string
  authors?: string
  date?: string
  // Show the hero image slot under the title.
  heroImage?: boolean
  // The hero image itself: the post's thumbnail, a JPG in web/assets/blog (2026-11-26).
  hero?: string
  // The "On this page" list, from lg; its title.
  toc?: TocEntry[]
  tocTitle?: string
  blocks: ProseBlock[]
  share?: Link[]
  // Proposal (PMM 2026-12-08): paper, for a benchmark report: denser than a post (16px text in a wider column, for
  // tables and charts), with a way back above the title. A post stays "post".
  density?: "post" | "paper"
  back?: Link
  // A status over the title, as a chip, and facts under it, a label and a value each (a security advisory: its status,
  // Detected and Last updated; design lead, 2026-12-15).
  status?: { label: string; tone: Tone }
  facts?: { label: string; value: string }[]
}

// Long-form text from blocks: headings (with ids for the contents), paragraphs, lists, code, a quote and a figure.
// Shared with the legal section.
// size: the text's size, body (16px) by default; a blog post reads at lead (18px).
// reading: the text in --web-prose, between the primary and secondary text colors, for a blog post (design lead,
// 2026-12-22).
// headings: post, a blog post's larger H2 and H3, 32px and 24px on desktop (design lead, 2026-12-22); page, 24px and 20px.
export function Prose({
  blocks,
  size = "body",
  reading,
  headings = "page",
  className,
}: {
  blocks: ProseBlock[]
  size?: "body" | "lead"
  reading?: boolean
  headings?: "page" | "post"
  className?: string
}) {
  const text = cn(type[size], reading && "text-(--web-prose)")
  return (
    <div className={cn("flex flex-col gap-5 [overflow-wrap:anywhere]", className)}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={i} id={block.id} className={cn(headings === "post" ? heading.row : `${type.h6} md:text-(length:--qd-type-h5-size) md:leading-(--qd-type-h5-line-height)`, "mt-8 scroll-mt-24 first:mt-0")}>
                <Inline text={block.text} />
              </h2>
            )
          case "h3":
            return (
              <h3 key={i} id={block.id} className={cn(headings === "post" ? heading.subrow : heading.card, "mt-4 scroll-mt-24")}>
                <Inline text={block.text} />
              </h3>
            )
          case "p":
            // A "\n" in a paragraph reads as a space, as everywhere in the content (a list item, a note), unless the
            // paragraph is set in lines (`lines`, an address in the Impressum), where each one is a line break.
            return (
              <p key={i} className={cn(text, "text-pretty")}>
                {block.lines ? (
                  block.text.split("\n").map((line, l) => (
                    <React.Fragment key={l}>
                      {l > 0 && <br />}
                      <Inline text={line} />
                    </React.Fragment>
                  ))
                ) : (
                  <Inline text={block.text} />
                )}
              </p>
            )
          case "list": {
            const List = block.ordered ? "ol" : "ul"
            return (
              <List key={i} className={cn(text, "flex flex-col gap-2 pl-5", block.ordered ? "list-decimal" : "list-disc")}>
                {block.items.map((item) => (
                  <li key={item} className="pl-1">
                    <Inline text={item} />
                  </li>
                ))}
              </List>
            )
          }
          case "code":
            return (
              <figure key={i} className="web-plate relative my-2 overflow-hidden rounded-xl">
                {/* A copy button at the title's right, or in the code's top-right corner (design lead, 2026-12-02). */}
                {block.title ? (
                  <figcaption className="flex items-center border-b border-(--web-line) px-4 py-2.5 font-mono text-xs text-muted-foreground">
                    {block.title}
                    <CopyButton text={block.code} label="Copy code" className="-my-1.5 -mr-2 ml-auto" />
                  </figcaption>
                ) : (
                  <CopyButton text={block.code} label="Copy code" className="absolute top-2 right-2" />
                )}
                <pre className={cn("web-code p-5 font-mono text-[13px] leading-relaxed text-foreground", !block.title && "pr-12")}>
                  <Code code={block.code} language={languageOf(block.title)} block />
                </pre>
              </figure>
            )
          case "quote":
            return (
              <blockquote key={i} className="my-2 border-l-2 border-(--web-indigo) py-1 pl-6">
                <p className={cn(type.xl, "text-foreground")}>
                  <Inline text={block.text} />
                </p>
                {block.cite && <footer className={cn(type.small, "mt-3")}>{block.cite}</footer>}
              </blockquote>
            )
          case "note":
            return (
              <aside key={i} className="web-plate my-2 flex gap-4 rounded-xl p-5">
                <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-(--web-indigo)" />
                <div className="flex flex-col gap-3">
                  <p className={cn(text, "text-foreground")}>
                    <Inline text={block.text} />
                  </p>
                  {block.items && (
                    <ul className={cn(text, "flex list-disc flex-col gap-2 pl-5")}>
                      {block.items.map((item) => (
                        <li key={item} className="pl-1">
                          <Inline text={item} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            )
          case "figure":
            return (
              <figure key={i} className="my-2 flex flex-col gap-3">
                <div className="web-tray rounded-[calc(var(--radius-xl)+4px)]">
                  {block.visual ? (
                    <div className="web-plate overflow-hidden rounded-xl p-4 md:p-6">{block.visual}</div>
                  ) : (
                    <MediaFrame label={block.label ?? "Image"} className="web-plate" />
                  )}
                </div>
                {block.caption && <figcaption className={cn(type.small, "mx-auto text-center")}>{block.caption}</figcaption>}
              </figure>
            )
          case "table":
            // Proposal (PMM 2026-12-08): a table of results, its caption above it as in a paper, numbers in mono.
            return (
              <figure key={i} className="my-2 flex flex-col gap-3">
                {block.caption && <figcaption className={type.small}>{block.caption}</figcaption>}
                <div className="web-plate overflow-x-auto rounded-xl">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-(--web-line)">
                        {block.head.map((h) => (
                          <th key={h} scope="col" className="px-4 py-2.5 font-mono text-xs font-normal text-muted-foreground uppercase">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, r) => (
                        <tr key={r} className="border-b border-(--web-line) last:border-b-0">
                          {row.map((cell, c) =>
                            c === 0 ? (
                              <th key={c} scope="row" className="px-4 py-2.5 font-normal text-foreground">
                                {cell}
                              </th>
                            ) : (
                              // Figures in mono; a cell that's a sentence stays in the text face.
                              <td key={c} className={cn("px-4 py-2.5 text-foreground tabular-nums", cell.length <= 24 && "font-mono text-[13px]")}>
                                {cell}
                              </td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </figure>
            )
        }
      })}
    </div>
  )
}

// The id of the heading nearest the top of the screen, for the contents' active state.
function useActiveHeading(ids: string[]) {
  const [active, setActive] = React.useState(ids[0])
  React.useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    if (!els.length || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: "0px 0px -70% 0px" }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [ids])
  return active
}

// A table of contents: the section's headings, the current one marked in indigo. Shared with the legal section.
export function Contents({ title, entries }: { title?: string; entries: TocEntry[] }) {
  const ids = React.useMemo(() => entries.map((e) => e.id), [entries])
  const active = useActiveHeading(ids)
  return (
    <nav aria-label={title ?? "Contents"} className="flex flex-col gap-4">
      {title && <p className={type.kicker}>{title}</p>}
      <ol className="flex flex-col border-l border-(--web-line)">
        {entries.map((entry) => {
          const on = entry.id === active
          return (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                aria-current={on ? "location" : undefined}
                className={cn(
                  "-ml-px block border-l py-1.5 text-sm leading-snug transition-colors",
                  entry.level === 3 ? "pl-7" : "pl-4",
                  on ? "border-(--web-indigo) text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Inline text={entry.label} />
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function Share({ links, className }: { links: Link[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2", className)}>
      {links.map((link) => (
        <li key={link.href}>
          <ArrowLink href={link.href} target="_blank" rel="noreferrer" className="text-sm">
            {link.label}
          </ArrowLink>
        </li>
      ))}
    </ul>
  )
}

// A blog post (2026-11-21): the title and who wrote it when, a hero image slot, then the prose with
// "On this page" beside it from lg, sticky as the reader scrolls, and share links.
export function Article({
  title,
  authors,
  date,
  heroImage = true,
  hero,
  toc,
  tocTitle = "On this page",
  blocks,
  share,
  density = "post",
  back,
  status,
  facts,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: ArticleProps) {
  const entries = toc ?? blocks.flatMap((b) => (b.type === "h2" || b.type === "h3" ? [{ id: b.id, label: b.text, level: b.type === "h2" ? 2 : 3 }] : []))
  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="compact"
      id={id}
      className={className}
      innerClassName="flex flex-col gap-10 lg:gap-14"
    >
      {/* The post's title is a page's H1, so it takes the whole container; text-balance keeps its lines even
          (design lead, 2026-12-02). The prose under it keeps the reading measure. The page's stars show over the title
          (data-web-stars), as over a hero, and are gone before the prose (design lead, 2026-12-14). */}
      <header data-web-stars="" className="flex flex-col gap-6">
        {back && (
          <ArrowLink href={back.href} className="text-sm">
            {back.label}
          </ArrowLink>
        )}
        {status && <StatusChip tone={status.tone}>{status.label}</StatusChip>}
        <h1 className={cn(density === "paper" ? heading.section : heading.page, "text-balance")}>
          {title}
        </h1>
        {/* As a resource row's facts: the label in mono capitals, the value beside it, in the secondary text. */}
        {facts && facts.length > 0 && (
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            {facts.map((f) => (
              <div key={f.label} className={cn(type.small, "flex flex-wrap gap-x-2")}>
                <dt className="font-mono uppercase">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {(authors || date) && (
          <div className={cn(type.small, "flex flex-wrap items-center gap-x-3 gap-y-1")}>
            {authors && <Authors authors={authors} size="default" />}
            {authors && date && <span aria-hidden className="size-1 rounded-full bg-(--web-line-strong)" />}
            {date && <time>{date}</time>}
          </div>
        )}
      </header>
      {hero ? (
        // The post's image, like its thumbnail on the blog, has 4px corners, its tray 4px more (design lead, 2026-12-09).
        <div className="web-tray rounded-[calc(var(--radius-sm)+4px)]">
          {/* 2:1, as a post's hero on qdrant.tech (design lead, 2026-12-15; 21:9 until then). */}
          <div className="web-plate aspect-[2/1] overflow-hidden rounded-sm">
            {/* The page's largest image, in the first screen: fetched first (2026-12-15). */}
            <img src={hero} alt="" width={1440} height={720} fetchPriority="high" decoding="async" className="size-full object-cover" />
          </div>
        </div>
      ) : (
        heroImage && (
          <div className="web-tray rounded-[calc(var(--radius-xl)+4px)]">
            <MediaFrame label="Hero image" className="web-plate aspect-[2/1]" />
          </div>
        )
      )}
      {/* The text and the contents together at the center of the page, 96px apart, instead of the text at the left
          and the contents at the right edge (design lead, 2026-12-05). */}
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,680px)_16rem] lg:justify-center lg:gap-x-(--qd-spacing-96)">
        {/* A post reads at 18px in a 680px column (design lead, 2026-12-22; 600px from 2026-12-03), and its prose fills
            the column like its code and figures, instead of stopping at the reading measure. */}
        <article
          className={cn("flex min-w-0 flex-col gap-10", density === "paper" ? "max-w-[760px]" : "max-w-[680px]")}
          style={{ "--web-measure": "none" } as React.CSSProperties}
        >
          {/* A security advisory, the article with a status, isn't a blog post: it keeps the page's headings. */}
          <Prose
            blocks={blocks}
            size={density === "paper" ? "body" : "lead"}
            reading={density === "post"}
            headings={density === "post" && !status ? "post" : "page"}
          />
          {share && share.length > 0 && <Share links={share} />}
        </article>
        {entries.length > 0 && (
          <aside className="hidden flex-col gap-8 lg:sticky lg:top-8 lg:flex">
            <Contents title={tocTitle} entries={entries} />
            {share && share.length > 0 && <Share links={share} className="flex-col" />}
          </aside>
        )}
      </div>
    </Section>
  )
}
