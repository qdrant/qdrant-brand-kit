import { Vector3 } from "three"

import { inHue } from "./kit"
import { bandPlanet } from "./jupiter"
import { scanPlanet } from "./mercury"
import { rimPlanet } from "./neptune"
import { particlePlanet } from "./saturn"
import { hazePlanet } from "./venus"

// The Planets page's families (design lead, 2026-12-11): four planets in each of five looks, one sub-tab each. The
// first of each family is the look's own planet (its file's default export); these are the other three, each in one
// of the three main colors, in that order: indigo, amaranth, teal (inHue, ./kit.ts; design lead, 2026-12-11).

// Particles (PL-01, ./saturn.ts).
export const particleGiant = inHue(
  "indigo",
  particlePlanet({
    tilt: [0.18, 0.08],
    points: 3200,
    bands: 16,
    extent: 1.05,
    fill: 0.84,
  })
)
export const particleSideways = inHue(
  "amaranth",
  particlePlanet({
    tilt: [0.3, 1.42],
    points: 2200,
    ring: {
      inner: 1.5,
      outer: 1.82,
      gaps: [
        [1.58, 1.64],
        [1.7, 1.74],
      ],
      count: 3200,
    },
    extent: 1.9,
    fill: 0.9,
  })
)
export const particleMoon = inHue(
  "teal",
  particlePlanet({
    tilt: [0.32, -0.2],
    points: 2000,
    moon: { radius: 0.28, orbit: 1.9, speed: 0.22 },
    extent: 2.25,
    fill: 0.92,
  })
)

// Rim light (PL-02, ./neptune.ts).
export const rimEclipse = inHue(
  "indigo",
  rimPlanet({
    tilt: [0.1, 0.2],
    tones: ({ color }) => [color("bg"), color("violet")],
    surface: { bands: 5 },
    light: new Vector3(-0.45, 0.35, -0.82).normalize(),
    rim: 2.2,
    halo: [0.5, 0.55],
    extent: 1.4,
    fill: 0.84,
  })
)
export const rimTwinRings = inHue(
  "amaranth",
  rimPlanet({
    tilt: [0.3, 0.5],
    tones: ({ color }) => [color("violet"), color("plum")],
    surface: { bands: 11 },
    rings: [1.48, 1.7],
    ringLean: 0.5,
    extent: 1.8,
    fill: 0.92,
  })
)
export const rimMoon = inHue(
  "teal",
  rimPlanet({
    tilt: [0, 0],
    tones: ({ color }) => [color("dim"), color("label")],
    surface: { mottle: 4.5 },
    rim: 4.5,
    halo: [0.25, 0.2],
    extent: 1.2,
    fill: 0.8,
  })
)

// Bands (PL-03, ./jupiter.ts).
export const bandRinged = inHue(
  "indigo",
  bandPlanet({
    tilt: [0.42, 0.28],
    tint: ({ color }) => color("label"),
    warmth: 0.28,
    plum: 0,
    bands: 22,
    ring: { inner: 1.3, outer: 2.2 },
    extent: 2.25,
    fill: 0.94,
  })
)
export const bandIce = inHue(
  "amaranth",
  bandPlanet({
    tilt: [0.15, -0.18],
    tint: ({ color }) => color("glow"),
    warmth: 0.6,
    plum: 0.1,
    bands: 8,
    spot: {
      lon: -0.6,
      lat: 0.28,
      size: 0.8,
      color: ({ color }) => color("violet"),
    },
    extent: 1.3,
    fill: 0.84,
  })
)
export const bandStorm = inHue(
  "teal",
  bandPlanet({
    tilt: [0.08, 0.12],
    tint: ({ color }) => color("plum"),
    warmth: 0.55,
    plum: 0.3,
    bands: 18,
    spot: {
      lon: 0.4,
      lat: 0.42,
      size: 0.65,
      color: ({ color }) => color("glow"),
    },
    extent: 1.3,
    fill: 0.84,
  })
)

