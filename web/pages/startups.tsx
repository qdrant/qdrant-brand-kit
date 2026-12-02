import { footer, menus, navActions } from "../content/site"
import {
  startupsBenefits,
  startupsFaq,
  startupsForm,
  startupsHero,
} from "../content/startups"
import { Bento } from "../sections/bento"
import { Faq } from "../sections/faq"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { SignupForm } from "../sections/signup-form"

// The Startup Program page of qdrant.tech (/qdrant-for-startups/, read 2026-12-02), built from the section library
// (design lead, 2026-12-02): the hero (its visual comes with the hero graphics, a proposal), the three benefits as a
// bento (one wide card, two halves), the application form (#form, where both Apply Now buttons go) and the questions.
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
      <Bento
        layout="cards"
        header={{
          title: startupsBenefits.title,
          action: startupsBenefits.action,
        }}
        cards={startupsBenefits.cards}
      />
      <SignupForm
        id="form"
        layout="application"
        header={{ title: startupsForm.title }}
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
