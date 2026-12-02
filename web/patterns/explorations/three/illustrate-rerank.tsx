import { Group, Scene, Vector3 } from "three"

import { isoCamera } from "./graphic-kit"
import { around, hairlines, hexes, illustrationView, shared, type HexSpec } from "./illustration-kit"
import type { ThreeScene } from "./stage"

// Reranking, illustrated (marketing designer, 2026-11-30): the idea of the home page's 05, not its data. Many
// candidates in a wide outer ring, fewer and larger in the rings within, and at the center the few that win,
// standing tall and ranked, the first in the accent: a prefetch, then a finer look that keeps the best. The rings turn
// slowly, each at its own pace, and a light sweeps inward from the outer ring to the winners. No numbers, no labels.
// Performance: illustration-kit.ts (one mesh per ring, as each turns on its own).

const RINGS = [
  { r: 1.55, n: 44, size: 0.045, h: 0.04, tone: 3, spin: 0.025 },
  { r: 1.08, n: 24, size: 0.06, h: 0.08, tone: 0, spin: -0.04 },
  { r: 0.64, n: 12, size: 0.075, h: 0.13, tone: 0, spin: 0.06 },
] as const
// The winners, ranked: the first in the middle, the next four around it, each a step shorter.
const WINNERS = [
  { x: 0, z: 0, h: 0.62 },
  { x: -0.2, z: 0.12, h: 0.46 },
  { x: 0.2, z: -0.12, h: 0.36 },
  { x: 0.02, z: 0.24, h: 0.28 },
  { x: -0.02, z: -0.24, h: 0.22 },
]

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.1)
    const colors = { quiet: color("label"), bright: color("bright"), accent: color("accent"), faint: color("dim") }

    // Each ring its own group, turning; the light reaches the outer ring first, the winners last.
    const spins = RINGS.map((ring, k) => {
      const group = new Group()
      group.add(
        hexes(
          Array.from({ length: ring.n }, (_, i): HexSpec => {
            const a = (i / ring.n) * Math.PI * 2
            return {
              at: new Vector3(Math.cos(a) * ring.r, 0, Math.sin(a) * ring.r),
              r: ring.size,
              h: ring.h,
              tone: ring.tone,
              pulse: k * 0.2,
            }
          }),
          colors,
          time
        )
      )
      world.add(group)
      return { group, spin: ring.spin }
    })
    world.add(
      hexes(
        WINNERS.map((w, i): HexSpec => ({
          at: new Vector3(w.x, 0, w.z),
          r: 0.1,
          h: w.h,
          tone: i === 0 ? 2 : 1,
          pulse: i === 0 ? undefined : 0.6,
        })),
        colors,
        time
      )
    )
    world.add(
      hairlines(
        RINGS.map((ring) => ({ center: new Vector3(), r: ring.r })),
        [],
        color("line"),
        0.45
      )
    )

    const camera = isoCamera(0.5, 0.6)
    const extent = around([{ center: new Vector3(), r: RINGS[0].r + 0.08 }], [0, 0.7])
    const view = illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.1) * 0.15)
    return {
      scene: root,
      camera,
      resize: view.resize,
      frame(tick) {
        const draw = view.frame?.(tick)
        if (draw === false) return false
        const t = tick.still ? 0 : tick.t
        for (const s of spins) s.group.rotation.y = t * s.spin
        world.updateMatrixWorld()
        return true
      },
    }
  },
}

export default scene
