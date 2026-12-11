"use client"

import {
  brands,
  defaultStyle,
  kitParts,
  kitPartsMore,
} from "@qdrant/diagrams/kit"

import { BrandCollection } from "./brand-collection"
import { InteractiveExample } from "./interactive-example"
import { PartsCatalog } from "./parts-catalog"
import { SpecimenPlate } from "./specimens"

// The Kit tab: the marks on one sheet, then every composite part on its own example, in Plated, the default style, in
// its own family. No style or family switch and no home preview since 2026-12-11 (design lead): diagrams use every
// color by what it means, not one family.
export function KitView() {
  const style = defaultStyle
  const family = style.tone
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">Marks</h2>
          <p className="text-sm text-muted-foreground">
            Points (quiet, matched, the key one), the query, results, a vector,
            shards, a node, a lit container, a zone, connectors, the one path
            that matters, links and replicas, and the readout chip, in dark and
            light. Amaranth marks only the key result.
          </p>
        </div>
        <div className="flex flex-wrap gap-6">
          <SpecimenPlate
            style={style}
            specimen="parts"
            theme="dark"
            tone={family}
          />
          <SpecimenPlate
            style={style}
            specimen="parts"
            theme="light"
            tone={family}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">
            Parts · {kitParts.length + kitPartsMore.length}
          </h2>
          <p className="text-sm text-muted-foreground">
            What Qdrant&apos;s article and docs figures (the 180 HTML figures on
            qdrant.tech) and developer tools&apos; diagrams (workflow builders,
            schema visualizers, trace waterfalls, service maps) are built from:
            cards, tables, annotations, layout, time and data. Each part on its
            own example, in the studio&apos;s theme (the moon and sun switch
            it).
          </p>
        </div>
        <PartsCatalog style={style} tone={family} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">
            Brandmarks · {Object.keys(brands).length}
          </h2>
          <p className="text-sm text-muted-foreground">
            When a diagram names a tool that works with Qdrant, its label leads
            with that tool&apos;s mark, in the label&apos;s color; Qdrant&apos;s
            own parts lead with the Qdrant brandmark, in amaranth. Only tools
            developers use with Qdrant, never a competitor. A label calls a mark
            up by its name (hover a mark for the names and its source); a tool
            that isn&apos;t here keeps a plain label.
          </p>
        </div>
        <BrandCollection />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">Interactive figure</h2>
          <p className="text-sm text-muted-foreground">
            About 110 of the 180 figures on qdrant.tech work like this: a row of
            choices above the drawing (a mode, a step, a setting), and a status
            line under it that says in words what the drawing shows, read out to
            screen readers and keeping its height so the page never jumps.{" "}
            <code className="font-mono text-xs">DiagramFigure</code>{" "}
            (diagrams/figure.tsx) gives any diagram that frame, with the design
            system&apos;s toggle group.
          </p>
        </div>
        <InteractiveExample style={style} tone={family} />
      </section>
    </div>
  )
}
