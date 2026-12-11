import type { PatternNote } from "../types"
import { threePattern } from "./three"

// Graphics (marketing designer, 2026-11-29): the website's diagrams (visuals/diagrams) rebuilt in three.js, as
// surfaces, so they're seen in a card and opened large like the other patterns. They show in the Patterns tab under
// Surfaces, in their own group, Graphics. Each scene is a file in three/, loaded only when it's on the page; what they
// share, performance rules included, is in three/graphic-kit.ts. First, the home page's "Why Qdrant?" rows: 02, 03,
// 04 and 05 (01 is code, not a graphic); then the Resilience page's (Qdrant Cloud) Cluster Configuration: Replication
// Factor, Node Count and Multi-AZ.
// Each has a simple version beside it (marketing designer, 2026-11-30): the same scene with no timeline, its result
// standing as one still composition with only its essential labels, drawn once and again only while it leans toward
// the pointer. It's the scene file's `still` export.

const ENGINE: PatternNote = {
  rule: "Canvas and WebGL visuals run on visuals/scene.tsx",
  source: "web/AGENTS.md, How sections are built",
  text: "It runs on the three.js stage (three/stage.tsx), not on the website's canvas engine, and it's a surface pattern for now, not a visual a section's visual slot takes.",
}
const text = (labels: string): PatternNote => ({
  rule: "A pattern never holds text",
  source: "web/patterns/types.ts",
  text: `Like the diagram it rebuilds, it labels what it shows in Mona Sans Mono: ${labels}`,
})
const diagram = (text: string): PatternNote => ({
  rule: "Graphics are diagrams, true to the docs",
  source: "web/guidelines.ts",
  text,
})
const motion = (text: string): PatternNote => ({
  rule: "Slow or still, and subtle",
  source: "web/AGENTS.md, Adding a pattern",
  text: `${text} The graphic leans slightly toward the pointer. While a result holds, nothing moves and nothing is drawn.`,
})

const animated = [
  threePattern({
    id: "graphic-hybrid-fusion",
    name: "Graphic: Hybrid search",
    kind: "surface",
    category: "graphic",
    description:
      "The home page's 02, Native Hybrid Search, in three.js: the top 6 of a sparse and a dense search as bars on two raised planes, fused by reciprocal rank fusion into one ranked list in front.",
    notes: [
      text(
        "the two searches, the fusion and the top result's sum. They're the diagram's labels; the results' ids show only for the top one."
      ),
      ENGINE,
      diagram(
        "It rebuilds the home page's 02 diagram (visuals/diagrams/hybrid.tsx) in 3D, with the same data and RRF (k = 2). Scores become bar heights, so only the top result's numbers are written out."
      ),
      motion("A fusion plays for about 5 seconds and holds for 5, as in the diagram."),
    ],
    load: () => import("./three/hybrid-fusion"),
  }),
  threePattern({
    id: "graphic-late-interaction",
    name: "Graphic: Multivector",
    kind: "surface",
    category: "graphic",
    description:
      "The home page's 03, Built-in Multivector, in three.js: query tokens against document tokens as a landscape of similarity bars, each row's maximum lit and summed into the document's MaxSim score; three documents ranked.",
    notes: [
      text("the document, the ranking, the token rows and columns, MAX and the sum. They're the diagram's labels."),
      ENGINE,
      diagram(
        "It rebuilds the home page's 03 diagram (visuals/diagrams/late-interaction.tsx) in 3D, with the same data: similarities become bar heights instead of dot sizes, and the row maxima rise again in a MAX column."
      ),
      motion("A document is scored in about 5 seconds and holds for 3, as in the diagram."),
    ],
    load: () => import("./three/late-interaction-field"),
  }),
  threePattern({
    id: "graphic-filtered-route",
    name: "Graphic: One-stage filtering",
    kind: "surface",
    category: "graphic",
    description:
      "The home page's 04, Efficient, One-Stage Filtering, in three.js: a search down the filterable HNSW index's three layers, checking the filter on every neighbor as it goes and skipping the points that fail, to a result that already matches.",
    notes: [
      text(
        "the filter, a legend, the layers, the entry point and the result. LAYER 0 to 2 are new labels; the others are the diagram's."
      ),
      ENGINE,
      diagram(
        "It rebuilds the home page's 04 diagram (visuals/diagrams/filtered-route.tsx) in 3D. It adds the index's layers (filterable HNSW is a stack of graphs, sparse at the top): the docs describe them, but the home page's diagram shows one layer."
      ),
      motion("A search plays for about 7 seconds and holds its result for 3, as in the diagram."),
    ],
    load: () => import("./three/filtered-route"),
  }),
  threePattern({
    id: "graphic-rerank-funnel",
    name: "Graphic: Reranking",
    kind: "surface",
    category: "graphic",
    description:
      "The home page's 05, Full-Spectrum Reranking, in three.js: 100 prefetched candidates as a field of bars, and the 5 a rerank picks (ColBERT, a formula or MMR) falling along arcs into the top 5 below.",
    notes: [
      text(
        "the prefetch, the rerank and its method, the top result and what the method does. They're the diagram's labels."
      ),
      ENGINE,
      diagram(
        "It rebuilds the home page's 05 diagram (visuals/diagrams/rerank.tsx) in 3D, with the same data: all 100 candidates show, as bars, where the diagram lists the first 10; only the top result's id is written out."
      ),
      motion("A rerank plays for about 5 seconds and holds for 5, as in the diagram."),
    ],
    load: () => import("./three/rerank-funnel"),
  }),
  ...(
    [
      {
        id: "graphic-cluster-replicas",
        name: "Graphic: Replication Factor",
        load: () => import("./three/cluster-replicas"),
        description:
          "The Resilience page's Replication Factor in three.js: three nodes holding their shard replicas, each shard lit in turn with an arc between its two copies on different nodes.",
        story: "Each shard lights in turn, about every 1.4 seconds, then the run rests and starts again.",
      },
      {
        id: "graphic-cluster-nodes",
        name: "Graphic: Node Count",
        load: () => import("./three/cluster-nodes"),
        description:
          "The Resilience page's Node Count in three.js: a client request reaches three nodes; one goes down, and the copies of its shards on the other nodes take the request.",
        story: "A request plays for about 4 seconds and holds for 4.",
      },
      {
        id: "graphic-cluster-zones",
        name: "Graphic: Multi-AZ",
        load: () => import("./three/cluster-zones"),
        description:
          "The Resilience page's Multi-AZ in three.js: the nodes in three availability zones; a whole zone goes down, and the other zones' copies take the request.",
        story: "A request plays for about 4 seconds and holds for 4.",
      },
    ] as const
  ).map(({ story, ...g }) =>
    threePattern({
      ...g,
      kind: "surface",
      category: "graphic",
      notes: [
        text("the nodes or zones, the shards and the client request. They're the page's labels."),
        ENGINE,
        diagram(
          "It rebuilds the Resilience page's cluster diagram (visuals/cluster-diagram.tsx) in 3D, from the same data (content/resilience.ts): the nodes as server blocks, their shards as tiles, the request and the replicas that take over as arcs."
        ),
        motion(story),
      ],
    })
  ),
]

