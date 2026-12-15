import { footer, menus, navActions } from "../content/site"
import {
  startupsBenefits,
  startupsFaq,
  startupsForm,
  startupsHero,
} from "../content/startups"
import { Faq } from "../sections/faq"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { SignupForm } from "../sections/signup-form"
import { Page } from "../lib/page"

// The Startup Program page of qdrant.tech (/qdrant-for-startups/, read 2026-12-02), built from the section library
// (design lead, 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the application form
// (#form, where the hero's Apply Now goes) with the three benefits beside it, and the questions.
// Its copy is in content/startups.ts.
export function StartupsPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      {/* No dust behind the hero: a page people come to for a task (pricing, security, forms, directories) stays plain (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" {...startupsHero} />
      <SignupForm
        id="form"
        layout="application"
        header={{ title: startupsForm.title }}
        benefitsTitle={startupsBenefits.title}
        benefits={startupsBenefits.cards}
        form={startupsForm.form}
      />
      <Faq
        layout="split"
        header={{ title: startupsFaq.title }}
        items={startupsFaq.items}
      />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
