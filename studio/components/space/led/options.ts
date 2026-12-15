import type { SpaceOption } from "@/lib/space"

// The LED collection (design lead, 2026-12-11): the Moon's LED look (PL-05) on Qbot and the brand's Sci-Fi images, in
// indigo, amaranth and teal by the brand's color ratio.
// Each id here has a subject in ./index.tsx; the subjects are in web/visuals/planets/led-images.ts.
const look =
  "Square LEDs on the website's 6px pitch, 2px when lit and 1px in the dark, in the brand's ratio: the lit LEDs indigo, the highlights white, the red parts amaranth and a thin line of teal where the light meets the dark. The pointer is the sun: move it across the shape."
const mascot =
  "Qbot's approved 3D poses (brand-assets/mascot/3d), read, never redrawn"
const scifi = (file: string) =>
  `The Sci-Fi imagery's approved references (${file}), cut out of its sky`

export const options: SpaceOption[] = [
  {
    id: "le-qbot-friendly",
    tab: "led",
    name: "Qbot, waving",
    idea: `Qbot's friendly pose, its eyes and trims in amaranth LEDs that stay on in the dark. ${look}`,
    source: `${mascot}: friendly.png`,
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-qbot-excited",
    tab: "led",
    name: "Qbot, jumping",
    idea: `Qbot's excited pose, one arm up, its eyes and trims in amaranth. ${look}`,
    source: `${mascot}: excited.png`,
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-astronaut-floating",
    tab: "led",
    name: "Astronaut, floating",
    idea: `The astronaut drifting upright, the suit's red lights in amaranth. ${look}`,
    source: scifi("character/CHR-02.png"),
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-astronaut-leaping",
    tab: "led",
    name: "Astronaut, leaping",
    idea: `The astronaut mid-leap, reaching forward. ${look}`,
    source: scifi("character/CHR-06.png"),
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-helmet",
    tab: "led",
    name: "Helmet",
    idea: `The astronaut's helmet and chest, close up, its visor the dark wall. ${look}`,
    source: scifi("character/CHR-03.png"),
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-rocket",
    tab: "led",
    name: "Rocket",
    idea: `The rocket upright with its four boosters. ${look}`,
    source: scifi("elements/rockets/RKT-01.png"),
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-comet",
    tab: "led",
    name: "Comet",
    idea: `A rocky comet head and its tail. ${look}`,
    source: scifi("elements/comets/CMT-03.png"),
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
  {
    id: "le-ringed",
    tab: "led",
    name: "Ringed planet",
    idea: `A banded planet in its tilted ring, from the Sci-Fi elements rather than drawn. ${look}`,
    source: scifi("elements/planets/PLN-02.png"),
    tech: "WebGL",
    motion: "Floats, follows the pointer",
  },
]
