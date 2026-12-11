import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@qdrant/design-system/components/ui/avatar"
import { Badge } from "@qdrant/design-system/components/ui/badge"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import type { EventFact, EventSession, EventSpeaker } from "../content/platform"
import { BrandLogo, hasBrandLogo } from "../lib/brand-logo"
import { LinkButton } from "../lib/link-button"
import { Plate } from "../lib/plate"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { IconTile, toneAt } from "../lib/tone"
import { heading, type } from "../lib/type"

export type EventAgendaProps = SectionProps & {
  header: HeaderProps
  // The event's hero facts (venue, date, hours), each with a Lucide icon, in a cell row under the heading.
  facts?: EventFact[]
  action?: Link
  // tracks: the agenda's tracks as numbered tiles. schedule: the sessions as rows, with times when they're out.
  layout?: "tracks" | "schedule"
  tracks?: { title: string; text?: string; icon?: string }[]
  sessions?: EventSession[]
}

// An event's agenda (2026-11-21): the event's facts in a cell row, then its tracks as tiles or its sessions as a
// schedule. Times, tracks and speakers only as the event page gives them; a session without a time shows none.
export function EventAgenda({
  header,
  facts = [],
  action,
  layout = "tracks",
  tracks = [],
  sessions = [],
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: EventAgendaProps) {
  const actionEl = action ? (
    <LinkButton href={action.href} variant="secondary">
      {action.label}
    </LinkButton>
  ) : undefined
  const timed = sessions.some((s) => s.time)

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
      <div className="flex flex-col gap-10">
        <SectionHeader
          layout={actionEl ? "action" : "stacked"}
          kicker={header.kicker}
          title={header.title}
          description={header.description}
          actions={actionEl}
        />
        {facts.length > 0 && (
          <ul className="web-grid grid-cols-1 sm:grid-cols-3">
            {facts.map((f) => (
              <li key={f.text} className="flex items-center gap-3 px-(--web-rail-gap) py-4 text-sm text-foreground">
                <IconTile name={f.icon} size="sm" />
                {f.text}
              </li>
            ))}
          </ul>
        )}
      </div>

      {layout === "schedule" ? (
        <ol className="flex flex-col border-b border-(--web-line)">
          {sessions.map((s) => (
            <li
              key={s.title}
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-(--qd-layout-column-gap) gap-y-4 border-t border-(--web-line) py-6",
                timed
                  ? "md:grid-cols-[7rem_5.25rem_minmax(0,1fr)_10rem]"
                  : "md:grid-cols-[5.25rem_minmax(0,1fr)_10rem]"
              )}
            >
              {timed && <span className="col-span-2 font-mono text-sm text-foreground tabular-nums md:col-span-1">{s.time}</span>}
              <Speakers speakers={s.speakers} />
              {/* The company's logo at the row's right end (design lead, 2026-12-05); on phones beside the faces. */}
              <span className="flex justify-end md:order-last">
                {s.logo && hasBrandLogo(s.logo) ? (
                  <BrandLogo id={s.logo} optical={{ area: 1600, max: 32 }} className="max-w-40 text-muted-foreground" />
                ) : (
                  <span className="font-display text-lg font-medium tracking-tight text-muted-foreground">{s.company}</span>
                )}
              </span>
              <div className="col-span-2 flex flex-col gap-2 md:col-span-1">
                <h3 className={cn(heading.card, "text-lg")}>{s.title}</h3>
                <p className={type.small}>
                  {(s.byline ? [s.byline] : s.speakers.map(lineOf)).map((p, i, lines) => (
                    <span key={p} className="block">
                      {p}
                      {i < lines.length - 1 && <span className="sr-only">; </span>}
                    </span>
                  ))}
                </p>
                {s.track && (
                  <Badge variant="outline">
                    {s.track}
                  </Badge>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <ol className={cn("grid gap-(--web-card-gap) sm:grid-cols-2", tracks.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          {tracks.map((t, i) => (
            <Plate as="li" key={t.title} className="flex min-h-48 flex-col justify-between gap-8 rounded-xl p-6">
              <div className="flex items-center justify-between">
                {t.icon && <IconTile name={t.icon} tone={toneAt(i)} />}
                <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className={heading.card}>{t.title}</h3>
                {t.text && <p className={type.small}>{t.text}</p>}
              </div>
            </Plate>
          ))}
        </ol>
      )}
    </Section>
  )
}

const lineOf = (speaker: EventSpeaker) => (typeof speaker === "string" ? speaker : speaker.line)

// A talk's speakers as avatars at the row's left (design lead, 2026-12-05), overlapping when there are two: each
// speaker's photo when the event gives one, their initials when it doesn't, never a stock face.
function Speakers({ speakers }: { speakers: EventSpeaker[] }) {
  return (
    <AvatarGroup aria-hidden className="-space-x-3">
      {speakers.map((speaker) => {
        const line = lineOf(speaker)
        const name = line.split(",")[0]!
        return (
          <Avatar key={line} className="size-12">
            {typeof speaker !== "string" && <AvatarImage src={speaker.photo} alt="" width={48} height={48} />}
            <AvatarFallback className="font-mono text-sm">
              {name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </AvatarFallback>
          </Avatar>
        )
      })}
    </AvatarGroup>
  )
}
