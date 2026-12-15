"use client"

import { threeVisual } from "../../patterns/explorations/three"

// The planets (design lead, 2026-12-11): supporting graphics for backgrounds and CTA sections, explored on the
// studio's Visuals, Planets page. Each one fills its parent (which must be positioned) and loads three.js only when
// it's on the page. See ./kit.ts for what they share.

export const PlanetSaturn = threeVisual(() => import("./saturn"))
export const PlanetNeptune = threeVisual(() => import("./neptune"))
export const PlanetJupiter = threeVisual(() => import("./jupiter"))
export const PlanetMars = threeVisual(() => import("./mars"))
export const PlanetMoon = threeVisual(() => import("./moon"))
export const PlanetEarth = threeVisual(() => import("./earth"))
export const PlanetVenus = threeVisual(() => import("./venus"))
export const PlanetMercury = threeVisual(() => import("./mercury"))
export const PlanetUranus = threeVisual(() => import("./uranus"))
export const PlanetPluto = threeVisual(() => import("./pluto"))
export const PlanetGlass = threeVisual(() => import("./glass"))
export const PlanetCeres = threeVisual(() => import("./ceres"))

// The Earth on the LED wall, in the footer wall's style, with a satellite, for Home D's closing call to action (design
// lead, 2026-12-11; an LED gas giant of the first LED planets before).
export const PlanetLedEarth = threeVisual(() => import("./led-earth"))

// The LED tab (design lead, 2026-12-11): Qbot and the Sci-Fi images on the same LED wall (./led-image.ts).
const led = (name: keyof typeof import("./led-images")) =>
  threeVisual(() => import("./led-images").then((m) => ({ default: m[name] })))
export const LedQbotFriendly = led("qbotFriendly")
export const LedQbotExcited = led("qbotExcited")
export const LedAstronautFloating = led("astronautFloating")
export const LedAstronautLeaping = led("astronautLeaping")
export const LedHelmet = led("helmet")
export const LedRocket = led("rocket")
export const LedComet = led("comet")
export const LedRingedPlanet = led("ringedPlanet")

// The Planets page's families (design lead, 2026-12-11): the other three planets in five of the looks (./families.ts).
const family = (name: keyof typeof import("./families")) =>
  threeVisual(() => import("./families").then((m) => ({ default: m[name] })))
export const ParticleGiant = family("particleGiant")
export const ParticleSideways = family("particleSideways")
export const ParticleMoon = family("particleMoon")
export const RimEclipse = family("rimEclipse")
export const RimTwinRings = family("rimTwinRings")
export const RimMoon = family("rimMoon")
export const BandRinged = family("bandRinged")
export const BandIce = family("bandIce")
export const BandStorm = family("bandStorm")
export const HazeTitan = family("hazeTitan")
export const HazeDeep = family("hazeDeep")
export const HazeIce = family("hazeIce")
export const HazeStorm = family("hazeStorm")
export const ScanMars = family("scanMars")
export const ScanAsteroid = family("scanAsteroid")
export const ScanEarth = family("scanEarth")