const simple = (labels: string, what: string): PatternNote[] => [
  text(labels),
  ENGINE,
  {
    rule: "Slow or still, and subtle",
    source: "web/AGENTS.md, Adding a pattern",
    text: `Still: ${what}, with no timeline. It leans slightly toward the pointer and draws only while it moves; the rest of the time it costs nothing.`,
  },
]

// The simple versions, in the same order as the animated ones.
const stills = [
  threePattern({
    id: "graphic-hybrid-fusion-simple",
    name: "Graphic: Hybrid search, simple",
    kind: "surface",
    category: "graphic",
    description:
      "The hybrid search graphic as one still: the sparse and dense top 6 on their raised planes, every result's arc down to the fused list in front, the top one lit.",
    notes: simple("the two searches and the fusion, nothing else.", "one fusion, finished"),
    load: () => import("./three/hybrid-fusion").then((m) => ({ default: m.still })),
  }),
  threePattern({
    id: "graphic-late-interaction-simple",
    name: "Graphic: Multivector, simple",
    kind: "surface",
    category: "graphic",
    description:
      "The multivector graphic as one still: the field of query against document token similarities, each row's maximum lit and the rest dimmed, the maxima again in the MAX column.",
    notes: simple("the token rows and columns and MAX, nothing else.", "one document, scored"),
    load: () => import("./three/late-interaction-field").then((m) => ({ default: m.still })),
  }),
  threePattern({
    id: "graphic-filtered-route-simple",
    name: "Graphic: One-stage filtering, simple",
    kind: "surface",
    category: "graphic",
    description:
      "The one-stage filtering graphic as one still: the three HNSW layers, the points that match and those that don't, and the search's route down to a result that already matches.",
    notes: simple("the filter, nothing else.", "one search, finished, its route without the checks along the way"),
    load: () => import("./three/filtered-route").then((m) => ({ default: m.still })),
  }),
  threePattern({
    id: "graphic-rerank-funnel-simple",
    name: "Graphic: Reranking, simple",
    kind: "surface",
    category: "graphic",
    description:
      "The reranking graphic as one still: 100 prefetched candidates as a field of bars, and the 5 a rerank picks, lit, with their arcs down to the top 5 below.",
    notes: simple("the prefetch and the rerank, nothing else.", "one rerank, finished"),
    load: () => import("./three/rerank-funnel").then((m) => ({ default: m.still })),
  }),
  threePattern({
    id: "graphic-cluster-replicas-simple",
    name: "Graphic: Replication Factor, simple",
    kind: "surface",
    category: "graphic",
    description:
      "Replication Factor as one still: three nodes holding their shard replicas, every copy lit, with an arc between the two copies of each shard.",
    notes: simple("the nodes and the shards. They're the page's labels.", "every shard's arc at once"),
    load: () => import("./three/cluster-replicas").then((m) => ({ default: m.still })),
  }),
  threePattern({
    id: "graphic-cluster-nodes-simple",
    name: "Graphic: Node Count, simple",
    kind: "surface",
    category: "graphic",
    description:
      "Node Count as one still: a client request to three nodes, one of them down, and the copies of its shards on the other nodes lit, taking the request.",
    notes: simple(
      "the nodes, the shards and the client request. They're the page's labels.",
      "the request once the copies have taken over"
    ),
    load: () => import("./three/cluster-nodes").then((m) => ({ default: m.still })),
  }),
  threePattern({
    id: "graphic-cluster-zones-simple",
    name: "Graphic: Multi-AZ, simple",
    kind: "surface",
    category: "graphic",
    description:
      "Multi-AZ as one still: the nodes in three availability zones, one zone down, and the other zones' copies lit, taking the request.",
    notes: simple(
      "the zones, the shards and the client request. They're the page's labels.",
      "the request once the other zones have taken over"
    ),
    load: () => import("./three/cluster-zones").then((m) => ({ default: m.still })),
  }),
]

