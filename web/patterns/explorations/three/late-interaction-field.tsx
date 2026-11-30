import { Group, Scene, Vector3 } from "three"

import { gauss, ids } from "../../../visuals/diagrams/lib"
import { rng } from "../../../visuals/diagrams/rand"
import { bars, clamp01, fitOrtho, isoCamera, labels, planes, type BarSpec } from "./graphic-kit"
import type { ThreeScene } from "./stage"

// Built-in multivector, in three.js (marketing designer, 2026-11-29): the home page's 03 graphic
// (visuals/diagrams/late-interaction.tsx, the design lead's canvas diagram) as a landscape. 8 query token vectors
// against the 20 token vectors of a document: their cosine similarities (24 dimensions, computed) stand as bars on an
// 8 by 20 field, each as tall as its similarity. Row by row the field rises, each row's maximum lit; the maxima rise
// again in a MAX column beside the field and sum to the document's MaxSim score, as late interaction models
// (ColBERT) score with multivectors (docs: concepts/vectors#multivectors). Three documents are scored in turn and
// ranked. The data is the diagram's. Performance: graphic-kit.ts.
// Its simple version (`still`, marketing designer, 2026-11-30): one document, scored, with no timeline: the whole
// field standing, each row's maximum lit and the rest dimmed, the MAX column beside it, and only the field's labels
// (the token rows and columns, MAX). It draws once, and again only while it leans toward the pointer.

const DIM = 24
const NQ = 8
const ND = 20
const CYCLE = 8
const DOCS = 3
const ROW = 0.5 // between two rows
const SCAN = 0.016 // between two cells of a row
const CELL = 0.13
const BAR = 0.085
const GAP = 0.32 // between the field and the MAX column
const DONE = 0.3 + NQ * ROW + 0.2

type Doc = { id: string; sim: number[][]; max: number[]; arg: number[]; score: number }

const unit = (v: number[]) => {
  const n = Math.hypot(...v) || 1
  return v.map((x) => x / n)
}

// The diagram's documents, computed the same way.
function makeDocs(set: number): Doc[] {
  const rand = rng(900 + set)
  const random = () => unit(Array.from({ length: DIM }, () => gauss(rand)))
  const query = Array.from({ length: NQ }, random)
  return ids(DOCS, rand).map((id) => {
    // Some document tokens are near a query token, the rest are unrelated.
    const tokens = Array.from({ length: ND }, () => {
      if (rand() > 0.45) return random()
      const near = query[Math.floor(rand() * NQ)]!
      const noise = 0.35 + rand() * 0.6
      return unit(near.map((x) => x + gauss(rand) * noise * 0.2))
    })
    const sim = query.map((q) => tokens.map((d) => q.reduce((sum, x, k) => sum + x * d[k]!, 0)))
    const arg = sim.map((row) => row.indexOf(Math.max(...row)))
    const max = sim.map((row, i) => row[arg[i]!]!)
    return { id, sim, max, arg, score: max.reduce((a, b) => a + b, 0) }
  })
}

