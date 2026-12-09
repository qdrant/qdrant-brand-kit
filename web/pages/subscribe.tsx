import type { FormSpec } from "../content/conversion"
import { footer, menus, navActions } from "../content/site"
import { subscribe, subscribeConfirmation } from "../content/subscribe"
import { Contact } from "../sections/contact"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"

// The Subscribe page of qdrant.tech (/subscribe/, read 2026-12-02), built from the section library: the sign-up's title
// and line beside its one-field form, set as the contact section, its form in a tray. The site's astronaut image is
// left out; the Space pattern, the heroes' pattern, takes its place (content/subscribe.ts). The field's label, Email,
// is for screen readers and the form; the site shows only the placeholder.
const subscribeForm: FormSpec = {
  fields: [{ name: "email", label: "Email", type: "email", required: true, placeholder: subscribe.placeholder }],
  submit: subscribe.submit,
}

export function SubscribePage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Contact
        pattern={["space"]}
        title={subscribe.title}
        description={subscribe.description}
        form={subscribeForm}
      />
      {/* The page is the sign-up, so the footer leaves out its own: one sign-up at a time (design lead, 2026-12-09). */}
      <Footer variant="full" {...footer} newsletter={undefined} />
    </main>
  )
}

// The page the sign-up leads to (try.qdrant.tech/subscribed-typ, read 2026-12-02): the thanks and what to expect, the
// five reading picks as cards with the site's Read more, and Try Qdrant as the closing call to action.
export function SubscribeConfirmationPage() {
  const { title, description, reading, readMore, cta } = subscribeConfirmation
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader layout="simple" title={title} description={description} />
      <FeatureGrid
        items={reading.map((r) => ({ title: r.title, text: r.text, link: { label: readMore, href: r.href } }))}
        columns={3}
        appearance="cards"
        marker="none"
      />
      <Cta layout="centered" {...cta} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
