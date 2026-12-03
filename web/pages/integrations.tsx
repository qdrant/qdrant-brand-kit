import { integrationsRequest } from "../content/integrations"
import { integrationDirectory, integrationsHeader } from "../content/listings"
import { footer, menus, navActions } from "../content/site"
import { Contact } from "../sections/contact"
import { Footer } from "../sections/footer"
import { IntegrationsDirectory } from "../sections/integrations-directory"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"

// The Integrations page of qdrant.tech (/integrations/, read 2026-12-02), built from the section library (design lead,
// 2026-12-02): the page header, the directory of all 81 integrations with its search and categories, and the request
// form (#request-integration). Its copy is in content/listings.ts and content/integrations.ts.
export function IntegrationsPage() {
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <PageHeader {...integrationsHeader} />
      <IntegrationsDirectory {...integrationDirectory} />
      <Contact id="request-integration" titleAs="h2" {...integrationsRequest} />
      <Footer variant="full" {...footer} />
    </main>
  )
}
