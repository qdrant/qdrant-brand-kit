import { diagramStyles } from "@qdrant/web/visuals/diagrams/kit"

import { SpecimenPlate } from "@/components/diagrams/styles-view"

export const metadata = { title: "Kit · Diagrams · Qdrant Studio" }

// The kit's parts in today's style (Signature), in dark and light.
export default function DiagramsKit() {
  const signature = diagramStyles[0]!
  return (
    <section className="flex flex-col gap-4">
      <p className="max-w-3xl text-sm text-muted-foreground">
        Every part in today&apos;s style (Signature): points (quiet, matched,
        the key one), the query, results, a vector, shards, a node, a lit
        container, a zone, connectors, the one path that matters, links and
        replicas, and the readout chip. Amaranth marks only the key result.
      </p>
      <div className="flex flex-wrap gap-6">
        <SpecimenPlate style={signature} specimen="parts" theme="dark" />
        <SpecimenPlate style={signature} specimen="parts" theme="light" />
      </div>
    </section>
  )
}
