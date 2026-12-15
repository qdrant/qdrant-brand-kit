import { PatternLayers } from "@qdrant/web/patterns"
import { DustCursor } from "@qdrant/web/visuals/dust-cursor"

import { dustShapes } from "@/lib/dust"

export const metadata = { title: "Dust · Visuals · Qdrant Studio" }

// Visuals, Dust (design lead, 2026-12-14): every dust shape on the page's own background, in the website's colors
// (data-web), two to a row from xl, each with a code to point at it (DU-01), as the other Visuals tabs. Hover a frame:
// the pointer picks the particle under it as a vector, the spider, in the home's cursor frame (design lead, 2026-12-14),
// so the tab is a page root as the website's (web/lib/page.tsx: data-web-page, data-dust-hover="vectors").
export default function DustTab() {
  return (
    <div data-web-page="" data-dust-hover="vectors" className="relative isolate grid gap-x-8 gap-y-12 p-8 xl:grid-cols-2">
      <DustCursor />
      {dustShapes.map((shape, i) => (
        <article key={shape.pattern} className="flex flex-col gap-4">
          <div data-web="" className="relative isolate h-[440px] overflow-hidden rounded-lg border bg-background">
            <PatternLayers ids={[shape.pattern]} />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-xs text-muted-foreground">DU-{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-base font-semibold">{shape.name}</h2>
              <span className="font-mono text-xs text-muted-foreground uppercase">
                {[shape.pattern, shape.added ? "New" : undefined].filter(Boolean).join(" · ")}
              </span>
            </div>
            <p className="max-w-3xl text-sm text-muted-foreground">{shape.idea}</p>
            {shape.used && <p className="text-xs text-muted-foreground">On the website: {shape.used}</p>}
          </div>
        </article>
      ))}
    </div>
  )
}
