import { ledImage } from "./led-image"

// The LED tab's eight subjects (design lead, 2026-12-11): Qbot and the brand's Sci-Fi images on the LED wall
// (./led-image.ts). Qbot is read from its approved 3D poses and never redrawn; the others are the Sci-Fi imagery's
// approved character and element references, each cut out of its sky.
const MASCOT = "/repo/brand-assets/mascot/3d/references"
const SCIFI = "/repo/brand-assets/imagery-scifi/references"

export const qbotFriendly = ledImage({ src: `${MASCOT}/friendly.png` })
export const qbotExcited = ledImage({ src: `${MASCOT}/excited.png` })
export const astronautFloating = ledImage({
  src: `${SCIFI}/character/CHR-02.png`,
  matte: true,
})
export const astronautLeaping = ledImage({
  src: `${SCIFI}/character/CHR-06.png`,
  matte: true,
})
export const helmet = ledImage({
  src: `${SCIFI}/character/CHR-03.png`,
  matte: true,
})
export const rocket = ledImage({
  src: `${SCIFI}/elements/rockets/RKT-01.png`,
  matte: true,
})
export const comet = ledImage({
  src: `${SCIFI}/elements/comets/CMT-03.png`,
  matte: true,
})
export const ringedPlanet = ledImage({
  src: `${SCIFI}/elements/planets/PLN-02.png`,
  matte: true,
})
