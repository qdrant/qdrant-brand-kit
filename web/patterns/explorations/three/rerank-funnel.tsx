import { Group, Scene, Vector3 } from "three"

import { gauss, ids } from "../../../visuals/diagrams/lib"
import { rng } from "../../../visuals/diagrams/rand"
import { arcs, bars, clamp01, fitOrtho, isoCamera, labels, planes, type ArcSpec, type BarSpec } from "./graphic-kit"
import type { ThreeScene } from "./stage"

// Full-spectrum reranking, in three.js (marketing designer, 2026-11-29): the home page's 05 graphic
// (visuals/diagrams/rerank.tsx, the design lead's canvas diagram) as the funnel the docs describe
// (documentation/search/search-relevance). A prefetch retrieves 100 candidates by a dense search (cosine, computed
// from clustered 16-dimension vectors): they stand as a 10 by 10 field of bars on a raised plane, in rank order from
// the back, each as tall as its score. A rerank query picks the top 5, which fall along arcs to the row below, ranked.
// The method changes every cycle: late interaction (ColBERT, MaxSim; the scores are illustrative), a formula ($score
// plus a payload boost, computed) and MMR (diversity 0.5 over the 100 candidates, computed). Candidates that don't make
// the top 5 dim. The data is the diagram's. Performance: graphic-kit.ts.
// Its simple version (`still`, marketing designer, 2026-11-30): one rerank (late interaction), finished, with no
// timeline: the field, the 5 picked and their arcs down to the row, and two labels, the prefetch and the rerank. It
// draws once, and again only while it leans toward the pointer.

const LIMIT = 100
const TOP = 5
const DIM = 16
const CYCLE = 11
const START = 2 // when the rerank starts
const STEP = 0.4 // between two results
const DONE = START + TOP * STEP + 0.4
const METHODS = ["COLBERT", "FORMULA", "MMR"] as const
const DETAIL: Record<(typeof METHODS)[number], string> = {
  COLBERT: "MAXSIM",
  FORMULA: "$SCORE + BOOST",
  MMR: "DIVERSITY 0.5",
}
const GRID = 10
const CELL = 0.2
const BAR = 0.12
const UP = 1.05 // the candidates' plane over the results' row

type Candidate = { id: string; score: number }
type Result = { id: string; score: string; value: number; from: number }
type Run = { method: (typeof METHODS)[number]; candidates: Candidate[]; top: Result[] }

const unit = (v: number[]) => {
  const n = Math.hypot(...v) || 1
  return v.map((x) => x / n)
}
const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i]!, 0)

// The diagram's run, computed the same way.
function make(cycle: number): Run {
  const rand = rng(410 + cycle)
  const method = METHODS[cycle % METHODS.length]!
  const query = unit(Array.from({ length: DIM }, () => gauss(rand)))
  const centers = Array.from({ length: 5 }, () => unit(query.map((x) => x + gauss(rand) * (0.15 + rand() * 0.05))))
  const names = ids(LIMIT, rand)
  const vectors = names.map(() => {
    const c = centers[Math.floor(rand() * centers.length)]!
    return unit(c.map((x) => x + gauss(rand) * 0.4))
  })
  const order = vectors.map((v, i) => ({ i, score: dot(v, query) })).sort((a, b) => b.score - a.score)
  const candidates = order.map(({ i, score }) => ({ id: names[i]!, score }))
  const vecs = order.map(({ i }) => vectors[i]!)
  let top: Result[]
  if (method === "MMR") {
    // Maximal marginal relevance, lambda = 1 - diversity.
    const lambda = 0.5
    const picked: number[] = []
    while (picked.length < TOP) {
      let best = -1
      let bestScore = -Infinity
      candidates.forEach((c, i) => {
        if (picked.includes(i)) return
        const redundancy = picked.length ? Math.max(...picked.map((j) => dot(vecs[i]!, vecs[j]!))) : 0
        const value = lambda * c.score - (1 - lambda) * redundancy
        if (value > bestScore) {
          bestScore = value
          best = i
        }
      })
      picked.push(best)
    }
    // In selection order, with each one's similarity to the query.
    top = picked.map((i, r) => ({
      id: candidates[i]!.id,
      score: candidates[i]!.score.toFixed(3),
      value: 1 - r / TOP,
      from: i,
    }))
  } else if (method === "FORMULA") {
    // $score plus 0.1 or 0.2 when a payload field matches.
    const boost = candidates.map(() => (rand() < 0.25 ? (rand() < 0.5 ? 0.2 : 0.1) : 0))
    top = candidates
      .map((c, i) => ({ id: c.id, value: c.score + boost[i]!, from: i }))
      .sort((a, b) => b.value - a.value)
      .slice(0, TOP)
      .map((r) => ({ ...r, score: r.value.toFixed(3) }))
  } else {
    // MaxSim: illustrative scores, loosely following the first stage.
    top = candidates
      .map((c, i) => ({ id: c.id, value: 22 - (i / LIMIT) * 12 + rand() * 1.2, from: i }))
      .sort((a, b) => b.value - a.value)
      .slice(0, TOP)
      .map((r) => ({ ...r, score: r.value.toFixed(2) }))
  }
  return { method, candidates, top }
}

