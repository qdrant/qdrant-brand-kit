import type { ComponentType } from "react"

import { Polygon, type PolygonId, type PolygonLook } from "@qdrant/web/visuals/polygons/index"

// The objects, in the page's order (web/visuals/polygons/objects.ts). Listed here: the object map itself lives in a
// client module, which a server component can't read.
const ids: PolygonId[] = ["satellite", "rocket", "qbot", "station", "lander", "asteroid", "ringed", "capsule", "probe"]

// The page's looks, its sub-tabs (design lead, 2026-12-11): Lines (the vector globe's) and Color (tinted glass); and
// Glass, the hero chart's glass in the outline (a trial, design lead, 2026-12-14).
export const polygonLooks: { id: PolygonLook; label: string }[] = [
  { id: "lines", label: "Lines" },
  { id: "color", label: "Color" },
  { id: "glass", label: "Glass" },
]

const make = (id: PolygonId, look: PolygonLook) => {
  const Scene = () => <Polygon object={id} look={look} />
  Scene.displayName = `Polygon(${id}, ${look})`
  return Scene
}
const inLook = (look: PolygonLook): Record<string, ComponentType> =>
  Object.fromEntries(ids.map((id) => [`pg-${id}`, make(id, look)]))

// Each option's object, by look, then by option id (./options.ts).
export const polygonScenes: Record<PolygonLook, Record<string, ComponentType>> = {
  lines: inLook("lines"),
  color: inLook("color"),
  glass: inLook("glass"),
}

// The Lines look, the page's default, for the Visuals scene map.
export const scenes = polygonScenes.lines
