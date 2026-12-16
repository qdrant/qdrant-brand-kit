import {
  ragGuideAbout,
  ragGuideAsk,
  ragGuideCta,
  ragGuideDeepDive,
  ragGuideForm,
  ragGuideHero,
  ragGuideWhy,
} from "../content/rag-evaluation-guide"
import { customers } from "../content/sections"
import { footer, navActions } from "../content/site"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { SignupForm } from "../sections/signup-form"
import { LpDiagram } from "../visuals/lp"
import { Page } from "../lib/page"

// The RAG evaluation guide's landing page (/rag/rag-evaluation-guide/), reskinned in the new kit (Dec 10 review), in
// the live page's order: hero, the form, how to evaluate, the stages (the RAG diagram in place of the stages image),
// why evaluate and the frameworks, what the guide covers, the closing band, the customers' logos. One ask, the download.
export function RagEvaluationGuidePage() {
  return (
    <Page>
      <Navbar login={navActions.login} start={ragGuideAsk} />
      {/* No dust behind the hero: a page people come to for a task (pricing, security, forms, directories) stays plain (design lead, 2026-12-14). */}
      <Hero pattern={[]} layout="centered" {...ragGuideHero} primary={ragGuideAsk} />
      <SignupForm
        id="form"
        header={{ title: ragGuideForm.title }}
        benefitsTitle={ragGuideForm.benefitsTitle}
        benefits={ragGuideForm.benefits}
        form={ragGuideForm.form}
      />
      {/* The diagram as wide as the form above it, on the form's columns (2026-12-15). */}
      <FeatureRows
        split="form"
        rows={[
          {
            title: ragGuideAbout.title,
            text: `${ragGuideAbout.text} ${ragGuideAbout.listTitle}`,
            points: ragGuideAbout.list.map((text) => ({ text })),
            visual: <LpDiagram id="rag" />,
          },
        ]}
      />
      <FeatureGrid header={{ title: ragGuideAbout.subtitle }} items={ragGuideAbout.stages} columns={3} appearance="cards" marker="icon" />
      <FeatureGrid header={{ title: ragGuideWhy.title, description: ragGuideWhy.description }} items={ragGuideWhy.items} columns={3} appearance="cards" marker="icon" />
      <FeatureGrid
        header={{ title: ragGuideWhy.frameworksTitle, description: ragGuideWhy.frameworksDescription }}
        items={ragGuideWhy.frameworks}
        columns={2}
        appearance="cards"
        marker="none"
      />
      <FeatureGrid header={{ title: ragGuideDeepDive.title }} items={ragGuideDeepDive.items} columns={3} appearance="cells" marker="icon" />
      {/* No globe: the logos and a minimal footer follow, with no cards to hide its lower half (sections/cta.tsx, visual). */}
      <Cta layout="closing" {...ragGuideCta} primary={ragGuideAsk} visual={null} />
      <LogoCloud layout="marquee" logos={customers.home} />
      <Footer variant="minimal" {...footer} />
    </Page>
  )
}
