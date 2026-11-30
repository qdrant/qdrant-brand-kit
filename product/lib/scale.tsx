"use client"

import * as React from "react"

// How much a container scales the app on screen (a browser window, an inset or a card on a web page): 1 at full
// size. The logo reads it to stay at least 24px tall on screen (brand-assets/logo), so it always shows, at any
// scale. A container that scales the app wraps it in ScaleContext.Provider with its scale.
export const ScaleContext = React.createContext(1)
