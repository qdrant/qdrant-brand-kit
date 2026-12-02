import { DiagramsTabs } from "@/components/diagrams/diagrams-tabs"

// The Diagrams page (design lead, 2026-11-30): the brand's diagram system (diagrams/, @qdrant/diagrams, 2026-12-01), for
// the website, decks, social posts, docs figures and the product. Its own page in the studio, beside Color and Typography.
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
          Qdrant&apos;s diagram system, a part of the brand for every medium:
          the website, decks, social posts, docs figures and the product. Every
          diagram is true to the docs and drawn with one kit,{" "}
          <code className="font-mono text-xs">diagrams/</code> (
          <code className="font-mono text-xs">@qdrant/diagrams</code>
          ): its sizes, marks, connectors, parts, colors and motion, in a style
          and a family. It&apos;s a proposal until the design lead decides each
          part; the decided rules go into its README.
        </p>
      </header>
      <DiagramsTabs />
      {children}
    </div>
  )
}
