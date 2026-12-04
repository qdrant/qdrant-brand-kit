import { StylesOverview } from "@/components/diagrams/styles-view"

export const metadata = { title: "Styles · Diagrams · Qdrant Studio" }

// Diagram styles (design lead, 2026-11-30): looks the kit can draw every diagram in, from sci-fi, space and modern
// references, to compare. Open one to see it move in dark and light, in any family.
export default function DiagramStyles() {
  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-3xl text-sm text-muted-foreground">
        Materials, fields, marks, connectors and motion that give Qdrant&apos;s
        diagrams a look of their own, each on the same search diagram, still, in
        the studio&apos;s theme. A style never changes what a mark means or the
        color roles: the family (indigo or a supporting color), neutrals for the
        quiet parts, amaranth only for the one key mark. Open a style to see all
        four specimens moving, in dark and light, in any family. Nothing here is
        decided.
      </p>
      <StylesOverview />
    </div>
  )
}
