import { notFoundPage } from "../content/listings"
import { footer, menus, navActions } from "../content/site"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { NotFound } from "../sections/not-found"
import { Page } from "../lib/page"

// qdrant.tech's 404 page (2026-12-16), built from the section library: the navbar, the Not Found section (the 404 in
// dust with its rocket, the message and two ways out, in space from top to bottom) and the footer. Its copy is in
// content/listings.ts (notFoundPage).
export function NotFoundPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      <NotFound {...notFoundPage} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
