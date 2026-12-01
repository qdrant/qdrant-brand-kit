import { DocsSidebar } from "@/components/web/docs-sidebar"
import { StylesOverview } from "@/components/web/diagrams/styles-view"

export const metadata = { title: "Diagram styles · Web · Qdrant Studio" }

// Diagram styles (design lead, 2026-11-30): looks the diagram kit can draw every diagram in, from sci-fi, space and
// modern references, to compare. Each style is drawn on the same specimens; open one to see it move in dark and light.
export default function DiagramStyles() {
  return (
    <div className="flex min-h-0 flex-1">
      <DocsSidebar current="diagram-styles" />
      <div className="flex min-w-0 flex-1 flex-col gap-10 bg-background p-8 text-foreground">
        <header className="flex max-w-3xl flex-col gap-3">
          <p className="font-mono text-xs text-muted-foreground uppercase">
            Website · Diagrams · exploring
          </p>
          <h1 className="text-3xl font-semibold">Diagram styles</h1>
          <p className="text-muted-foreground">
            Materials, fields, marks, connectors and motion that give
            Qdrant&apos;s diagrams a look of their own, drawn with one kit (
            <code className="font-mono text-sm">web/visuals/diagrams/kit</code>)
            on the same search diagram, still. A style never changes what a mark
            means or the color roles: the family (indigo or a supporting color),
            neutrals for the quiet parts, amaranth only for the one key mark.
            Open a style to see all four specimens moving, in dark and light, in
            any family. Nothing here is decided.
          </p>
        </header>
        <StylesOverview />
      </div>
    </div>
  )
}
