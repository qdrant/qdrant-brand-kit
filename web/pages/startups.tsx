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

// The Startup Program page of qdrant.tech (/qdrant-for-startups/, read 2026-12-02), built from the section library
// (design lead, 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the application form
// (#form, where the hero's Apply Now goes) with the three benefits beside it, and the questions.
// Its copy is in content/startups.ts.
export function StartupsPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Hero layout="centered" pattern={["space"]} {...startupsHero} />
      <SignupForm
        id="form"
        layout="application"
        header={{ title: startupsForm.title }}
        benefitsTitle={startupsBenefits.title}
        benefits={startupsBenefits.cards}
        form={startupsForm.form}
      />
      <Faq
        layout="narrow"
        header={{ title: startupsFaq.title }}
        items={startupsFaq.items}
      />
      <Footer variant="full" {...footer} />
    </main>
  )
}
