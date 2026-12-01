import { notFound } from "next/navigation"

import {
  diagramStyles,
  tones,
  type Tone,
} from "@qdrant/web/visuals/diagrams/kit"

import { StyleDetail } from "@/components/diagrams/styles-view"

export function generateStaticParams() {
  return diagramStyles.map((s) => ({ id: s.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return {
    title: `${diagramStyles.find((s) => s.id === id)?.name ?? "Style"} · Diagrams · Qdrant Studio`,
  }
}

// One diagram style on the four specimens, moving or still, in dark and light, in its own family or the one picked.
export default async function DiagramStyle({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tone?: string; still?: string }>
}) {
  const { id } = await params
  const { tone, still } = await searchParams
  if (!diagramStyles.some((s) => s.id === id)) notFound()
  const family = tones.includes(tone as Tone) ? (tone as Tone) : undefined
  return <StyleDetail id={id} tone={family} still={still === "1"} />
}
