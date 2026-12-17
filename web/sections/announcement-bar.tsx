import { ArrowRight } from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"

import { Section, type SectionProps } from "../lib/section"
import type { Link } from "../content/site"

export type AnnouncementBarProps = SectionProps & {
  // A short mono tag, like a release number. When the text names it ("Qdrant 1.20: …"), the tag takes its place
  // there, so the number shows once (design lead, 2026-12-01); otherwise it leads the line.
  tag?: string
  text: string
  link?: Link
}

// One line above the navbar for the news of the moment, usually a release (2026-11-21). The line is the link, as wide
// as its words, so the cursor frame wraps the text, not the whole bar (design lead, 2026-12-16; the whole bar until
// then). Keep the text to one line on desktop; on phones it wraps.
export function AnnouncementBar({ tag, text, link, theme, surface = "raised", pattern, cardPattern, id, className }: AnnouncementBarProps) {
  // The tag on the icon tile's indigo tint, edge and light, its text in indigo's text step (.web-tone-tag, 6.2:1 on dark,
  // 7.2:1 on light), so the version stands out more than an outline badge did (design lead, 2026-12-16).
  const badge = tag && (
    <Badge variant="outline" className="web-tone-tag web-tone-indigo border-transparent">
      {tag}
    </Badge>
  )
  const at = tag ? text.indexOf(tag) : -1
  const content = (
    <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm">
      {at < 0 && badge}
      <span className="text-foreground">
        {at < 0 ? (
          text
        ) : (
          <>
            {text.slice(0, at)}
            {/* The tag fills the line's box (20px, like the text's line), so its number sits on the text's center and
                the line keeps its height, level with the link beside it (design lead, 2026-12-16). */}
            <span className="mr-0.5 inline-flex align-top">{badge}</span>
            {text.slice(at + tag!.length)}
          </>
        )}
      </span>
      {link && (
        <span className="inline-flex items-center gap-1 font-medium text-(--web-link)">
          {link.label}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      )}
    </span>
  )
  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="none"
     
      id={id}
      className={className}
      innerClassName="py-2.5"
    >
      {link ? (
        <a href={link.href} className="group mx-auto flex w-fit justify-center outline-none focus-visible:underline">
          {content}
        </a>
      ) : (
        <div className="flex justify-center">{content}</div>
      )}
    </Section>
  )
}
