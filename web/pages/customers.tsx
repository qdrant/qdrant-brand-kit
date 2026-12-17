import { customerLogos } from "../content/customer-logos"
import {
  customerDirectory,
  customersContact,
  customersFeatured,
  customersGetStarted,
  customersHeader,
  customersLogoRow,
} from "../content/customers"
import { footer, menus, navActions } from "../content/site"
import { Cta } from "../sections/cta"
import { FilterableIndex } from "../sections/filterable-index"
import { Footer } from "../sections/footer"
import { LogoCloud } from "../sections/logo-cloud"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"
import { Stats } from "../sections/stats"
import { Page } from "../lib/page"

// The Customers page of qdrant.tech (/customers/, read 2026-12-02), built from the section library: the header with its
// kicker and Talk to Sales, the four featured customers as cards (each its logo and result, with no link, as on the
// site), the logo row as a marquee (17 logos, more than a row holds), every case study in the filterable index with the
// site's filters, then "Get started for free" and the contact line as the closing calls to action. Its copy is in
// content/customers.ts, word for word.
export function CustomersPage() {
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      <PageHeader layout="simple" {...customersHeader} />
      <Stats
        layout="cards"
        items={customersFeatured.map((c) => ({ company: c.name, logo: c.logo, text: c.text }))}
      />
      <LogoCloud
        layout="marquee"
        logos={customersLogoRow.map((id) => ({ name: customerLogos.find((l) => l.id === id)?.name ?? id, logo: id }))}
      />
      <FilterableIndex
        filterTitle={customerDirectory.filterTitle}
        groups={customerDirectory.groups}
        searchPlaceholder={customerDirectory.searchPlaceholder}
        clearLabel={customerDirectory.clearLabel}
        sortLabel={customerDirectory.sortLabel}
        sorts={customerDirectory.sorts}
        countLabel={["story", "stories"]}
        items={customerDirectory.items}
      />
      {/* The contact band before the closing call to action, which closes the page right before the footer, its globe's
          lower half behind the footer's cards (design lead, 2026-12-14; after it until then). */}
      <Cta layout="band" {...customersContact} />
      <Cta layout="closing" {...customersGetStarted} />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
