import { Group, Scene, Vector3 } from "three"

import { rng } from "../../../visuals/diagrams/rand"
import { isoCamera, planes } from "./graphic-kit"
import { hexes, illustrationView, shared, threads, type HexSpec, type ThreadSpec } from "./illustration-kit"
import type { ThreeScene } from "./stage"

// One-stage filtering, illustrated (marketing designer, 2026-11-30): the idea of the home page's 04, not its data.
// The index as three layers of points, fewer toward the top; the points that match the filter stand as solid
// hexagons, the rest lie faint. One path, lit, goes down through the layers, stepping only on matching points, to a
// result that already matches, in the accent: the filter is applied during the search, not before or after it.
// No numbers, no labels. Performance: illustration-kit.ts.

const SIZE = 2
const GAP = 0.95
const COUNTS = [40, 16, 6] // bottom to top; each upper layer's points are also in the layers below

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.075)
    const rand = rng(57)

    // The points, spread out, and which of them match.
    const pts: Vector3[] = []
    while (pts.length < COUNTS[0]!) {
      const p = new Vector3((rand() - 0.5) * SIZE * 0.88, 0, (rand() - 0.5) * SIZE * 0.88)
      if (pts.every((q) => q.distanceTo(p) > 0.22)) pts.push(p)
    }
    const match = pts.map(() => rand() < 0.5)
    const members = [pts.map((_, i) => i)]
    for (let l = 1; l < COUNTS.length; l++)
      members.push(members[l - 1]!.filter((_, k) => k % 3 === 0).slice(0, COUNTS[l]))
    const y = (l: number) => l * GAP
    const at = (l: number, i: number) => pts[i]!.clone().setY(y(l))

    // The path: from a matching point on the top layer, greedy toward the result on each layer (matching points
    // only), then down to the same point a layer below.
    const matching = pts.map((_, i) => i).filter((i) => match[i])
    const target = matching.reduce((a, b) => (pts[b]!.length() < pts[a]!.length() ? b : a))
    const top = members[COUNTS.length - 1]!.filter((i) => match[i])
    // The entry: the top layer's matching point farthest from the result, so the path visibly steps across the layers.
    const far = (i: number) => pts[i]!.distanceTo(pts[target]!)
    let cur = top.length ? top.reduce((a, b) => (far(b) > far(a) ? b : a)) : target
    const route: { l: number; i: number }[] = [{ l: COUNTS.length - 1, i: cur }]
    for (let l = COUNTS.length - 1; l >= 0; l--) {
      if (l < COUNTS.length - 1) route.push({ l, i: cur })
      for (let hop = 0; hop < 3; hop++) {
        const d = (i: number) => pts[i]!.distanceTo(pts[target]!)
        const next = members[l]!.filter((i) => match[i] && d(i) < d(cur) && pts[i]!.distanceTo(pts[cur]!) < 0.9).sort(
          (a, b) => d(a) - d(b)
        )[0]
        if (next === undefined) break
        cur = next
        route.push({ l, i: cur })
      }
    }
    if (cur !== target) route.push({ l: 0, i: target })

    // The light's run: each step's thread in turn, and each point on the route as the light reaches it.
    const STEP = 0.1
    const onRoute = new Map(route.map((r, k) => [`${r.l}:${r.i}`, k]))
    const list: HexSpec[] = members.flatMap((m, l) =>
      m.map((i): HexSpec => {
        const k = onRoute.get(`${l}:${i}`)
        const end = l === 0 && i === target
        return {
          at: at(l, i),
          r: end ? 0.1 : 0.065,
          h: end ? 0.34 : match[i] ? (k !== undefined ? 0.13 : 0.08) : 0.015,
          tone: end ? 2 : match[i] ? (k !== undefined ? 1 : 0) : 3,
          pulse: k !== undefined && !end ? k * STEP + 0.8 * STEP : undefined,
        }
      })
    )
    world.add(
      hexes(
        list,
        { quiet: color("label"), bright: color("bright"), accent: color("accent"), faint: color("dim") },
        time
      )
    )

    const [fills, outlines] = planes(
      COUNTS.map((_, l) => ({ center: new Vector3(0, y(l), 0), w: SIZE, d: SIZE })),
      color("grid"),
      color("line")
    )
    world.add(fills, outlines)

    const steps: ThreadSpec[] = route.slice(1).map((r, k) => {
      const from = at(route[k]!.l, route[k]!.i).add(new Vector3(0, 0.1, 0))
      const to = at(r.l, r.i).add(new Vector3(0, 0.1, 0))
      const drop = r.l !== route[k]!.l
      return {
        from,
        to,
        out: drop ? new Vector3() : new Vector3(0, 0.18, 0),
        in: drop ? new Vector3() : new Vector3(0, 0.18, 0),
        off: k * STEP,
        hot: true,
      }
    })
    world.add(threads(steps, color("glow"), color("bright"), time))

    const camera = isoCamera(0.45, 0.5)
    const h = SIZE / 2
    const extent = [-h, h].flatMap((sx) => [-h, h].flatMap((sz) => COUNTS.map((_, l) => new Vector3(sx, y(l), sz))))
    extent.push(new Vector3(0, y(COUNTS.length - 1) + 0.3, 0))
    return {
      scene: root,
      camera,
      ...illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.09) * 0.18),
    }
  },
}

export default scene