function rerank(simple: boolean): ThreeScene {
  return {
    animate: !simple,
    build({ size, palette, color, renderer }) {
      const root = new Scene()
      const world = new Group()
      root.add(world)

      // The candidates' field, raised and back; the results' row below and in front.
      const fieldW = GRID * CELL
      const field = new Vector3(0, UP, -0.55)
      const row = new Vector3(0, 0, 1.05)
      const rowW = fieldW
      const rowD = 0.36
      const cell = (r: number) =>
        new Vector3(
          field.x - fieldW / 2 + ((r % GRID) + 0.5) * CELL,
          UP,
          field.z - fieldW / 2 + (Math.floor(r / GRID) + 0.5) * CELL
        )
      const slot = (i: number) => new Vector3(row.x - rowW / 2 + 0.2 + i * ((rowW - 0.4) / (TOP - 1)), 0, row.z)
      const [fills, outlines] = planes(
        [
          { center: field, w: fieldW, d: fieldW },
          { center: row, w: rowW, d: rowD },
        ],
        color("grid"),
        color("line")
      )
      world.add(fills, outlines)

      const shared = { u_e: { value: 0 }, u_fade: { value: 1 } }
      const barSet = bars(LIMIT + TOP, color("label"), color("bright"), shared)
      const arcSet = arcs(color("glow"), color("bright"), shared)
      world.add(barSet.mesh, arcSet.line)

      // ---- Labels ---------------------------------------------------------------------------------------------------
      const ui = labels(renderer, palette)
      const prefetch = ui.tag("", `${ui.span("PREFETCH", palette.star)}&nbsp;&nbsp;LIMIT ${LIMIT}`)
      const rerankTag = ui.tag()
      const detail = ui.tag()
      const result = ui.tag(ui.chip)

      // ---- One run ----------------------------------------------------------------------------------------------------
      let cycle = -1
      let run = make(0)
      let tops: Vector3[] = []
      const write = () => {
        const kept = new Set(run.top.map((r) => r.from))
        const hi = run.candidates[0]!.score
        const lo = run.candidates[LIMIT - 1]!.score
        const specs: BarSpec[] = run.candidates.map((c, r) => ({
          at: cell(r),
          w: BAR,
          d: BAR,
          h: 0.04 + 0.32 * clamp01((c.score - lo) / Math.max(1e-6, hi - lo)),
          rise: 0.2 + r * 0.008,
          hot: kept.has(r),
          dim: kept.has(r) ? undefined : DONE,
        }))
        const values = run.top.map((r) => r.value)
        const vmax = Math.max(...values)
        const vmin = Math.min(...values)
        tops = run.top.map((r, i) => {
          const h = 0.25 + 0.4 * (vmax > vmin ? (r.value - vmin) / (vmax - vmin) : 1)
          specs.push({ at: slot(i), w: 0.17, d: 0.17, h, rise: START + i * STEP + 0.35, hot: i === 0 })
          return slot(i).setY(h)
        })
        barSet.write(specs)
        const list: ArcSpec[] = run.top.map((r, i) => ({
          from: cell(r.from).setY(UP + specs[r.from]!.h),
          to: tops[i]!.clone(),
          out: new Vector3(0, 0.3, 0),
          in: new Vector3(0, 0.55, 0),
          start: START + i * STEP,
          dur: 0.5,
          hot: i === 0,
        }))
        arcSet.write(list)
        ui.text(
          rerankTag,
          simple
            ? `${ui.span("RERANK", palette.star)}&nbsp;&nbsp;TOP ${TOP}`
            : `${ui.span("RERANK", palette.star)}&nbsp;&nbsp;${ui.span(run.method, palette.bright)}`
        )
        ui.text(detail, `${ui.span(`TOP ${TOP}`, palette.star)}&nbsp;&nbsp;${DETAIL[run.method]}`)
        ui.text(result, `${ui.span(run.top[0]!.id, palette.star)}&nbsp;&nbsp;${run.top[0]!.score}`)
      }

      // ---- The view ---------------------------------------------------------------------------------------------------
      const camera = isoCamera(0.5, 0.56)
      const extent = [
        ...[-1, 1].flatMap((sx) =>
          [-1, 1].flatMap((sz) =>
            [0, 0.36].map((h) => new Vector3(field.x + (sx * fieldW) / 2, UP + h, field.z + (sz * fieldW) / 2))
          )
        ),
        ...[-1, 1].flatMap((sx) =>
          [-1, 1].flatMap((sz) =>
            [0, 0.65].map((h) => new Vector3(row.x + (sx * rowW) / 2, h, row.z + (sz * rowD) / 2))
          )
        ),
      ]
      const margins = (h: number) => ({ top: 44, right: 18, bottom: Math.min(64, h * 0.16) + 18, left: 18 })
      fitOrtho(camera, extent, size, margins(size.height))
      // The results' row's corners: its labels go under the lowest of them on screen, clear of every bar (bars stand
      // up from the row, so nothing of theirs is lower), the rerank on the left and what the method does on the right.
      const rowCorners = [-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => new Vector3(row.x + (sx * rowW) / 2, 0, row.z + (sz * rowD) / 2))
      )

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
          const e = still || simple ? 7 : t % CYCLE
          const fade = 1 - clamp01((e - (CYCLE - 1.2)) / 1)
          const moving = !simple && (e < DONE + 0.6 || e > CYCLE - 1.3)
          const leaning = Math.abs(pointer.x * 0.1 - lean.x) > 1e-4 || Math.abs(pointer.y * 0.05 - lean.y) > 1e-4
          if (!moving && !leaning && !dirty) return false
          dirty = false

          lean = { x: pointer.x * 0.1, y: pointer.y * 0.05 }
          world.rotation.set(-lean.y, lean.x, 0)
          world.updateMatrixWorld()
          shared.u_e.value = e
          shared.u_fade.value = fade

          // The prefetch heads the card; the field under it is all its candidates.
          ui.place(prefetch, 18, 18, fade)
          const below = Math.max(...rowCorners.map((corner) => ui.screen(corner, world, camera, s)[1])) + 12
          const rw = ui.width(rerankTag)
          const dw = ui.width(detail)
          const oneLine = 18 + rw + 16 + dw + 18 <= s.width
          ui.place(rerankTag, 18, below, clamp01((e - 1.4) / 0.4) * fade)
          ui.place(
            detail,
            s.width - 18 - dw,
            oneLine ? below : below + 16,
            simple ? 0 : clamp01((e - DONE - 0.2) / 0.4) * fade
          )
          // The first result, over its bar.
          const [tx, ty] = ui.screen(tops[0] ?? row, world, camera, s)
          const w = ui.width(result)
          ui.place(
            result,
            Math.max(8, Math.min(tx - w / 2, s.width - w - 8)),
            ty - 36,
            simple ? 0 : clamp01((e - START - 0.6) / 0.3) * fade
          )
          return true
        },
        dispose: ui.dispose,
      }
    },
  }
}

export default rerank(false)
export const still = rerank(true)
