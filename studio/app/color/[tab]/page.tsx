import { notFound } from "next/navigation"

import { SubNav } from "@/components/sub-nav"
import { ColorAssets } from "@/components/color/assets"
import { GroupTab } from "@/components/color/group-tab"
import { ColorGuidelines } from "@/components/color/guidelines"
import { PaletteTab } from "@/components/color/palette"
import { SemanticWorkbench } from "@/components/color/semantic-workbench"
import { colorTabs, semanticGroups } from "@/lib/color"
import { readPrimitives, readRoles } from "@/lib/color-primitives"

export const metadata = { title: "Color · Qdrant Studio" }

export function generateStaticParams() {
  return colorTabs.map(({ id }) => ({ tab: id }))
}

// The color palette and its rules, to work on in one place (design lead, 2026-11-19): the guidelines, how to use color
// (2026-11-30), the palette, one tab per group of Figma's Color collection with how to use it (2026-11-21), and assets
// that follow the semantic tokens (lib/color.ts).
export default async function ColorTab({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params
  const current = colorTabs.find(({ id }) => id === tab)
  if (!current) notFound()
  const primitives = readPrimitives()
  const group = semanticGroups.find(({ id }) => id === current.id)

  return (
    <>
      <SubNav
        label="Color"
        items={colorTabs.map(({ id, label }) => ({ href: `/color/${id}`, label, active: id === current.id }))}
      />
      <div className="flex flex-col gap-8 p-8">
      {current.id === "guidelines" && <ColorGuidelines primitives={primitives} />}
      {current.id === "palette" && <PaletteTab primitives={primitives} />}
      {group && <GroupTab group={group.id} primitives={primitives} roles={readRoles()} />}
      {current.id === "assets" && (
        <SemanticWorkbench primitives={primitives}>
          <ColorAssets />
        </SemanticWorkbench>
      )}
      </div>
    </>
  )
}
