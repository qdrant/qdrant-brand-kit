import type { SpaceOption } from "@/lib/space"

// The planets (design lead, 2026-12-11): planets of our solar system, each in its own technique, as supporting
// graphics for backgrounds and CTA sections. From the Cosmos planets collection, as inspiration only (materials and
// styles reverse-engineered, nothing copied), and from the home pages' own graphics. Each id here has a planet in
// ./index.tsx; the planets themselves are in web/visuals/planets, on the website's three.js stage.
export const options: SpaceOption[] = [
  {
    id: "pl-saturn",
    tab: "planets",
    name: "Saturn, particles",
    idea: "The home page's vector planet in three.js: a planet of points lit from the upper left, in a ring of particles with its Cassini gap, the inner ones orbiting faster and the planet's shadow across the ring. A few points are indigo, like vectors that match. The light swings toward the pointer.",
    source:
      "Home A and C: the vector planet. Cosmos: black-and-white ringed planets",
    tech: "WebGL",
    motion: "Animated, follows the pointer",
  },
  {
    id: "pl-neptune",
    tab: "planets",
    name: "Neptune, rim light",
    idea: "A deep blue planet mostly in shadow, its bands drifting, lit along its edge by an indigo rim, inside one hairline ring that glows where it passes in front. The pointer moves the light, sliding the rim around the planet. The blue is the blue primitive, outside the scene palette: to decide.",
    source: "Cosmos: ice giants with a thin glowing ring and rim light",
    tech: "WebGL",
    motion: "Animated, follows the pointer",
  },
  {
    id: "pl-jupiter",
    tab: "planets",
    name: "Jupiter, bands",
    idea: "A gas giant of flowing, curling bands in neutrals with a warm tint, and the Great Red Spot as the one key mark, in amaranth. Under the pointer the bands flow faster. The warm tint is the orange primitive, outside the scene palette: to decide.",
    source: "Cosmos: photographic gas giants, quieted to the palette",
    tech: "WebGL",
    motion: "Animated, faster under the pointer",
  },
  {
    id: "pl-mars",
    tab: "planets",
    name: "Mars, dither",
    idea: "Cratered terrain and a pale polar cap, dithered on a 3px grid into four steps of a warm tone, like a screen print or an old terminal. The light follows the pointer, so the dither redraws as the terminator moves. The warm tone is the orange primitive, outside the scene palette: to decide.",
    source: "Cosmos: dithered and grainy planets. The site's dither haze",
    tech: "WebGL",
    motion: "Animated, follows the pointer",
  },
  {
    id: "pl-moon",
    tab: "planets",
    name: "Moon, LEDs",
    idea: "The Moon on the website's LED wall: square LEDs on a 6px pitch, 2px when lit and 1px in the dark, lit by its maria and craters, with indigo LEDs along the terminator. The pointer is the sun: move it across the Moon's face.",
    source:
      "Home A and C: the footer's and the band's LED dots. Cosmos: grainy black-and-white moons",
    tech: "WebGL",
    motion: "Animated, follows the pointer",
  },
  {
    id: "pl-earth",
    tab: "planets",
    name: "Earth, graticule",
    idea: "A dark globe with a hairline grid of latitudes and longitudes, its land drawn as points, and searches arcing from one data center, in amaranth, to the others. It spins faster under the pointer.",
    source:
      "Home A and C: the vector globe. Cosmos: blue marbles and line-drawn globes",
    tech: "WebGL",
    motion: "Animated, faster under the pointer",
  },
  {
    id: "pl-venus",
    tab: "planets",
    name: "Venus, haze",
    idea: "A planet wrapped in thick cloud that curls and drifts, in pale neutrals and a soft violet, with a wide, soft atmosphere. The pointer stirs the clouds while it's over the frame.",
    source: "Cosmos: cloud-banded Venus. The site's violet depth haze",
    tech: "WebGL",
    motion: "Animated, stirred by the pointer",
  },
  {
    id: "pl-mercury",
    tab: "planets",
    name: "Mercury, point cloud",
    idea: "A small, cratered planet scanned as 22,000 points, each pushed by the terrain and lit by the sun, like a lidar scan. Where the pointer touches it, the points lift off the surface in indigo and settle back as it moves on.",
    source:
      "Home A and C: the vector planet's points. Cosmos: grey, cratered planets",
    tech: "WebGL",
    motion: "Animated, reacts to the pointer",
  },
  {
    id: "pl-uranus",
    tab: "planets",
    name: "Uranus, orrery",
    idea: "Uranus on its side inside the hairline orbits of its five major moons, each moon a point on its orbit with its name in mono beside it, at their real relative periods (orbits on a compressed scale). Over the frame the orbits brighten and the moons speed up.",
    source: "Cosmos: engraved orreries and line-drawn solar-system diagrams",
    tech: "WebGL",
    motion: "Animated, faster under the pointer",
  },
  {
    id: "pl-pluto",
    tab: "planets",
    name: "Pluto, contours",
    idea: "The dwarf planet as an engraved relief map, its terrain drawn only as hairline isolines, with the smooth plain of its heart. The pointer sets the sea level: the contour at that height is drawn in indigo and moves up and down the relief.",
    source: "Cosmos: engraved, line-drawn planets. The site's contour field",
    tech: "WebGL",
    motion: "Animated, follows the pointer",
  },
  {
    id: "pl-glass",
    tab: "planets",
    name: "Earth's core, glass",
    idea: "A planet as a glass sphere, like the hero's glass cube: a clear shell with a bright edge and two highlights, and inside it the layers, an indigo point-cloud mantle around a faceted core. Under the pointer the core spins up and glows.",
    source:
      "Home A and C: the radar chart's glass cube. Cosmos: holographic, pastel planets",
    tech: "WebGL",
    motion: "Animated, reacts to the pointer",
  },
  {
    id: "pl-ceres",
    tab: "planets",
    name: "Ceres, hexagons",
    idea: "The dwarf planet as a geodesic of hexagon cells, the brandmark's shape, each cell lit by the sun, a few indexed in pulsing indigo and one in amaranth, like the bright spots in its Occator crater. Under the pointer the cells around it lift and light up, a search spreading over the surface.",
    source: "The brandmark's hexagon. Cosmos: faceted, low-poly planets",
    tech: "WebGL",
    motion: "Animated, reacts to the pointer",
  },
]
