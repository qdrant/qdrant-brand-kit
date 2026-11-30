import { Group, Scene, Vector3 } from "three"

import { ids } from "../../../visuals/diagrams/lib"
import { rng } from "../../../visuals/diagrams/rand"
import { arcs, bars, clamp01, fitOrtho, isoCamera, labels, planes, type ArcSpec, type BarSpec } from "./graphic-kit"
import type { ThreeScene } from "./stage"

// Native hybrid search, in three.js (marketing designer, 2026-11-29): the home page's 02 graphic
// (visuals/diagrams/hybrid.tsx, the design lead's canvas diagram) in depth. The top 6 of a sparse search (BM25 scores)
// and of a dense search (cosine) stand as bars on two raised planes, each as tall as its score; arcs carry every result
// down to the fused list in front, ranked by reciprocal rank fusion, computed the way Qdrant's Query API does it:
// score = sum of 1 / (k + rank) over the lists a point is in, ranks from 0, k = 2, its default (docs:
// search/hybrid-queries). Results that miss the fused top 6 dim. New lists every cycle. The data is the diagram's.
// Performance: graphic-kit.ts.
// Its simple version (`still`, marketing designer, 2026-11-30): one fusion, finished, with no timeline: the planes,
// the bars and every arc as they stand once it's done, and only the three planes' titles. It draws once, and again
// only while it leans toward the pointer.

const TOP = 6
const RRF_K = 2
const CYCLE = 11
const MERGE = 1.9 // when the fusion starts
const STEP = 0.28 // between two fused results
const MERGED = MERGE + TOP * STEP
const PLANE_W = 1.9
const PLANE_D = 0.5
const UP = 0.95 // the source planes' height over the fused plane
const BAR = 0.17

type Entry = { id: string; score: number }
type Fused = { id: string; score: number; sparse: number; dense: number }
type Run = { sparse: Entry[]; dense: Entry[]; fused: Fused[] }

// The diagram's lists, computed the same way.
function make(cycle: number): Run {
  const rand = rng(720 + cycle)
  const pool = ids(9, rand)
  const shuffle = (items: string[]) => {
    const out = [...items]
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[out[i], out[j]] = [out[j]!, out[i]!]
    }
    return out
  }
  let bm25 = 12 + rand() * 4
  const sparse = shuffle(pool)
    .slice(0, TOP)
    .map((id) => {
      const entry = { id, score: bm25 }
      bm25 -= 0.5 + rand() * 1.6
      return entry
    })
  let cosine = 0.86 + rand() * 0.08
  const dense = shuffle(pool)
    .slice(0, TOP)
    .map((id) => {
      const entry = { id, score: cosine }
      cosine -= 0.008 + rand() * 0.03
      return entry
    })
  const rankIn = (list: Entry[], id: string) => list.findIndex((e) => e.id === id)
  const fused = [...new Set([...sparse, ...dense].map((e) => e.id))]
    .map((id) => {
      const rs = rankIn(sparse, id)
      const rd = rankIn(dense, id)
      const score = (rs >= 0 ? 1 / (RRF_K + rs) : 0) + (rd >= 0 ? 1 / (RRF_K + rd) : 0)
      return { id, score, sparse: rs, dense: rd }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP)
  return { sparse, dense, fused }
}

