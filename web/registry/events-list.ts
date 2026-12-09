import { EventsList, type EventsListProps } from "../sections/events-list"
import { events } from "../content/listings"
import { defineSection } from "./types"

export const eventsList = defineSection<EventsListProps>({
  id: "events-list",
  name: "Events list",
  category: "listings",
  summary: "Upcoming and past events with a date block in mono, the type, title, place and a link out, as rows reaching the rails.",
  file: "events-list",
  component: EventsList,
  variants: [
    {
      id: "list",
      name: "List",
      description: "The upcoming event and recent past ones as rows reaching the rails (/events/).",
      props: { upcomingTitle: events.upcomingTitle, upcoming: events.upcoming, pastTitle: events.pastTitle, past: events.past },
    },
  ],
  docs: {
    use: [
      "The events page, or a community page's next events. For one big event, use a Hero.",
    ],
    rules: [
      "Upcoming first, soonest first; past after, newest first.",
      "The date block is mono: month, day and weekday. The year shows beside the type.",
      "The date block sits on an icon tile's material: indigo's tint, its 1px edge and the soft light from the bottom, the month and weekday in indigo's text step, the day in the text color (design lead, 2026-12-05).",
      "The place leads with a Lucide icon, a map pin, or a video camera for an online event (Virtual, Online), and every row's place starts at the same edge, with a link or without (design lead, 2026-12-05).",
      "Each event links out to its own page (Luma, YouTube). An event without a page has no link.",
      "Descriptions keep their first sentence or two; the event's page has the rest.",
    ],
    anatomy: [
      { part: "Heading", note: "Optional." },
      { part: "Group title", note: "Upcoming or past, a kicker with the brandmark's cube and the count." },
      { part: "Date block", note: "Month, day, weekday, in mono." },
      { part: "Type, title and line", note: "The type as a mono tag." },
      { part: "Place and time", note: "An icon, where, and when if the site says." },
      { part: "Link out", note: "The whole row, with an arrow." },
    ],
    props: [
      { name: "upcoming, past", type: "{ date (ISO), type, title, text?, location, time?, href }[]", note: "The events." },
      { name: "upcomingTitle, pastTitle", type: "string", note: "The groups' titles." },
      { name: "header", type: "{ kicker?, title, description? }", note: "Optional." },
    ],
  },
  fields: [],
})
