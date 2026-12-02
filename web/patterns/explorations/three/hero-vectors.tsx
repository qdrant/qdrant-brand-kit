import { Group, Scene, Vector3 } from "three"

import { gauss } from "../../../visuals/diagrams/lib"
import { rng } from "../../../visuals/diagrams/rand"
import { isoCamera, planes } from "./graphic-kit"
import { boxes, illustrationView, shared, threads, type BoxSpec, type ThreadSpec } from "./illustration-kit"
import type { ThreeScene } from "./stage"

// The Vectors, a hero illustration (marketing designer, 2026-12-01; the client asked for a technical hero, no planets
// or space): what Qdrant stores and compares. A field of points, each a row of bars, one bar per dimension of its
// embedding, as tall as the value's size; the query's vector stands above the field. A scan light sweeps the rows,
// and the three nearest points (cosine similarity, computed) stand lit, each with its score as a column at its end,
// the nearest the one key mark. Indigo and neutrals, no amaranth (web/guidelines.ts, illustrations). Performance:
// illustration-kit.ts.

const ROWS = 12
const DIMS = 20
const PITCH_X = 0.12
const PITCH_Z = 0.19
const TOP = 3

const unit = (v: number[]) => {
  const n = Math.hypot(...v) || 1
  return v.map((x) => x / n)
}

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.08)
    const rand = rng(29)

    // The query, and the points: some near it, most not.
    const query = unit(Array.from({ length: DIMS }, () => gauss(rand)))
    const rows = Array.from({ length: ROWS }, () => {
      const noise = rand() < 0.3 ? 0.35 : 1.4
      return unit(query.map((q) => q + gauss(rand) * noise))
    })
    const score = rows.map((r) => r.reduce((s, x, i) => s + x * query[i]!, 0))
    const ranked = score.map((s, i) => [s, i] as const).sort((a, b) => b[0] - a[0])
    const top = new Map(ranked.slice(0, TOP).map(([, i], rank) => [i, rank]))

    const width = DIMS * PITCH_X
    const x = (d: number) => -width / 2 + (d + 0.5) * PITCH_X
    const z = (r: number) => (r - (ROWS - 1) / 2) * PITCH_Z
    const height = (v: number) => 0.012 + Math.abs(v) * 0.42

    const bars: BoxSpec[] = []
    rows.forEach((row, r) => {
      const rank = top.get(r)
      row.forEach((v, d) =>
        bars.push({
          at: new Vector3(x(d), 0, z(r)),
          w: PITCH_X * 0.62,
          d: PITCH_Z * 0.5,
          h: rank === undefined ? height(v) : height(v) * 1.6 + 0.03,
          tone: rank === undefined ? 3 : 1,
          pulse: rank === undefined ? (r / ROWS) * 0.8 + (d / DIMS) * 0.06 : undefined,
        })
      )
      // Its score, a column at the row's end, for the nearest three.
      if (rank !== undefined)
        bars.push({
          at: new Vector3(width / 2 + 0.18, 0, z(r)),
          w: 0.1,
          d: PITCH_Z * 0.6,
          h: 0.12 + score[r]! * 0.45,
          tone: rank === 0 ? 2 : 1,
        })
    })
    // The query's vector, floating over the field's back edge.
    const qz = z(0) - 0.1
    const qy = 0.85
    query.forEach((v, d) =>
      bars.push({ at: new Vector3(x(d), qy, qz), w: PITCH_X * 0.62, d: 0.08, h: height(v), tone: 2 })
    )
    world.add(
      boxes(bars, { quiet: color("label"), bright: color("bright"), accent: color("star"), faint: color("dim") }, time)
    )

    const [fills, outlines] = planes(
      [
        { center: new Vector3(0, 0, 0), w: width + 0.1, d: ROWS * PITCH_Z + 0.05 },
        { center: new Vector3(0, qy, qz), w: width + 0.1, d: 0.2 },
      ],
      color("grid"),
      color("line")
    )
    world.add(fills, outlines)

    // A thread from the query down to each of the nearest three.
    const list: ThreadSpec[] = ranked.slice(0, TOP).map(([, r], rank) => ({
      from: new Vector3(-width / 2 - 0.08, qy, qz),
      to: new Vector3(-width / 2 - 0.08, 0.05, z(r)),
      out: new Vector3(-0.3, -0.2, 0),
      in: new Vector3(-0.3, 0.3, 0),
      off: rank * 0.18,
      hot: rank === 0,
    }))
    world.add(threads(list, color("glow"), color("bright"), time))

    const camera = isoCamera(0.6, 0.62)
    const extent = [-width / 2 - 0.5, width / 2 + 0.3].flatMap((ex) =>
      [z(0) - 0.25, z(ROWS - 1) + 0.15].flatMap((ez) => [0, qy + 0.3].map((ey) => new Vector3(ex, ey, ez)))
    )
    return {
      scene: root,
      camera,
      ...illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.08) * 0.14, true),
    }
  },
}

export default scene
