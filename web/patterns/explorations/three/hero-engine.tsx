import { Group, Scene, Vector3 } from "three"

import { rng } from "../../../visuals/diagrams/rand"
import { isoCamera } from "./graphic-kit"
import { boxes, illustrationView, shared, threads, type BoxSpec, type ThreadSpec } from "./illustration-kit"
import type { ThreeScene } from "./stage"

// The Engine, a hero illustration (marketing designer, 2026-12-01; the client asked for a technical hero, no planets
// or space): Qdrant as a processor die, for the engine built in Rust for speed (SIMD, quantization, an index in
// memory). A board, its pins along every edge, and on it the die: a grid of compute cells around a raised core, the
// one key mark. Data runs in along the traces from the pins to the die, and processing spreads out from the core
// across the cells in slow waves. Indigo and neutrals, no amaranth (web/guidelines.ts, illustrations). Performance:
// illustration-kit.ts.

const BOARD = 3.4
const DIE = 2.0
const GRID = 10
const PINS = 12

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const time = shared(0.09)
    const rand = rng(7)

    // The board and the die, each a slab, in the page's quietest tones.
    world.add(
      boxes(
        [
          { at: new Vector3(0, 0, 0), w: BOARD, d: BOARD, h: 0.1, tone: 3 },
          { at: new Vector3(0, 0.1, 0), w: DIE + 0.16, d: DIE + 0.16, h: 0.06, tone: 0 },
        ],
        { quiet: color("line"), bright: color("bright"), accent: color("star"), faint: color("grid") },
        time
      )
    )

    // The die's cells: low blocks of slightly different heights, a wave of light running out from the core; the core
    // itself, raised in the middle.
    const top = 0.16
    const pitch = DIE / GRID
    const cells: BoxSpec[] = []
    const reach = Math.hypot(DIE / 2, DIE / 2)
    for (let gx = 0; gx < GRID; gx++)
      for (let gz = 0; gz < GRID; gz++) {
        const x = -DIE / 2 + (gx + 0.5) * pitch
        const z = -DIE / 2 + (gz + 0.5) * pitch
        if (Math.abs(x) < pitch * 1.6 && Math.abs(z) < pitch * 1.6) continue // the core's place
        const r = Math.hypot(x, z)
        cells.push({
          at: new Vector3(x, top, z),
          w: pitch * 0.78,
          d: pitch * 0.78,
          h: 0.03 + rand() * 0.06,
          tone: 3,
          pulse: (r / reach) * 0.55,
        })
      }
    const core: BoxSpec[] = [
      { at: new Vector3(0, top, 0), w: pitch * 2.6, d: pitch * 2.6, h: 0.12, tone: 0 },
      { at: new Vector3(0, top + 0.12, 0), w: pitch * 1.7, d: pitch * 1.7, h: 0.22, tone: 1 },
      { at: new Vector3(0, top + 0.34, 0), w: pitch * 0.9, d: pitch * 0.9, h: 0.06, tone: 2 },
    ]
    world.add(
      boxes(
        [...cells, ...core],
        { quiet: color("label"), bright: color("bright"), accent: color("star"), faint: color("dim") },
        time
      )
    )

    // The pins along the board's four edges, and a trace from each to the die's nearest edge.
    const pins: BoxSpec[] = []
    const traces: ThreadSpec[] = []
    const edge = BOARD / 2 - 0.1
    const sides: [Vector3, Vector3][] = [
      [new Vector3(1, 0, 0), new Vector3(0, 0, 1)],
      [new Vector3(-1, 0, 0), new Vector3(0, 0, 1)],
      [new Vector3(0, 0, 1), new Vector3(1, 0, 0)],
      [new Vector3(0, 0, -1), new Vector3(1, 0, 0)],
    ]
    sides.forEach(([out, along], s) => {
      for (let k = 0; k < PINS; k++) {
        const u = (k - (PINS - 1) / 2) / ((PINS - 1) / 2) // -1 to 1 along the edge
        const pin = out
          .clone()
          .multiplyScalar(edge)
          .addScaledVector(along, u * (BOARD / 2 - 0.35))
        pins.push({
          at: pin.clone().setY(0.1),
          w: out.x ? 0.14 : 0.05,
          d: out.x ? 0.05 : 0.14,
          h: 0.025,
          tone: 0,
        })
        const land = out
          .clone()
          .multiplyScalar(DIE / 2 + 0.08)
          .addScaledVector(along, u * (DIE / 2 - 0.12))
        traces.push({
          from: pin.clone().setY(0.105),
          to: land.setY(0.165),
          out: out.clone().multiplyScalar(-0.35),
          in: out.clone().multiplyScalar(0.3),
          off: (s * PINS + k) * 0.037 + rand() * 0.1,
          hot: k % 4 === 1,
        })
      }
    })
    world.add(
      boxes(pins, { quiet: color("label"), bright: color("bright"), accent: color("star"), faint: color("dim") }, time)
    )
    world.add(threads(traces, color("glow"), color("bright"), time))

    const camera = isoCamera(0.62, 0.6)
    const h = BOARD / 2
    const extent = [-h, h].flatMap((x) => [-h, h].flatMap((z) => [0, 0.5].map((y) => new Vector3(x, y, z))))
    return {
      scene: root,
      camera,
      ...illustrationView(world, camera, extent, size, time, (t) => Math.sin(t * 0.08) * 0.14, true),
    }
  },
}

export default scene
