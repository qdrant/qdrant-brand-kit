import { DiagramsTabs } from "@/components/diagrams/diagrams-tabs"

// The Diagrams page (design lead, 2026-11-30): the diagram system for the website, creatives and the product, drawn
// with one kit (web/visuals/diagrams/kit). Its own page in the studio, beside Color and Typography.
export default function DiagramsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-8 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Diagrams</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Graphics are diagrams, true to the docs. They&apos;re drawn with one
          kit,{" "}
          <code className="font-mono text-xs">web/visuals/diagrams/kit</code>:
          its sizes, marks, connectors, chips, fields and motion, drawn in a
          style and a family. The kit is a proposal until the design lead
          decides each part; the decided rules go into the website&apos;s
          guidelines.
        </p>
      </header>
      <DiagramsTabs />
      {children}
    </div>
  )
}
