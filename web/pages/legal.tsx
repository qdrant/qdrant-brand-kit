import type { ProseBlock } from "../content/listings"
import {
  impressum,
  privacyPolicy,
  recruitmentPrivacyPolicy,
  termsAndConditions,
} from "../content/legal"
import { footer, menus, navActions } from "../content/site"
import { Footer } from "../sections/footer"
import { Legal } from "../sections/legal"
import { Navbar } from "../sections/navbar"

// The legal pages of qdrant.tech (/legal/, read 2026-12-02), built from the section library: each one long read, set as
// the legal section with its contents beside it, like the Bug Bounty page. Their copy is in content/legal.ts, word for
// word (the Impressum in German, as on the site).
function LegalPage({ doc }: { doc: { title: string; contentsTitle: string; blocks: ProseBlock[] } }) {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Legal title={doc.title} contentsTitle={doc.contentsTitle} blocks={doc.blocks} />
      <Footer variant="full" {...footer} />
    </main>
  )
}

export function PrivacyPolicyPage() {
  return <LegalPage doc={privacyPolicy} />
}

export function TermsPage() {
  return <LegalPage doc={termsAndConditions} />
}

export function ImpressumPage() {
  return <LegalPage doc={impressum} />
}

export function RecruitmentPrivacyPolicyPage() {
  return <LegalPage doc={recruitmentPrivacyPolicy} />
}
