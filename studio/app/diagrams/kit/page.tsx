import { tones, type Tone } from "@qdrant/web/visuals/diagrams/kit"

import { KitView } from "@/components/diagrams/kit-view"

export const metadata = { title: "Kit · Diagrams · Qdrant Studio" }

// The kit: its marks and its composite parts, in any style and family.
export default async function DiagramsKit({
  searchParams,
}: {
  searchParams: Promise<{ style?: string; tone?: string }>
}) {
  const { style, tone } = await searchParams
  return (
    <KitView
      styleId={style}
      tone={tones.includes(tone as Tone) ? (tone as Tone) : undefined}
    />
  )
}
