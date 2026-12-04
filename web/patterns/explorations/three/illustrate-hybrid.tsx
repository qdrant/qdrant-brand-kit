import { Group, Scene, Vector3 } from "three"

import { isoCamera } from "./graphic-kit"
import {
  around,
  hairlines,
  hexes,
  illustrationView,
  shared,
  threads,
  type HexSpec,
  type ThreadSpec,
} from "./illustration-kit"
import type { ThreeScene } from "./stage"

// Hybrid search, illustrated (marketing designer, 2026-11-30): the idea of the home page's 02, not its data. Two
// searches as two orbits that cross: keywords (sparse) as a few large hexagons far apart, meaning (dense) as many
// small ones close together. A light runs around each orbit, and threads carry both into one result where they meet,
// the key result in the accent. No numbers, no labels. Performance: illustration-kit.ts.

const R = 1
const SPARSE = new Vector3(-0.58, 0, 0)
const DENSE = new Vector3(0.58, 0, 0)

const ring = (center: Vector3, n: number, r: number, h: number, tone: HexSpec["tone"], start: number) =>
  Array.from({ length: n }, (_, i): HexSpec => {
    const a = start + (i / n) * Math.PI * 2
    return {
      at: new Vector3(center.x + Math.cos(a) * R, 0, center.z + Math.sin(a) * R),
      r,
      h,
      tone,
      pulse: i / n,
    }
  })

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.09)

    const sparse = ring(SPARSE, 9, 0.11, 0.16, 0, 0.3)
    const dense = ring(DENSE, 56, 0.042, 0.06, 0, 0)
    // Where the orbits meet, the result: a taller hexagon in the accent, two smaller ones beside it.
    const result: HexSpec[] = [
      { at: new Vector3(0, 0, 0), r: 0.14, h: 0.4, tone: 2 },
      { at: new Vector3(-0.2, 0, 0.3), r: 0.1, h: 0.26, tone: 1 },
      { at: new Vector3(0.22, 0, -0.28), r: 0.09, h: 0.18, tone: 1 },
    ]
    world.add(
      hexes(
        [...sparse, ...dense, ...result],
        {
          quiet: color("label"),
          bright: color("bright"),
          accent: color("accent"),
          faint: color("dim"),
        },
        time
      )
    )
    world.add(
      hairlines(
        [
          { center: SPARSE, r: R },
          { center: DENSE, r: R },
        ],
        [],
        color("line")
      )
    )

    // Threads from the hexagons of each orbit nearest the meeting into the result's top.
    const top = new Vector3(0, 0.4, 0)
    const near = (list: HexSpec[], k: number) => [...list].sort((a, b) => a.at.length() - b.at.length()).slice(0, k)
    const list: ThreadSpec[] = [...near(sparse, 3), ...near(dense, 5)].map((h, i) => ({
      from: h.at.clone().setY(h.h),
      to: top,
      out: new Vector3(0, 0.45, 0),
      in: new Vector3(0, 0.35, 0),
      off: i * 0.13,
    }))
    world.add(threads(list, color("glow"), color("bright"), time))

    const camera = isoCamera(0.5, 0.62)
    const extent = around(
      [
        { center: SPARSE, r: R + 0.12 },
        { center: DENSE, r: R + 0.08 },
      ],
      [0, 0.45]
    )
    return {
      scene: root,
      camera,
      ...illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.12) * 0.22),
    }
  },
}

export default scene
