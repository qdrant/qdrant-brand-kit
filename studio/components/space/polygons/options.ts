import type { SpaceOption } from "@/lib/space"

// The polygon collection (design lead, 2026-12-11): nine space objects in the vector globe's look (Home A's CTA), all
// built from the same parts with one edge length and drawn at one scale, in one near-isometric view, with vectors on
// some of their points. Each id here has an object in ./index.tsx; the objects are in web/visuals/polygons.
const common = "Each edge is the same length and every object is drawn at the same scale, so the triangles match across the set."

export const options: SpaceOption[] = [
  {
    id: "pg-satellite",
    tab: "polygon",
    name: "Satellite",
    idea: `A box body, two solar wings on booms, a dish on a mast and an antenna. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-rocket",
    tab: "polygon",
    name: "Rocket",
    idea: `A body, an ogive nose, a nozzle and four swept fins, leaning into its climb. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-qbot",
    tab: "polygon",
    name: "Qbot's head",
    idea: `The mascot's helmet as a mesh: a rounded head a little wider than tall, the visor a flatter face, an ear disc on each side, the stripe over the top and the collar. A reading of the 3D mascot, not an approved pose. ${common}`,
    source: "The 3D mascot (brand-assets/mascot/3d). Home A: the vector globe",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-station",
    tab: "polygon",
    name: "Space station",
    idea: `A hub, a truss, four solar arrays and two modules. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-lander",
    tab: "polygon",
    name: "Lunar lander",
    idea: `The descent stage, the faceted ascent stage, four legs with pads and struts, and a dish. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-asteroid",
    tab: "polygon",
    name: "Asteroid",
    idea: `The globe's sphere, stretched and dented into a lumpy rock, its faces still about one edge. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-ringed",
    tab: "polygon",
    name: "Ringed planet",
    idea: `A sphere and its tilted ring, the closest to the globe itself. ${common}`,
    source: "Home A: the vector globe. Home A and C: the vector planet's ring",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-capsule",
    tab: "polygon",
    name: "Crew capsule",
    idea: `The heat shield, the conical body, the docking ring and the trunk under it. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
  {
    id: "pg-probe",
    tab: "polygon",
    name: "Deep-space probe",
    idea: `The high-gain dish and its feed, a ten-sided bus, a long magnetometer boom, the power boom with three generators and the science boom with its platform. ${common}`,
    source: "Home A: the vector globe's mesh and vectors",
    tech: "Canvas",
    motion: "Sways, leans to the pointer",
  },
]
