import { tones, type Tone } from "@qdrant/diagrams/kit"

import { KitView } from "@/components/diagrams/kit-view"

export const metadata = { title: "Kit · Diagrams · Qdrant Studio" }

// The kit: its marks and its composite parts, in Plated, the default style (design lead, 2026-12-11), in any family.
export default async function DiagramsKit({
  searchParams,
}: {
  searchParams: Promise<{ tone?: string }>
}) {
  const { tone } = await searchParams
  return (
    <KitView
      tone={tones.includes(tone as Tone) ? (tone as Tone) : undefined}
    />
  )
}
