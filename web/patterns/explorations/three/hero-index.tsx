import { Group, Scene, Vector3 } from "three"

import { rng } from "../../../visuals/diagrams/rand"
import { isoCamera, planes } from "./graphic-kit"
import {
  boxes,
  hairlines,
  hexes,
  illustrationView,
  shared,
  threads,
  type HexSpec,
  type ThreadSpec,
} from "./illustration-kit"
import type { ThreeScene } from "./stage"

// The Index, a hero illustration (marketing designer, 2026-12-01; the client asked for a technical hero, no planets or
// space): Qdrant's HNSW index as it is, a stack of graph layers, sparse at the top and dense at the bottom, every
// point of a layer also in the layers below. A query hangs over the top layer; a lit route drops into the graph at
// its entry point, hops along each layer toward the query and down to the next, and ends on the nearest point, the
// one key mark. Indigo and neutrals, no amaranth (web/guidelines.ts, illustrations). Performance: illustration-kit.ts.

const SIZE = 2.7
const GAP = 0.6
const COUNTS = [120, 40, 13, 4] // bottom to top

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.07)
    const rand = rng(11)
    const y = (l: number) => l * GAP

    // The points, spread out over the bottom layer; each upper layer a spread-out share of the one below.
    const pts: Vector3[] = []
    while (pts.length < COUNTS[0]!) {
      const p = new Vector3((rand() - 0.5) * SIZE * 0.9, 0, (rand() - 0.5) * SIZE * 0.9)
      if (pts.every((q) => q.distanceTo(p) > 0.15)) pts.push(p)
    }
    const members: number[][] = [pts.map((_, i) => i)]
    for (let l = 1; l < COUNTS.length; l++) {
      const below = members[l - 1]!
      const picked: number[] = []
      for (const i of [...below].sort(() => rand() - 0.5)) {
        if (picked.length >= COUNTS[l]!) break
        const far = 0.32 + l * 0.22
        if (picked.every((j) => pts[j]!.distanceTo(pts[i]!) > far)) picked.push(i)
      }
      members.push(picked)
    }
    const at = (l: number, i: number) => pts[i]!.clone().setY(y(l))

    // Each layer's graph: every point to its nearest neighbors in that layer.
    const adjacency = members.map((list, l) => {
      const k = l === 0 ? 3 : 2
      const adj = new Map<number, Set<number>>(list.map((i) => [i, new Set<number>()]))
      for (const i of list) {
        const near = list
          .filter((j) => j !== i)
          .sort((a, b) => pts[a]!.distanceTo(pts[i]!) - pts[b]!.distanceTo(pts[i]!))
          .slice(0, k)
        for (const j of near) {
          adj.get(i)!.add(j)
          adj.get(j)!.add(i)
        }
      }
      return adj
    })
    const edges: Vector3[][] = []
    adjacency.forEach((adj, l) => adj.forEach((ns, i) => ns.forEach((j) => i < j && edges.push([at(l, i), at(l, j)]))))

    // The search: greedy toward the query on each layer, then down to the same point a layer below.
    const query = new Vector3(0.55, 0, -0.35)
    const d = (i: number) => pts[i]!.distanceTo(query)
    const top = members[COUNTS.length - 1]!
    let cur = top.reduce((a, b) => (d(b) > d(a) ? b : a))
    const route: { l: number; i: number }[] = [{ l: COUNTS.length - 1, i: cur }]
    for (let l = COUNTS.length - 1; l >= 0; l--) {
      if (l < COUNTS.length - 1) route.push({ l, i: cur })
      for (;;) {
        const next = [...adjacency[l]!.get(cur)!].reduce((a, b) => (d(b) < d(a) ? b : a), cur)
        if (next === cur) break
        cur = next
        route.push({ l, i: cur })
      }
    }
    const target = cur

    const STEP = 0.075
    const onRoute = new Map(route.map((r, k) => [`${r.l}:${r.i}`, k]))
    const colors = { quiet: color("label"), bright: color("bright"), accent: color("star"), faint: color("dim") }
    const points: HexSpec[] = members.flatMap((list, l) =>
      list.map((i): HexSpec => {
        const k = onRoute.get(`${l}:${i}`)
        const end = l === 0 && i === target
        return {
          at: at(l, i),
          r: end ? 0.085 : l === 0 ? 0.05 : 0.065,
          h: end ? 0.36 : k !== undefined ? 0.13 : l === 0 ? 0.05 : 0.07,
          tone: end ? 2 : k !== undefined ? 1 : l === 0 ? 3 : 0,
          pulse: k !== undefined && !end ? (k + 1) * STEP : undefined,
        }
      })
    )
    world.add(hexes(points, colors, time))

    // The layers tinted in the palette's deep indigo, edged in indigo, so the stack has weight.
    const [fills, outlines] = planes(
      COUNTS.map((_, l) => ({ center: new Vector3(0, y(l), 0), w: SIZE, d: SIZE })),
      color("violet"),
      color("glow")
    )
    world.add(fills, outlines)
    world.add(hairlines([], edges, color("dim"), 0.5))
    // Every point of an upper layer is also in the layers below it: a faint line down through them, so the stack reads
    // as one index.
    const downs = members.slice(1).flatMap((list, k) => list.map((i) => [at(k + 1, i), at(0, i)]))
    world.add(hairlines([], downs, color("line"), 0.35))
    // The found point, ringed.
    world.add(
      hairlines(
        [
          { center: at(0, target).setY(0.005), r: 0.16 },
          { center: at(0, target).setY(0.005), r: 0.24 },
        ],
        [],
        color("bright"),
        0.8
      )
    )

    // The query: a small block over the top layer, a beam down to the entry point, then the route.
    const q = query.clone().setY(y(COUNTS.length - 1) + 0.55)
    world.add(boxes([{ at: q, w: 0.09, d: 0.09, h: 0.09, tone: 2 }], colors, time))
    const list: ThreadSpec[] = [
      {
        from: q,
        to: at(route[0]!.l, route[0]!.i).add(new Vector3(0, 0.1, 0)),
        out: new Vector3(0, -0.2, 0),
        in: new Vector3(0, 0.25, 0),
        off: 0,
        hot: true,
      },
      ...route.slice(1).map((r, k): ThreadSpec => {
        const from = at(route[k]!.l, route[k]!.i).add(new Vector3(0, 0.1, 0))
        const to = at(r.l, r.i).add(new Vector3(0, 0.1, 0))
        const drop = r.l !== route[k]!.l
        return {
          from,
          to,
          out: drop ? new Vector3() : new Vector3(0, 0.14, 0),
          in: drop ? new Vector3() : new Vector3(0, 0.14, 0),
          off: (k + 1) * STEP,
          hot: true,
        }
      }),
    ]
    world.add(threads(list, color("glow"), color("bright"), time))

    const camera = isoCamera(0.55, 0.5)
    const h = SIZE / 2
    const extent = [-h, h].flatMap((x) => [-h, h].flatMap((z) => COUNTS.map((_, l) => new Vector3(x, y(l), z))))
    extent.push(q.clone().setY(q.y + 0.1))
    return {
      scene: root,
      camera,
      ...illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.08) * 0.16, true),
    }
  },
}

export default scene
