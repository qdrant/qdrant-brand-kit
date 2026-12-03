import { cn } from "@qdrant/design-system/lib/utils"

import { DiagramFrame } from "./diagrams/frame"

// DRAFT for review (PMM, 2026-12-03), a proposal for the relaunch hero: the brief's "conceptual architecture visual"
// (data in, the engine in the middle, where it runs; Neil and Juan decide), in HTML like DeploymentOptions so it follows
// the theme. Three bands: what a point stores (docs: concepts/points, vectors, payload), what one Query API request
// does inside the engine (docs: concepts/hybrid-queries: prefetch, fusion, formula and multivector rescoring; filters:
// concepts/filtering), and the six deployments that match the six Deploy pages. A stand-in for Juan's phase-two graphic.

const DESCRIPTION =
  "How Qdrant works. Your data: dense vectors, sparse vectors, and a JSON payload on each point. The engine filters on the payload, fuses keyword and semantic results, and reranks them. It runs as open source, on Managed, Hybrid, or Private Cloud, at the edge, or serverless."

const BANDS: { name: string; chips: string[]; engine?: boolean }[] = [
  { name: "Your data", chips: ["Dense vectors", "Sparse vectors", "JSON payload"] },
  { name: "Qdrant engine", chips: ["Filter", "Fuse keyword and semantic results", "Rerank"], engine: true },
  {
    name: "Where it runs",
    chips: ["Open source", "Managed Cloud", "Hybrid Cloud", "Private Cloud", "Edge (Beta)", "Serverless (Beta)"],
  },
]

function Arrow() {
  return (
    <div className="flex h-10 justify-center">
      <svg width={10} height={40} viewBox="0 0 10 40" className="overflow-visible">
        <path d="M5 0 V39 M1 33 L5 39 L9 33" fill="none" stroke="var(--web-scene-glow)" strokeWidth={1.5} />
      </svg>
    </div>
  )
}

export function RelaunchHeroDiagram() {
  return (
    <DiagramFrame aspect="auto">
      <div
        role="img"
        aria-label={DESCRIPTION}
        className="@container w-full p-4 font-mono text-(length:--qd-font-size-12) leading-(--qd-line-height-150) font-medium uppercase @md:p-6"
      >
        <div aria-hidden className="flex flex-col">
          {BANDS.map((band, i) => (
            <div key={band.name}>
              {i > 0 && <Arrow />}
              <div
                className={cn(
                  "flex flex-col gap-3 rounded-lg border p-2 @md:p-3",
                  band.engine
                    ? "border-(--web-scene-glow) bg-[color-mix(in_oklab,var(--web-scene-glow)_5%,transparent)]"
                    : "border-(--web-scene-line)"
                )}
              >
                <span className="text-(--web-scene-label)">{band.name}</span>
                <div className="grid grid-cols-3 gap-2">
                  {band.chips.map((chip) => (
                    <span
                      key={chip}
                      className={cn(
                        "flex min-h-9 items-center justify-center rounded-md border px-2 py-1 text-center text-balance",
                        band.engine
                          ? "border-(--web-scene-glow) bg-[color-mix(in_oklab,var(--web-scene-glow)_14%,var(--web-scene-surface))] text-(--web-indigo-text)"
                          : "border-(--web-scene-line) bg-(--web-scene-surface) text-(--web-scene-star)"
                      )}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DiagramFrame>
  )
}
