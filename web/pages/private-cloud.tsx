"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import {
  privateAbout,
  privateContact,
  privateFit,
  privateHero,
  privateIncluded,
  privateUseCases,
} from "../content/private-cloud"
import { deployChooser } from "../content/sections"
import { footer, menus, navActions } from "../content/site"
import { Bento } from "../sections/bento"
import { Cta } from "../sections/cta"
import { FeatureGrid } from "../sections/feature-grid"
import { FeatureRows } from "../sections/feature-rows"
import { Footer } from "../sections/footer"
import { Hero } from "../sections/hero"
import { Navbar } from "../sections/navbar"
import { Stats } from "../sections/stats"
import { tabClass } from "../lib/tabs"
import { PrivateOps, type PrivateOpsVariant } from "../visuals/diagrams/styled/private-ops"
import { DataPrivacyDiagram, PrivateCloudHero } from "../visuals/private-cloud"

// The Qdrant Private Cloud page of qdrant.tech (/private-cloud/, read 2026-11-26), built from the section library like
// the home page (design lead, 2026-11-26): its copy from content/private-cloud.ts, word for word, and its image redrawn
// (web/visuals/private-cloud.tsx). The logo grid is two full rows of eight, under the wall's short heading with See more
// customers on its right (design lead, 2026-12-09).
export function PrivateCloudPage() {
  // Two mocks for review (2026-12-09): the anonymized use cases alone, or with the how-to-choose block under them.
  const [chooser, setChooser] = React.useState(true)
  // Three options for the "What You Operate" visual (proposal, 2026-12-10, for the design lead), drawn with
  // @qdrant/diagrams; the tray at the bottom left switches them.
  const [ops, setOps] = React.useState<PrivateOpsVariant>("layers")
  return (
    <main
      data-web
      data-context="marketing"
      className="bg-background text-foreground"
    >
      <Navbar menus={menus} {...navActions} />
      <Hero
        layout="centered"
        {...privateHero}
        visual={<PrivateCloudHero />}
        visualFrame="none"
      />
      <FeatureRows
        rows={[{ ...privateAbout, visual: <DataPrivacyDiagram /> }]}
      />
      <Bento layout="cards" media={false} header={{ title: privateIncluded.title, description: privateIncluded.description, action: privateIncluded.action }} cards={privateIncluded.cards} />
      <Stats layout="cards" header={{ title: privateUseCases.title }} items={privateUseCases.cards} />
      <FeatureRows rows={[{ ...privateFit, visual: <PrivateOps variant={ops} />, visualFrame: "none" }]} />
      {chooser && (
        <FeatureGrid header={{ title: deployChooser.title, description: deployChooser.description }} items={deployChooser.items} columns={3} appearance="cards" marker="icon" tones="mixed" />
      )}
      <Cta layout="band" {...privateContact} />
      <Footer variant="full" {...footer} />
      <div className="web-tray fixed bottom-4 left-4 z-50 flex items-center gap-1 rounded-(--qd-radius-md) p-2 text-xs shadow-lg">
        <span className="px-1 text-muted-foreground">What You Operate visual (proposal)</span>
        {(["layers", "resource", "zones"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={ops === v} onClick={() => setOps(v)} className={cn(tabClass(ops === v), "px-2 py-1 text-xs capitalize")}>
            {v}
          </button>
        ))}
      </div>
      <div className="web-tray fixed right-4 bottom-4 z-50 flex items-center gap-1 rounded-(--qd-radius-md) p-2 text-xs shadow-lg">
        <span className="px-1 text-muted-foreground">Chooser block</span>
        {[true, false].map((on) => (
          <button key={String(on)} type="button" aria-pressed={chooser === on} onClick={() => setChooser(on)} className={cn(tabClass(chooser === on), "px-2 py-1 text-xs")}>
            {on ? "On" : "Off"}
          </button>
        ))}
      </div>
    </main>
  )
}
