import type { SpaceOption } from "@/lib/space"

import { options } from "./options"

// The Planets page's sub-tabs (design lead, 2026-12-11): Styles, every look side by side (./options.ts), then one tab
// per look the design lead picked, named by its effect, each with four planets in it: the look's own planet first,
// then three others, in indigo, amaranth and teal, each drawn in its color's own steps with nothing else but the
// background (design lead, 2026-12-11). Each id here has a planet in ./index.tsx; they're drawn by the look's factory in
// web/visuals/planets (./families.ts there).
export type PlanetFamily = {
  id: string
  label: string
  code: string
  options: SpaceOption[]
}

const own = (id: string) => options.find((o) => o.id === id)!
const planet = (
  id: string,
  name: string,
  idea: string,
  motion: string,
  source: string
): SpaceOption => ({
  id,
  tab: "planets",
  name,
  idea,
  source,
  tech: "WebGL",
  motion,
})

const particles = "The Particles look (PL-01)"
const rim = "The Rim light look (PL-02)"
const bands = "The Bands look (PL-03)"
const haze = "The Haze look (PL-07)"
const scan = "The Point cloud look (PL-08)"

export const planetFamilies: PlanetFamily[] = [
  {
    id: "particles",
    label: "Particles",
    code: "PL-01",
    options: [
      own("pl-saturn"),
      planet(
        "pf-particle-giant",
        "Gas giant",
        "Indigo. A large planet of square points with no ring, its zones bright and its belts dim, their edges wavy.",
        "Animated, follows the pointer",
        particles
      ),
      planet(
        "pf-particle-sideways",
        "Ice giant on its side",
        "Amaranth. A planet tipped on its side inside a narrow ring of particles split into three thin bands, the inner ones orbiting faster.",
        "Animated, follows the pointer",
        particles
      ),
      planet(
        "pf-particle-moon",
        "Planet and moon",
        "Teal. A planet of points with a small moon of points on its orbit, passing in front of it and behind it.",
        "Animated, follows the pointer",
        particles
      ),
    ],
  },
  {
    id: "rim",
    label: "Rim light",
    code: "PL-02",
    options: [
      own("pl-neptune"),
      planet(
        "pf-rim-eclipse",
        "Eclipse",
        "Indigo. A planet lit from behind: almost all of it in shadow, its edge drawn by the rim light and a wide glow. The pointer slides the light around it.",
        "Animated, follows the pointer",
        rim
      ),
      planet(
        "pf-rim-twin",
        "Twin rings",
        "Amaranth. A planet with fine bands inside two hairline rings, tilted further toward the viewer.",
        "Animated, follows the pointer",
        rim
      ),
      planet(
        "pf-rim-moon",
        "Small moon",
        "Teal. A small, mottled moon with a thin, sharp rim and almost no atmosphere.",
        "Animated, follows the pointer",
        rim
      ),
    ],
  },
  {
    id: "bands",
    label: "Bands",
    code: "PL-03",
    options: [
      own("pl-jupiter"),
      planet(
        "pf-band-ringed",
        "Ringed giant",
        "Indigo. A giant of many fine bands in a flat ring of ice, with a gap, in the planet's shadow behind it. No storm.",
        "Animated, faster under the pointer",
        bands
      ),
      planet(
        "pf-band-ice",
        "Ice giant",
        "Amaranth. Wide bands with a dark storm in the north.",
        "Animated, faster under the pointer",
        bands
      ),
      planet(
        "pf-band-storm",
        "Storm giant",
        "Teal. Tight bands with a small, bright storm.",
        "Animated, faster under the pointer",
        bands
      ),
    ],
  },
  {
    id: "haze",
    label: "Haze",
    code: "PL-07",
    options: [
      own("pl-venus"),
      planet(
        "pf-haze-titan",
        "Titan",
        "Indigo. A thick haze, smooth and slow, in a wide atmosphere.",
        "Animated, stirred by the pointer",
        haze
      ),
      planet(
        "pf-haze-ice",
        "Ice haze",
        "Amaranth. Thin, stretched bands of pale cloud with a brighter step in their hollows.",
        "Animated, stirred by the pointer",
        haze
      ),
      planet(
        "pf-haze-storm",
        "Storm",
        "Teal. Clouds that curl tightly and drift fast, darker in their hollows.",
        "Animated, stirred by the pointer",
        haze
      ),
    ],
  },
  {
    id: "scan",
    label: "Point cloud",
    code: "PL-08",
    options: [
      own("pl-mercury"),
      planet(
        "pf-scan-mars",
        "Mars",
        "Indigo. A long canyon along the equator and a tall volcano, its ice caps in a brighter step. The points lift where the pointer touches.",
        "Animated, follows the pointer",
        scan
      ),
      planet(
        "pf-scan-asteroid",
        "Asteroid",
        "Amaranth. A lumpy, elongated rock with two craters, tumbling slowly. The points lift where the pointer touches.",
        "Animated, follows the pointer",
        scan
      ),
      planet(
        "pf-scan-earth",
        "Earth",
        "Teal. Continents raised from the surface, the oceans in a brighter step. The points lift where the pointer touches.",
        "Animated, follows the pointer",
        scan
      ),
    ],
  },
]
