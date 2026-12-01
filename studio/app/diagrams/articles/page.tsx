import { tones, type Tone } from "@qdrant/web/visuals/diagrams/kit"

import { ArticlesView } from "@/components/diagrams/articles-view"

export const metadata = { title: "Articles · Diagrams · Qdrant Studio" }

// Reference figures: qdrant.tech's article and docs figures rebuilt with the kit, one per family.
export default async function DiagramsArticles({
  searchParams,
}: {
  searchParams: Promise<{ style?: string; tone?: string }>
}) {
  const { style, tone } = await searchParams
  return (
    <ArticlesView
      styleId={style}
      tone={tones.includes(tone as Tone) ? (tone as Tone) : undefined}
    />
  )
}
