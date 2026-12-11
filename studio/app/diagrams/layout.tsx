import { DiagramsTabs } from "@/components/diagrams/diagrams-tabs"

// The Diagrams page (design lead, 2026-11-30): the brand's diagram system (diagrams/, @qdrant/diagrams, 2026-12-01), for
// the website, decks, social posts, docs figures and the product. Its own page in the studio, beside Color and Typography.
// Its tabs alone on top, in the studio's sub-menu bar, with no heading or description (design lead, 2026-12-11).
export default function DiagramsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <DiagramsTabs />
      <div className="flex flex-col gap-8 p-8">{children}</div>
    </>
  )
}
