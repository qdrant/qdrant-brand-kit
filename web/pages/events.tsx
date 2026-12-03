import { newsletter } from "../content/conversion"
import { eventsHeader, eventsPage } from "../content/events"
import { footer, menus, navActions } from "../content/site"
import { EventsList } from "../sections/events-list"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { Newsletter } from "../sections/newsletter"
import { PageHeader } from "../sections/page-header"

// The Events page of qdrant.tech (/events/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): a page header (the site's page has none; its label is the title), the upcoming and past events, and the
// newsletter. Its copy is in content/events.ts, word for word.
export function EventsPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader {...eventsHeader} />
      <EventsList layout="list" {...eventsPage} />
      <Newsletter layout="band" {...newsletter} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
