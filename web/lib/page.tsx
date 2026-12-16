import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { DustCursor } from "../visuals/dust-cursor"
import { DustStars } from "../visuals/dust-stars"
import { PauseOffscreen } from "./pause-offscreen"

// Every page's root (design lead, 2026-12-14: the home's design is every page's). The page floats in space: behind it
// a very sparse field of stars (visuals/dust-stars.tsx), the page itself with no background of its own, so the stars
// show through; they show over the sections marked data-web-stars (the hero or page header, the closing call to action
// and the footer) and thin out between them (2026-12-14), so the middle of the page is plain. The pointer is in the cursor frame, a magnet on the dust that picks the particle under
// it as a vector (visuals/dust-cursor.tsx; data-dust-hover="vectors", patterns/explorations/dust.ts). The wrapper
// isolates its stacking so the stars stay under the content, and marks the page (data-web-page), so the cursor answers
// only the page's own elements. Its endless CSS animations pause off screen (lib/pause-offscreen.tsx). The main element is the website's root (data-web, and data-context="marketing"); any
// other attribute passes to it.
export function Page({ className, children, ...props }: React.ComponentProps<"main">) {
  return (
    <div data-web-page="" data-dust-hover="vectors" className="relative isolate">
      <DustStars />
      <DustCursor />
      <PauseOffscreen />
      <main data-web="" data-context="marketing" className={cn("text-foreground", className)} {...props}>
        {children}
      </main>
    </div>
  )
}
