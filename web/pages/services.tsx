import {
  servicesBuild,
  servicesForm,
  servicesHero,
  servicesPartners,
  servicesSteps,
} from "../content/services"
import { footer, menus, navActions } from "../content/site"
import { Contact } from "../sections/contact"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { Steps } from "../sections/steps"

// The Services page of qdrant.tech (/services/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the hero, the certified partners, what they help build, how it works and the project form (#form).
// Its copy is in content/services.ts.
export function ServicesPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Hero layout="centered" pattern={["space"]} {...servicesHero} />
      <LogoCloud layout="grid" {...servicesPartners} />
      <FeatureGrid
        header={{
          title: servicesBuild.title,
          description: servicesBuild.description,
        }}
        items={servicesBuild.items}
        appearance="cards"
        marker="number"
      />
      <Steps
        layout="row"
        header={{
          title: servicesSteps.title,
          description: servicesSteps.description,
        }}
        steps={servicesSteps.steps}
      />
      <Contact id="form" titleAs="h2" {...servicesForm} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
