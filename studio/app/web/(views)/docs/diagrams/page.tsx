import Link from "next/link"

import { diagramStyles } from "@qdrant/web/visuals/diagrams/kit"

import { DocsSidebar } from "@/components/web/docs-sidebar"
import { DiagramGallery } from "@/components/web/diagrams/gallery"
import { SpecimenPlate } from "@/components/web/diagrams/styles-view"

export const metadata = { title: "Diagrams · Web · Qdrant Studio" }

// The diagram system (design lead, 2026-11-30, workstream E): the kit's parts, the styles being explored, and every
// diagram on the website today, by page.
export default function Diagrams() {
  const signature = diagramStyles[0]!
  return (
    <div className="flex min-h-0 flex-1">
      <DocsSidebar current="diagrams" />
      <div className="flex min-w-0 flex-1 flex-col gap-12 bg-background p-8 text-foreground">
        <header className="flex max-w-3xl flex-col gap-3">
          <p className="font-mono text-xs text-muted-foreground uppercase">
            Website · exploring
          </p>
          <h1 className="text-3xl font-semibold">Diagrams</h1>
          <p className="text-muted-foreground">
            The website&apos;s graphics are diagrams, true to the docs.
            They&apos;re drawn with one kit,{" "}
            <code className="font-mono text-sm">web/visuals/diagrams/kit</code>:
            its sizes, marks, connectors, chips, fields and motion, drawn in a
            style. The kit and its values are a proposal until the design lead
            decides each part; the decided rules go into the Guidelines.
          </p>
        </header>

        <section className="flex flex-col gap-4">
          <div className="flex max-w-3xl flex-col gap-1">
            <h2 className="text-xl font-semibold">The kit</h2>
            <p className="text-sm text-muted-foreground">
              Every part in today&apos;s style (Signature): points (quiet,
              matched, the key one), the query, results, a vector, shards, a
              node, a lit container, a zone, connectors, the one path that
              matters, links and replicas, and the readout chip. Amaranth marks
              only the key result.
            </p>
          </div>
          <div className="flex flex-wrap gap-6">
            <SpecimenPlate style={signature} specimen="parts" theme="dark" />
            <SpecimenPlate style={signature} specimen="parts" theme="light" />
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex max-w-3xl flex-col gap-1">
            <h2 className="text-xl font-semibold">Styles</h2>
            <p className="text-sm text-muted-foreground">
              {diagramStyles.length} looks for the kit, from sci-fi, space and
              modern references: materials, fields, marks, connectors and
              motion, each on the same four diagrams.
            </p>
          </div>
          <Link
            href="/web/docs/diagrams/styles"
            className="w-fit rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Compare the {diagramStyles.length} styles
          </Link>
        </section>

        <DiagramGallery />
      </div>
    </div>
  )
}