// Haze (PL-07, ./venus.ts).
export const hazeTitan = inHue(
  "indigo",
  hazePlanet({
    tones: ({ color }) => [color("bright"), color("label"), color("glow")],
    tint: 0.5,
    halo: ({ color }) => color("violet"),
    haloSize: [0.55, 0.5],
    stretch: [1.1, 1.8, 1.1],
    curl: 0.8,
    speed: 0.6,
    extent: 1.5,
    fill: 0.86,
  })
)
// Home C's call to action (design lead, 2026-12-12): hazeTitan's look in a dark amaranth, its clouds from the 700 step
// down to the 900 in their hollows (indigo 200 to 400 in hazeTitan), so it stays subtle behind the heading, solid, not
// faded (a dark indigo earlier that day).
export const hazeDeep = inHue(
  "amaranth",
  hazePlanet({
    tones: ({ color }) => [color("line"), color("plum"), color("violet")],
    tint: 0.5,
    halo: ({ color }) => color("violet"),
    haloSize: [0.55, 0.5],
    stretch: [1.1, 1.8, 1.1],
    curl: 0.8,
    speed: 0.6,
    extent: 1.5,
    fill: 0.86,
  })
)
export const hazeIce = inHue(
  "amaranth",
  hazePlanet({
    tones: ({ color }) => [color("star"), color("label"), color("glow")],
    tint: 0.45,
    halo: ({ color }) => color("glow"),
    stretch: [0.8, 4.2, 0.8],
    curl: 1.1,
    extent: 1.45,
    fill: 0.86,
  })
)
export const hazeStorm = inHue(
  "teal",
  hazePlanet({
    tones: ({ color }) => [color("label"), color("dim"), color("plum")],
    tint: 0.55,
    halo: ({ color }) => color("violet"),
    haloSize: [0.35, 0.4],
    stretch: [1.8, 1.8, 1.8],
    curl: 2.4,
    speed: 1.8,
    extent: 1.4,
    fill: 0.86,
  })
)

// Point cloud (PL-08, ./mercury.ts).
export const scanMars = inHue(
  "indigo",
  scanPlanet({
    terrain: /* glsl */ `
      h = fbm(p * 2.5) * 0.02;
      // A long canyon along the equator, and a tall volcano north of it.
      h -= 0.06 * smoothstep(0.07, 0.0, abs(p.y + 0.12 + fbm(p * 4.0) * 0.04)) * smoothstep(-0.3, 0.5, p.x);
      h += 0.09 * smoothstep(0.32, 0.0, distance(p, normalize(vec3(-0.45, 0.35, 0.8))));
      // Its ice caps, in the planet's glow.
      tint = smoothstep(0.82, 0.9, abs(p.y) + fbm(p * 6.0) * 0.05);
    `,
    points: 24000,
    extent: 1.15,
    fill: 0.8,
  })
)
export const scanAsteroid = inHue(
  "amaranth",
  scanPlanet({
    terrain: /* glsl */ `
      h = fbm(p * 1.6) * 0.14 + fbm(p * 5.0) * 0.03;
      h += crater(p, vec3(0.4, 0.3, 0.85), 0.35) * 0.08;
      h += crater(p, vec3(-0.5, -0.4, 0.6), 0.22) * 0.06;
    `,
    shape: [1.35, 0.78, 0.92],
    points: 14000,
    extent: 1.45,
    fill: 0.82,
  })
)
export const scanEarth = inHue(
  "teal",
  scanPlanet({
    terrain: /* glsl */ `
      float land = smoothstep(0.02, 0.12, fbm(p * 1.7) + fbm(p * 6.0) * 0.15);
      h = land * (0.03 + fbm(p * 8.0) * 0.015);
      // The oceans, in the planet's glow.
      tint = 1.0 - land;
    `,
    points: 26000,
    extent: 1.15,
    fill: 0.8,
  })
)
