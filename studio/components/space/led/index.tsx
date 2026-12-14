import type { ComponentType } from "react"

import {
  LedAstronautFloating,
  LedAstronautLeaping,
  LedComet,
  LedHelmet,
  LedQbotExcited,
  LedQbotFriendly,
  LedRingedPlanet,
  LedRocket,
} from "@qdrant/web/visuals/planets/index"

// Each option in ./options.ts, by id, to the subject that draws it (web/visuals/planets/led-images.ts).
export const scenes: Record<string, ComponentType> = {
  "le-qbot-friendly": LedQbotFriendly,
  "le-qbot-excited": LedQbotExcited,
  "le-astronaut-floating": LedAstronautFloating,
  "le-astronaut-leaping": LedAstronautLeaping,
  "le-helmet": LedHelmet,
  "le-rocket": LedRocket,
  "le-comet": LedComet,
  "le-ringed": LedRingedPlanet,
}