function hybrid(simple: boolean): ThreeScene {
  return {
    animate: !simple,
    build({ size, palette, color, renderer }) {
      const root = new Scene()
      const world = new Group()
      root.add(world)

      // Where things stand: the sparse plane back left, the dense plane back right, both raised; the fusion in front.
      const centers = {
        sparse: new Vector3(-1.05, UP, -0.75),
        dense: new Vector3(1.05, UP, -0.75),
        fused: new Vector3(0, 0, 0.55),
      }
      const slot = (center: Vector3, r: number) =>
        new Vector3(center.x - PLANE_W / 2 + 0.2 + r * ((PLANE_W - 0.4) / (TOP - 1)), center.y, center.z)
      const [fills, outlines] = planes(
        Object.values(centers).map((center) => ({ center, w: PLANE_W, d: PLANE_D })),
        color("grid"),
        color("line")
      )
      world.add(fills, outlines)

      const shared = { u_e: { value: 0 }, u_fade: { value: 1 } }
      const barSet = bars(TOP * 3, color("label"), color("bright"), shared)
      const arcSet = arcs(color("glow"), color("bright"), shared)
      world.add(barSet.mesh, arcSet.line)

      // ---- Labels ---------------------------------------------------------------------------------------------------
      const ui = labels(renderer, palette)
      const titles = {
        sparse: ui.tag("", `${ui.span("SPARSE", palette.star)}&nbsp;&nbsp;BM25`),
        dense: ui.tag("", `${ui.span("DENSE", palette.star)}&nbsp;&nbsp;COS`),
        fused: ui.tag("", `${ui.span("RRF", palette.star)}&nbsp;&nbsp;K ${RRF_K}`),
      }
      const result = ui.tag(`${ui.chip};display:flex;flex-direction:column;gap:5px`)

      // ---- One run ----------------------------------------------------------------------------------------------------
      let cycle = -1
      let run = make(0)
      let tops: Vector3[] = []
      const write = () => {
        const kept = new Set(run.fused.map((f) => f.id))
        const maxBm25 = run.sparse[0]!.score
        const specs: BarSpec[] = []
        const height = (v: number) => 0.12 + 0.55 * v
        run.sparse.forEach((e, r) => {
          specs.push({
            at: slot(centers.sparse, r),
            w: BAR,
            d: BAR,
            h: height(e.score / maxBm25),
            rise: 0.2 + r * 0.1,
            dim: kept.has(e.id) ? undefined : MERGED,
          })
        })
        run.dense.forEach((e, r) => {
          specs.push({
            at: slot(centers.dense, r),
            w: BAR,
            d: BAR,
            h: height(clamp01((e.score - 0.6) / 0.35)),
            rise: 0.5 + r * 0.1,
            dim: kept.has(e.id) ? undefined : MERGED,
          })
        })
        // A fused score is at most 1 / 2 + 1 / 2.
        tops = run.fused.map((f, r) => {
          const h = height(f.score)
          specs.push({ at: slot(centers.fused, r), w: BAR, d: BAR, h, rise: MERGE + r * STEP + 0.35, hot: r === 0 })
          return slot(centers.fused, r).setY(h)
        })
        barSet.write(specs)

        // The fusion: an arc from each result's source ranks to its fused rank.
        const up = new Vector3(0, 0.35, 0)
        const list: ArcSpec[] = []
        run.fused.forEach((f, r) => {
          const to = tops[r]!.clone()
          const timing = { start: MERGE + r * STEP, dur: 0.5, hot: r === 0 }
          if (f.sparse >= 0) {
            const from = slot(centers.sparse, f.sparse).setY(UP + specs[f.sparse]!.h)
            list.push({ from, to, out: up, in: up, ...timing })
          }
          if (f.dense >= 0) {
            const from = slot(centers.dense, f.dense).setY(UP + specs[TOP + f.dense]!.h)
            list.push({ from, to, out: up, in: up, ...timing })
          }
        })
        arcSet.write(list)

        const top = run.fused[0]!
        const terms = [top.sparse, top.dense].filter((r) => r >= 0).map((r) => `1/${RRF_K + r}`)
        ui.text(
          result,
          `<span>${ui.span(top.id, palette.star)}&nbsp;&nbsp;${top.score.toFixed(3)}</span>` +
            `<span>${terms.join(" + ")} = ${ui.span(top.score.toFixed(3), palette.star)}</span>`
        )
      }

      // ---- The view ---------------------------------------------------------------------------------------------------
      const camera = isoCamera(0.5, 0.52)
      const extent = Object.values(centers).flatMap((c) =>
        [-1, 1].flatMap((sx) =>
          [-1, 1].flatMap((sz) =>
            [0, 0.7].map((h) => new Vector3(c.x + (sx * PLANE_W) / 2, c.y + h, c.z + (sz * PLANE_D) / 2))
          )
        )
      )
      const margins = (h: number) => ({ top: 28, right: 18, bottom: Math.min(64, h * 0.16), left: 18 })
      fitOrtho(camera, extent, size, margins(size.height))
      const titleAt = {
        // Each title under its plane's front left corner, clear of the bars.
        sparse: new Vector3(centers.sparse.x - PLANE_W / 2, UP, centers.sparse.z + PLANE_D / 2),
        dense: new Vector3(centers.dense.x - PLANE_W / 2, UP, centers.dense.z + PLANE_D / 2),
        fused: new Vector3(centers.fused.x - PLANE_W / 2, 0, centers.fused.z + PLANE_D / 2),
        // The top result's sum, under the fused plane's front right corner.
        result: new Vector3(centers.fused.x + PLANE_W / 2, 0, centers.fused.z + PLANE_D / 2),
      }

      let dirty = true
      let lean = { x: 0, y: 0 }
      return {
        scene: root,
        camera,
        resize(s) {
          fitOrtho(camera, extent, s, margins(s.height))
          dirty = true
        },
        frame({ t, still, pointer, size: s }) {
          const c = still || simple ? 0 : Math.floor(t / CYCLE)
          if (c !== cycle) {
            cycle = c
            run = make(c)
            write()
            dirty = true
          }
          const e = still || simple ? 6 : t % CYCLE
          const fade = 1 - clamp01((e - (CYCLE - 1.2)) / 1)
          const done = clamp01((e - MERGED - 0.2) / 0.4) * fade
          const moving = !simple && (e < MERGED + 1 || e > CYCLE - 1.3)
          const leaning = Math.abs(pointer.x * 0.1 - lean.x) > 1e-4 || Math.abs(pointer.y * 0.05 - lean.y) > 1e-4
          if (!moving && !leaning && !dirty) return false
          dirty = false

          lean = { x: pointer.x * 0.1, y: pointer.y * 0.05 }
          world.rotation.set(-lean.y, lean.x, 0)
          world.updateMatrixWorld()
          shared.u_e.value = e
          shared.u_fade.value = fade

          const [sx, sy] = ui.screen(titleAt.sparse, world, camera, s)
          ui.place(titles.sparse, sx, sy + 16, fade)
          const [dx, dy] = ui.screen(titleAt.dense, world, camera, s)
          ui.place(titles.dense, dx, dy + 16, fade)
          const [fx, fy] = ui.screen(titleAt.fused, world, camera, s)
          ui.place(titles.fused, fx, fy + 8, clamp01((e - MERGE + 0.3) / 0.4) * fade)
          const [rx, ry] = ui.screen(titleAt.result, world, camera, s)
          const w = ui.width(result)
          ui.place(result, Math.max(8, Math.min(rx - w, s.width - w - 8)), ry + 8, simple ? 0 : done)
          return true
        },
        dispose: ui.dispose,
      }
    },
  }
}

export default hybrid(false)
export const still = hybrid(true)
