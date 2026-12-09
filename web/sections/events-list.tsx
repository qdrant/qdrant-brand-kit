import { ArrowUpRight, MapPin, Video } from "lucide-react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { EventItem } from "../content/listings"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"
import { Cube } from "../lib/node"

export type EventsListProps = SectionProps & {
  // One event per row, reaching the rails. The cards layout was rejected (design lead, 2026-12-05).
  header?: HeaderProps
  upcomingTitle?: string
  upcoming?: EventItem[]
  pastTitle?: string
  past?: EventItem[]
}

// "2026-11-24" as its parts, in English, read in UTC so the day never shifts.
function dateParts(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...o, timeZone: "UTC" }).format(d)
  return { weekday: part({ weekday: "short" }), month: part({ month: "short" }), day: part({ day: "numeric" }), year: part({ year: "numeric" }) }
}

// The date on an icon tile's material (design lead, 2026-12-05): indigo's tint, its 1px edge and the soft light from
// the bottom, the month and weekday in the family's text step (AA), the day in the text color.
function DateBlock({ iso, className }: { iso: string; className?: string }) {
  const p = dateParts(iso)
  return (
    <time dateTime={iso} className={cn("web-icon-tile web-tone-indigo flex w-16 shrink-0 flex-col items-center rounded-lg py-2 font-mono leading-none", className)}>
      <span className="text-[11px] text-(--tone-text) uppercase">{p.month}</span>
      <span className="py-1.5 text-2xl text-foreground tabular-nums">{p.day}</span>
      <span className="text-[11px] text-(--tone-text) uppercase">{p.weekday}</span>
    </time>
  )
}

function TypeTag({ value }: { value: string }) {
  return <span className="rounded-sm border border-(--web-line) px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground uppercase">{value}</span>
}

const outside = (href: string) => href.startsWith("http")
// An event held online, by its place: "Virtual", "Virtual, global", "Online".
const online = (location: string) => /^(virtual|online)\b/i.test(location)

// Events the site doesn't link (href "#") render without a link.
function Row({ event }: { event: EventItem }) {
  const link = event.href !== "#"
  const Tag = link ? "a" : "div"
  return (
    <li className="web-rule web-bleed">
      <Tag
        {...(link ? { href: event.href } : {})}
        {...(outside(event.href) ? { target: "_blank", rel: "noreferrer" } : {})}
        className="group grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 py-6 outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color) md:grid-cols-[auto_minmax(0,1fr)_14rem_1.25rem] md:items-center md:gap-x-8"
      >
        <DateBlock iso={event.date} className="self-start md:self-center" />
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <TypeTag value={event.type} />
            <span className="font-mono text-xs text-muted-foreground">{dateParts(event.date).year}</span>
          </div>
          <h3 className={cn(heading.card, link && "group-hover:text-(--web-link)")}>{event.title}</h3>
          {event.text && <p className={cn(type.small, "line-clamp-2")}>{event.text}</p>}
        </div>
        {/* The place leads with an icon, a pin or a video camera for an online event, and every row's place starts at
            the same edge: the arrow's column keeps its 20px when a row has no link (design lead, 2026-12-05). */}
        <p className={cn(type.small, "col-start-2 flex items-start gap-2 md:col-start-auto")}>
          {online(event.location) ? (
            <Video aria-hidden className="mt-[calc((1lh-1rem)/2)] size-4 shrink-0 text-muted-foreground" />
          ) : (
            <MapPin aria-hidden className="mt-[calc((1lh-1rem)/2)] size-4 shrink-0 text-muted-foreground" />
          )}
          <span>
            <span className="text-foreground">{event.location}</span>
            {event.time && <span className="ml-2 font-mono text-xs">{event.time}</span>}
          </span>
        </p>
        {link && (
          <ArrowUpRight aria-hidden className="hidden size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--web-indigo) md:block" />
        )}
      </Tag>
    </li>
  )
}

function Group({ title, events }: { title?: string; events: EventItem[] }) {
  if (!events.length) return null
  return (
    // The group's name is a kicker, not a heading (2026-12-05): 12px mono reads as a label, so it's a labeled section
    // with its name in a <p>, the way SectionHeader sets a kicker.
    <section aria-label={title} className="flex flex-col gap-6">
      {title && (
        <p className={cn(type.kicker, "flex items-start gap-2.5")}>
          <span className="flex h-[1lh] shrink-0 items-center">
            <Cube />
          </span>
          {title}
          <span className="font-mono tabular-nums">{events.length}</span>
        </p>
      )}
      <ul className="flex flex-col [&>li:last-child]:border-b [&>li:last-child]:border-(--web-line)">
        {events.map((event) => (
          <Row key={event.date + event.title} event={event} />
        ))}
      </ul>
    </section>
  )
}

// Upcoming and past events (2026-11-21): each with a date block in mono, its type, title, place and a link out.
// Rows reach the rails, like the page's own lines.
export function EventsList({
  header,
  upcomingTitle,
  upcoming = [],
  pastTitle,
  past = [],
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: EventsListProps) {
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
      {header && <SectionHeader kicker={header.kicker} title={header.title} description={header.description} />}
      <div className="flex flex-col gap-16">
        <Group title={upcomingTitle} events={upcoming} />
        <Group title={pastTitle} events={past} />
      </div>
    </Section>
  )
}
