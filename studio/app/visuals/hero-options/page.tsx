import { ShapeHero } from "@qdrant/web/visuals/home-relaunch"
import { HeroOptionVisual, type HeroOption } from "@qdrant/web/visuals/hero-options"

import { WebBody } from "@/components/web/web-body"

export const metadata = { title: "Hero options · Visuals · Qdrant Studio" }

// The home hero's options side by side (proposal, PMM 2026-12-14), for review: the product marketing lead's original
// triangle, and five that show composable search as something you add to rather than trade (CTO, 2026-12-14: the
// radar chart read as a trade-off). Not in the Visuals bar; opened by its link. The scenes are in web/visuals/hero-options.tsx.
// The live hexagon is left out so the six options read as one grid (a teammate, 2026-12-14).
// Listed here: a server page can't read data from the client module the scenes live in.
const HERO_OPTIONS: { id: HeroOption; label: string }[] = [
  { id: "triangle", label: "Triangle" },
  { id: "constellation", label: "Constellation" },
  { id: "orbits", label: "Orbits" },
  { id: "station", label: "Station" },
  { id: "probe", label: "Probe" },
  { id: "collapse", label: "Collapse" },
]

const NOTES: Record<string, string> = {
  triangle: "Accuracy, speed, cost.",
  constellation: "Stars as vectors. The query hops the graph and its top 5 join as a constellation.",
  orbits: "Each stage of a query is an orbit you add: dense, sparse, filter, rerank.",
  station: "Modules dock onto the engine one by one: dense, sparse, multivector, filters, quantization, rerank.",
  probe: "A search shape from a probe sweeps a sphere of vectors; what falls inside lights up.",
  collapse: "Dense and sparse readings of each point fuse, and the top 5 move into a ranked list.",
}

export default function HeroOptions() {
  return (
    <main data-web data-context="marketing" className="mx-auto max-w-[1440px] px-6 py-10">
      <WebBody />
      <h1 className="mb-2 text-2xl">Home hero options (proposal)</h1>
      <p className="mb-8 max-w-[720px] text-muted-foreground">
        Illustrative scenes, not measured. Each one is a canvas in the polygon collection&apos;s Lines look and follows the
        theme and reduced motion.
      </p>
      <ul className="grid gap-(--web-card-gap) md:grid-cols-2 xl:grid-cols-3">
        {HERO_OPTIONS.map((o, i) => (
          <li key={o.id} className="web-plate flex flex-col gap-3 p-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
              <h2 className="text-lg">{o.label}</h2>
            </div>
            <p className="text-sm text-muted-foreground">{NOTES[o.id]}</p>
            <div className="mt-auto">
              {o.id === "triangle" ? (
                <ShapeHero shape="triangle" interactive bare />
              ) : (
                <HeroOptionVisual option={o.id} />
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
