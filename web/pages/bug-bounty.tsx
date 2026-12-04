import { bugBountyBlocks, bugBountyTitle } from "../content/bug-bounty"
import { footer, menus, navActions } from "../content/site"
import { Footer } from "../sections/footer"
import { Legal } from "../sections/legal"
import { Navbar } from "../sections/navbar"

// The Bug Bounty page of qdrant.tech (/security/bug-bounty-program/, read 2026-12-02), built from the section library
// (design lead, 2026-12-02): one long read, set as the legal section, with its contents beside it. Its copy is in
// content/bug-bounty.ts, word for word.
export function BugBountyPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Legal title={bugBountyTitle} blocks={bugBountyBlocks} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
