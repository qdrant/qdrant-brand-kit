import { Group, Scene, Vector3 } from "three"

import { rng } from "../../../visuals/diagrams/rand"
import { isoCamera } from "./graphic-kit"
import { hairlines, hexes, illustrationView, shared, threads, type HexSpec, type ThreadSpec } from "./illustration-kit"
import type { ThreeScene } from "./stage"

// Multivector, illustrated (marketing designer, 2026-11-30): the idea of the home page's 03, not its data. A query is
// many vectors, not one: its tokens stand in a row, and the document's tokens as a field across from it. Each query
// token reaches for the one document token that matches it best (late interaction), a thread each, with a light
// running along them; the matches stand lit, the rest of the field quiet. No numbers, no labels. Performance:
// illustration-kit.ts.

const NQ = 6
const COLS = 5
const ROWS = 7
const PITCH = 0.26
const QX = -1.15

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.11)
    const rand = rng(33)

    const qz = (i: number) => (i - (NQ - 1) / 2) * 0.34
    const query: HexSpec[] = Array.from({ length: NQ }, (_, i) => ({
      at: new Vector3(QX, 0, qz(i)),
      r: 0.11,
      h: 0.22,
      tone: 0,
    }))
    // The document's field, and each query token's best match in it (a different one each).
    const cell = (c: number, r: number) =>
      new Vector3(0.35 + c * PITCH, 0, (r - (ROWS - 1) / 2) * PITCH * 0.92 + (c % 2) * PITCH * 0.46 - PITCH * 0.23)
    const picks = new Set<number>()
    while (picks.size < NQ) picks.add(Math.floor(rand() * COLS * ROWS))
    const best = [...picks].sort((a, b) => (a % ROWS) - (b % ROWS))
    const field: HexSpec[] = Array.from({ length: COLS * ROWS }, (_, k) => {
      const hit = best.indexOf(k)
      return {
        at: cell(Math.floor(k / ROWS), k % ROWS),
        r: 0.075,
        h: hit >= 0 ? 0.2 : 0.03 + rand() * 0.04,
        tone: hit >= 0 ? 1 : 3,
      }
    })
    world.add(
      hexes(
        [...query, ...field],
        {
          quiet: color("label"),
          bright: color("bright"),
          accent: color("accent"),
          faint: color("dim"),
        },
        time
      )
    )
    // The two sides' floors, as hairlines under them.
    const x0 = 0.35 - PITCH * 0.6
    const x1 = 0.35 + (COLS - 1) * PITCH + PITCH * 0.6
    const z = (ROWS / 2) * PITCH * 0.92 + 0.1
    world.add(
      hairlines(
        [],
        [
          [new Vector3(QX - 0.22, 0, -1.05), new Vector3(QX - 0.22, 0, 1.05)],
          [
            new Vector3(x0, 0, -z),
            new Vector3(x1, 0, -z),
            new Vector3(x1, 0, z),
            new Vector3(x0, 0, z),
            new Vector3(x0, 0, -z),
          ],
        ],
        color("line")
      )
    )

    const list: ThreadSpec[] = query.map((q, i) => {
      const target = field[best[i]!]!
      return {
        from: q.at.clone().setY(q.h),
        to: target.at.clone().setY(target.h),
        out: new Vector3(0.35, 0.55, 0),
        in: new Vector3(-0.25, 0.5, 0),
        off: i * 0.16,
      }
    })
    world.add(threads(list, color("glow"), color("bright"), time))

    const camera = isoCamera(0.5, 0.7)
    const extent = [QX - 0.3, x1 + 0.1].flatMap((x) =>
      [-1.1, 1.1].flatMap((zz) => [0, 0.7].map((h) => new Vector3(x, h, zz)))
    )
    return {
      scene: root,
      camera,
      ...illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.1) * 0.2),
    }
  },
}

export default scene