function multivector(simple: boolean): ThreeScene {
  return {
    animate: !simple,
    build({ size, palette, color, renderer }) {
      const root = new Scene()
      const world = new Group()
      root.add(world)

      // The field (rows along z, document tokens along x) and the MAX column beside it, centered.
      const fieldW = ND * CELL
      const fieldD = NQ * CELL
      const x0 = -(fieldW + GAP + CELL) / 2
      const z0 = -fieldD / 2
      const cell = (i: number, j: number) => new Vector3(x0 + (j + 0.5) * CELL, 0, z0 + (i + 0.5) * CELL)
      const maxCell = (i: number) => new Vector3(x0 + fieldW + GAP + CELL / 2, 0, z0 + (i + 0.5) * CELL)
      const [fills, outlines] = planes(
        [
          { center: new Vector3(x0 + fieldW / 2, 0, 0), w: fieldW, d: fieldD },
          { center: new Vector3(x0 + fieldW + GAP + CELL / 2, 0, 0), w: CELL, d: fieldD },
        ],
        color("grid"),
        color("line")
      )
      world.add(fills, outlines)

      const shared = { u_e: { value: 0 }, u_fade: { value: 1 } }
      const barSet = bars(NQ * ND + NQ, color("label"), color("bright"), shared)
      world.add(barSet.mesh)
      const height = (v: number) => 0.02 + 0.7 * Math.pow(Math.max(0, v), 1.3)
      const rowEnd = (i: number) => 0.3 + i * ROW + ND * SCAN

      // ---- Labels ---------------------------------------------------------------------------------------------------
      const ui = labels(renderer, palette)
      const docTag = ui.tag(ui.chip)
      const rank = ui.tag(`display:flex;flex-direction:column;gap:5px;padding:2px 0`)
      const qTag = ui.tag("", `Q0–Q${NQ - 1}`)
      const dTag = ui.tag("", `D0–D${ND - 1}`)
      const maxTag = ui.tag("", "MAX")
      const sumTag = ui.tag(ui.chip)

      // ---- One document -----------------------------------------------------------------------------------------------
      let set = -1
      let index = -1
      let docs = makeDocs(0)
      const write = (doc: Doc) => {
        const specs: BarSpec[] = []
        for (let i = 0; i < NQ; i++)
          for (let j = 0; j < ND; j++)
            specs.push({
              at: cell(i, j),
              w: BAR,
              d: BAR,
              h: height(doc.sim[i]![j]!),
              rise: 0.3 + i * ROW + j * SCAN,
              hot: doc.arg[i] === j,
              dim: doc.arg[i] === j ? undefined : rowEnd(i) + 0.1,
            })
        for (let i = 0; i < NQ; i++)
          specs.push({ at: maxCell(i), w: BAR, d: BAR, h: height(doc.max[i]!), rise: rowEnd(i) + 0.05, hot: true })
        barSet.write(specs)
        ui.text(docTag, `DOC&nbsp;&nbsp;${ui.span(doc.id, palette.star)}&nbsp;&nbsp;${NQ} × ${ND} TOKENS`)
      }

      // ---- The view ---------------------------------------------------------------------------------------------------
      const camera = isoCamera(0.5, 0.8)
      const extent = [
        [x0, z0],
        [x0 + fieldW + GAP + CELL, z0],
        [x0, z0 + fieldD],
        [x0 + fieldW + GAP + CELL, z0 + fieldD],
      ].flatMap(([x, z]) => [0, 0.72].map((h) => new Vector3(x, h, z)))
      // The simple version has no document or ranking over the field.
      const margins = (h: number) => ({ top: simple ? 40 : 112, right: 24, bottom: Math.min(64, h * 0.16), left: 30 })
      fitOrtho(camera, extent, size, margins(size.height))
      const anchors = {
        // The query tokens along the field's left edge, the document tokens along its front edge, each at the middle.
        q: new Vector3(x0, 0, 0),
        d: new Vector3(x0 + fieldW / 2, 0, z0 + fieldD),
        max: new Vector3(x0 + fieldW + GAP + CELL / 2, 0.72, z0),
        sum: new Vector3(x0 + fieldW + GAP + CELL, 0, z0 + fieldD),
      }

      let dirty = true
      let lastSum = ""
      let lean = { x: 0, y: 0 }
      return {
        scene: root,
        camera,
        resize(s) {
          fitOrtho(camera, extent, s, margins(s.height))
          dirty = true
        },
        frame({ t, still, pointer, size: s }) {
          const time = simple ? DONE + 1 : still ? CYCLE * 2 + 6 : t
          const sNow = Math.floor(time / (CYCLE * DOCS))
          if (sNow !== set) {
            set = sNow
            docs = makeDocs(sNow)
            index = -1
          }
          const iNow = Math.floor((time % (CYCLE * DOCS)) / CYCLE)
          const doc = docs[iNow]!
          if (iNow !== index) {
            index = iNow
            write(doc)
            dirty = true
          }
          const e = time % CYCLE
          const fade = 1 - clamp01((e - (CYCLE - 0.7)) / 0.6)
          const moving = !simple && (e < DONE + 0.4 || e > CYCLE - 0.8)
          const leaning = Math.abs(pointer.x * 0.1 - lean.x) > 1e-4 || Math.abs(pointer.y * 0.05 - lean.y) > 1e-4
          if (!moving && !leaning && !dirty) return false
          dirty = false

          lean = { x: pointer.x * 0.1, y: pointer.y * 0.05 }
          world.rotation.set(-lean.y, lean.x, 0)
          world.updateMatrixWorld()
          shared.u_e.value = e
          shared.u_fade.value = fade

          // The running sum of the rows done, then the score; the documents scored so far, ranked.
          let sum = 0
          for (let i = 0; i < NQ; i++) if (e >= rowEnd(i) + 0.05) sum += doc.max[i]!
          const final = e >= DONE
          const sumText = `${final ? "MAXSIM" : "Σ"}&nbsp;&nbsp;${ui.span(sum.toFixed(3), palette.star)}`
          if (sumText !== lastSum) {
            lastSum = sumText
            ui.text(sumTag, sumText)
          }
          const scored = docs.filter((_, d) => d < iNow || (d === iNow && final))
          ui.text(
            rank,
            [...scored]
              .sort((a, b) => b.score - a.score)
              .map(
                (d, r) =>
                  `<span>${r + 1}&nbsp;&nbsp;${ui.span(d.id, r === 0 ? palette.star : palette.label)}&nbsp;&nbsp;${d.score.toFixed(3)}</span>`
              )
              .join("")
          )

          ui.place(docTag, 18, 18, simple ? 0 : fade)
          ui.place(rank, 18, 50, simple ? 0 : fade)
          const [qx, qy] = ui.screen(anchors.q, world, camera, s)
          ui.place(qTag, qx - 10 - ui.width(qTag), qy - 5, fade)
          const [dx, dy] = ui.screen(anchors.d, world, camera, s)
          ui.place(dTag, dx - ui.width(dTag) / 2, dy + 10, fade)
          const [mx, my] = ui.screen(anchors.max, world, camera, s)
          ui.place(maxTag, mx - ui.width(maxTag) / 2, my - 16, fade)
          const [sx, sy] = ui.screen(anchors.sum, world, camera, s)
          const w = ui.width(sumTag)
          ui.place(
            sumTag,
            Math.min(sx - w / 2, s.width - w - 10),
            sy + 10,
            simple ? 0 : clamp01((e - rowEnd(0)) / 0.3) * fade
          )
          return true
        },
        dispose: ui.dispose,
      }
    },
  }
}

export default multivector(false)
export const still = multivector(true)
