import { notFound } from "next/navigation"

import {
  diagramStyles,
  tones,
  type Tone,
} from "@qdrant/web/visuals/diagrams/kit"

import { DocsSidebar } from "@/components/web/docs-sidebar"
import { StyleDetail } from "@/components/web/diagrams/styles-view"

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
    title: `${diagramStyles.find((s) => s.id === id)?.name ?? "Diagram style"} · Diagram styles · Qdrant Studio`,
  }
}

// One diagram style on the four specimens, moving, in dark and light, in its own family or the one picked.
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
  return (
    <div className="flex min-h-0 flex-1">
      <DocsSidebar current="diagram-styles" />
      <div className="flex min-w-0 flex-1 flex-col gap-6 bg-background p-8 text-foreground">
        <p className="font-mono text-xs text-muted-foreground uppercase">
          Website · Diagrams · Styles
        </p>
        <StyleDetail id={id} tone={family} still={still === "1"} />
      </div>
    </div>
  )
}
