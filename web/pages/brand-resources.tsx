import { cn } from "@qdrant/design-system/lib/utils"

import {
  brandColors,
  brandLogos,
  brandResourcesHeader,
  brandTrademarks,
  brandTypography,
  type BrandLogo,
} from "../content/brand-resources"
import { footer, menus, navActions } from "../content/site"
import { AnchorNav } from "../sections/anchor-nav"
import { FeatureGrid } from "../sections/feature-grid"
import { Footer } from "../sections/footer"
import { Navbar } from "../sections/navbar"
import { PageHeader } from "../sections/page-header"
import { Page } from "../lib/page"
import { ArrowLink } from "../lib/arrow-link"
import { PngDownload } from "../lib/png-download"

// The kit's logo files, served to the studio from brand-assets/logo (content/brand-resources.ts).
const LOGOS = "/repo/brand-assets/logo"

// A logo on the background it's made for, the same in both themes: the dark one on the dark page color, the light one
// on white. The white logo, for patterns and images, shows on the dark page color too.
function LogoPreview({ logo }: { logo: BrandLogo }) {
  const light = logo.background === "light"
  return (
    <div className={cn("grid aspect-[2/1] place-items-center", light ? "bg-neutral-0" : "bg-neutral-950")}>
      <img src={`${LOGOS}/${logo.file}`} alt="" className="h-10 w-auto max-w-[70%]" />
    </div>
  )
}

// A color's swatch, by its palette token, the same in both themes.
const swatches: Record<string, string> = {
  "amaranth-600": "bg-amaranth-600",
  "indigo-600": "bg-indigo-600",
  "neutral-950": "bg-neutral-950",
  "neutral-0": "bg-neutral-0",
}

const fonts = { display: "font-display", sans: "font-sans", mono: "font-mono" }

const logoItem = (logo: BrandLogo) => ({
  title: logo.name,
  text: logo.text,
  cover: <LogoPreview logo={logo} />,
  // The SVG and, drawn from it, a PNG (design lead, 2026-12-15).
  actions: (
    <>
      <ArrowLink href={`${LOGOS}/${logo.file}`} download className="text-sm">
        {brandLogos.download}
      </ArrowLink>
      <PngDownload src={`${LOGOS}/${logo.file}`} filename={logo.file.replace(/\.svg$/, ".png")} className="text-sm">
        {brandLogos.downloadPng}
      </PngDownload>
    </>
  ),
})

// The Brand Resources page of qdrant.tech (/brand-resources/), rewritten from the brand kit (design lead, 2026-12-02;
// content/brand-resources.ts): the header and its anchor nav, the logos and the brandmark with their SVG downloads,
// the colors with their swatches, the three cuts of Mona Sans with a specimen each, and the trademark text. Built from
// the section library: feature grids with a cover on each card.
export function BrandResourcesPage() {
  const [logo, colors, typography, trademarks] = brandResourcesHeader.nav
  return (
    <Page>
      <Navbar menus={menus} {...navActions} />
      <PageHeader layout="simple" title={brandResourcesHeader.title} description={brandResourcesHeader.description} />
      <AnchorNav items={brandResourcesHeader.nav} />
      <FeatureGrid
        id={logo && brandLogos.id}
        header={{ title: brandLogos.title, description: brandLogos.description }}
        items={brandLogos.logos.map(logoItem)}
        columns={4}
        appearance="cards"
        marker="none"
      />
      <FeatureGrid
        header={{ title: brandLogos.markTitle, description: brandLogos.markDescription }}
        items={brandLogos.marks.map(logoItem)}
        columns={3}
        appearance="cards"
        marker="none"
      />
      <FeatureGrid
        id={colors && brandColors.id}
        header={{ title: brandColors.title, description: `${brandColors.description} ${brandColors.supporting}` }}
        items={brandColors.colors.map((c) => ({
          title: c.name,
          tag: `${c.hex} · ${c.token}`,
          text: c.text,
          cover: <div className={cn("aspect-[2/1]", swatches[c.token])} />,
        }))}
        columns={4}
        appearance="cards"
        marker="none"
      />
      <FeatureGrid
        id={typography && brandTypography.id}
        header={{ title: brandTypography.title, description: brandTypography.description, action: brandTypography.download }}
        items={brandTypography.families.map((f) => ({
          title: f.name,
          text: f.use,
          cover: (
            // 2:1, taller when a narrow card's specimen needs it: clipped, its lines ran into each other at 768 to
            // 1100px (responsiveness check). Each line still ends in an ellipsis.
            <div className={cn("flex aspect-[2/1] flex-col justify-center gap-2 px-6 py-4 text-foreground", fonts[f.font])}>
              <span className="text-5xl leading-none">{brandTypography.specimen[0]}</span>
              <span className="truncate text-sm text-muted-foreground">{brandTypography.specimen[1]}</span>
              <span className="truncate text-sm text-muted-foreground">{brandTypography.specimen[2]}</span>
              <span className="truncate text-sm text-muted-foreground">{brandTypography.specimen[3]}</span>
            </div>
          ),
        }))}
        columns={3}
        appearance="cards"
        marker="none"
      />
      <FeatureGrid
        id={trademarks && brandTrademarks.id}
        header={{ title: brandTrademarks.title, description: brandTrademarks.text.join("\n\n") }}
        items={[]}
      />
      <Footer variant="full" {...footer} />
    </Page>
  )
}