// Illustrative versions (2026-11-30): the home page's four ideas as pictures, not diagrams: no numbers, no labels,
// built from hexagons (three/illustration-kit.ts). They stretch the Graphics rule, which asks for true diagrams.
const illustrative = (what: string): PatternNote[] => [
  ENGINE,
  {
    rule: "Graphics are diagrams, true to the docs",
    source: "web/guidelines.ts",
    text: `An illustration, not a diagram: it shows the idea (${what}) with no data, numbers or labels. The rule asks for diagrams that show how Qdrant works; this is a trial of the other way.`,
  },
  {
    rule: "Slow or still, and subtle",
    source: "web/AGENTS.md, Adding a pattern",
    text: "A slow loop: a light runs through it and it sways a little, drawn at 30 fps at most, and it leans slightly toward the pointer. Reduced motion shows it still, the light off.",
  },
]

// In the same order as the home page's first four animated ones.
const illustrations = [
  threePattern({
    id: "graphic-hybrid-fusion-illustrative",
    name: "Graphic: Hybrid search, illustrative",
    kind: "surface",
    category: "graphic",
    description:
      "Hybrid search as a picture: two orbits that cross, keywords as a few large hexagons and meaning as many small ones, a light running around each, and threads carrying both into one result where they meet.",
    notes: illustrative("two searches, keyword and meaning, fused into one result"),
    load: () => import("./three/illustrate-hybrid"),
  }),
  threePattern({
    id: "graphic-late-interaction-illustrative",
    name: "Graphic: Multivector, illustrative",
    kind: "surface",
    category: "graphic",
    description:
      "Multivector as a picture: a query's tokens in a row and a document's tokens as a field across from it, each query token threaded to the document token that matches it best.",
    notes: illustrative("a query as many vectors, each matched to its best token in the document"),
    load: () => import("./three/illustrate-multivector"),
  }),
  threePattern({
    id: "graphic-filtered-route-illustrative",
    name: "Graphic: One-stage filtering, illustrative",
    kind: "surface",
    category: "graphic",
    description:
      "One-stage filtering as a picture: three layers of points, the matching ones standing as hexagons, and one lit path down through the layers that steps only on matching points, to a result that already matches.",
    notes: illustrative("the filter applied during the search, so the path only touches matching points"),
    load: () => import("./three/illustrate-filtering"),
  }),
  threePattern({
    id: "graphic-rerank-funnel-illustrative",
    name: "Graphic: Reranking, illustrative",
    kind: "surface",
    category: "graphic",
    description:
      "Reranking as a picture: rings of candidates, many and small outside, fewer and larger within, turning slowly, and at the center the few that win, standing tall and ranked.",
    notes: illustrative("many candidates narrowed to the few best"),
    load: () => import("./three/illustrate-rerank"),
  }),
]

// (Meina, Dec 11, proposal for the design lead): the one-stage filtering scene as the small world, close up. Outside
// `animated`, which pairs each entry with its still by index.
const filteredRouteLabeled = threePattern({
  id: "graphic-filtered-route-labeled",
  name: "Graphic: Filterable HNSW, close up (proposal)",
  kind: "surface",
  category: "graphic",
  description:
    "Proposal: the one-stage filtering scene framed tight on the base layer, with the upper graph above it, opening on the built graph, each city at its height on the z axis, in two labeled phases: extra links between cities that share a payload value (their country), then a query filtered to one country (Germany, the UK, France) walking down to its nearest match.",
  notes: [
    text("the phase, the city names, ENTRY and NEAREST MATCH. All are new labels."),
    ENGINE,
    diagram(
      "It builds on the marketing designer's three.js scene (./three/filtered-route.tsx, untouched): the same layers and computed route, with the payload as a country and its cities as the points."
    ),
    motion("One loop runs about 13 seconds: link by payload value (5), then the query; each loop queries the next country."),
  ],
  load: () => import("./three/filtered-route-labeled"),
})

// Each simple version right after its animated one, then the illustrative one where there is one.
export const graphicPatterns = [
  ...animated.flatMap((pattern, i) => [pattern, stills[i]!, ...(illustrations[i] ? [illustrations[i]] : [])]),
  filteredRouteLabeled,
]
