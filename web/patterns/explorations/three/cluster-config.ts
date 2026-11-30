import { Group, Scene, Vector3 } from "three"

import { resilienceConfiguration } from "../../../content/resilience"
import type { ClusterDiagramData } from "../../../visuals/cluster-diagram"
import { arcs, bars, clamp01, fitOrtho, isoCamera, labels, planes, type ArcSpec, type BarSpec } from "./graphic-kit"
import type { ThreeScene } from "./stage"

// Cluster Configuration, in three.js (marketing designer, 2026-11-29): the Resilience page's three diagrams
// (visuals/cluster-diagram.tsx, from the page's Figma, "Cluster-Configuration") in depth, from the same data
// (content/resilience.ts, resilienceConfiguration). Three nodes stand as server blocks, each holding its two shard
// replicas as tiles, every label the page's:
// - Replication Factor: each shard lights in turn, A, B, C, with an arc between its two copies on different nodes.
// - Node Count: a client request reaches the three nodes; one goes down (gray, the accent mark), its line goes gray,
//   and the copies of its shards on the other nodes light up and take the request.
// - Multi-AZ: the same across three availability zones, each a slab of its own; the whole zone goes down.
// As the docs say (cloud/cluster-scaling, distributed_deployment#replication): replicas of a shard sit on different
// nodes (with Multi-AZ, in different zones), so a node or a zone going down leaves a copy of every shard.
// Performance: graphic-kit.ts.
// Their simple versions (`simple`, marketing designer, 2026-11-30) have no timeline: Replication Factor shows every
// shard's copies lit, with the three arcs at once, Node Count and Multi-AZ the request once the copies have taken over. They draw once,
// and again only while they lean toward the pointer.

export type ClusterKind = "replicas" | "nodes" | "zones"

const NODE = { w: 0.62, d: 0.62, h: 0.3 }
const TILE = { w: 0.5, d: 0.2, h: 0.06 }
const CLIENT_Y = 1.15

function dataFor(kind: ClusterKind): ClusterDiagramData {
  const index = kind === "replicas" ? 0 : kind === "nodes" ? 1 : 2
  return resilienceConfiguration.items[index]!.diagram
}

export function clusterScene(kind: ClusterKind, simple = false): ThreeScene {
  return {
    animate: !simple,
    build({ size, palette, color, renderer }) {
      const data = dataFor(kind)
      const nodes = data.nodes
      const request = data.kind === "request" ? data.request : null
      const zones = kind === "zones"
      // The nodes in a triangle, the second in front, so the cluster reads in depth and the client floats over its
      // middle; zones a little farther apart, each on its own slab.
      const spread = zones ? 1.12 : 1
      const pos = nodes.map((_, i) => {
        const a = Math.PI / 2 + ((i - 1) * 2 * Math.PI) / 3 // 2 o'clock, 6 o'clock, 10 o'clock seen from above
        return new Vector3(Math.cos(a + Math.PI) * spread, 0, Math.sin(a) * spread * 0.82)
      })
      const xs = pos.map((p) => p.x)
      const zs = pos.map((p) => p.z)
      const tileZ = [-0.14, 0.14]
      const tileAt = (i: number, k: number) => new Vector3(xs[i]!, NODE.h, zs[i]! + tileZ[k]!)
      const letter = (shard: string) => shard.replace(/^SHARD\s*/i, "")

      const root = new Scene()
      const world = new Group()
      root.add(world)
      // The cluster's floor; with Multi-AZ, each zone is a slab of its own instead (below, so it can go down).
      if (!zones) {
        const [fills, outlines] = planes(
          [{ center: new Vector3(0, 0, 0), w: spread * 1.74 + 0.95, d: spread * 1.23 + 0.95 }],
          color("grid"),
          color("line")
        )
        world.add(fills, outlines)
      }

      // ---- The timeline: one run, written once -------------------------------------------------------------------
      const CYCLE = request ? 9 : 8
      const DOWN = 2.4 // when a node (a zone) goes down
      const COVER = 3.4 // when the other copies take over
      const WINDOWS = [1.4, 2.8, 4.2, 5.6] // Replication Factor: A, B, C in turn
      const downIndex = nodes.findIndex((n) => n.down)
      const shared = { u_e: { value: 0 }, u_fade: { value: 1 } }
      // The blocks in the lines' color, a step from the background, so the letters read on them; lit in bright.
      const barSet = bars(32, color("line"), color("bright"), shared, color("accent"))
      const arcSet = arcs(color("glow"), color("bright"), shared, color("dim"))
      world.add(barSet.mesh, arcSet.line)

      // When a shard's tile is lit: its turn (Replication Factor), or from the takeover on, when it's a copy of a shard
      // the down node held.
      const hotOf = (i: number, shard: string): [number, number] | null => {
        if (!request) {
          if (simple) return [0, 1e4] // always
          const turn = ["A", "B", "C"].indexOf(letter(shard))
          return turn >= 0 ? [WINDOWS[turn]!, WINDOWS[turn + 1]!] : null
        }
        const covers = downIndex >= 0 && !nodes[i]!.down && nodes[downIndex]!.shards.includes(shard)
        return covers ? [COVER, CYCLE] : null
      }
      const specs: BarSpec[] = []
      const slabs: BarSpec[] = []
      const list: ArcSpec[] = []
      const up = new Vector3(0, 0.5, 0)
      nodes.forEach((n, i) => {
        const down = request && n.down ? DOWN : undefined
        // A zone's slab, in the grid's color under its node; it goes down with its node.
        if (zones) slabs.push({ at: new Vector3(xs[i]!, -0.03, zs[i]!), w: 1, d: 1, h: 0.03, rise: 0.1, dim: down })
        specs.push({ at: new Vector3(xs[i]!, 0, zs[i]!), ...NODE, rise: 0.2 + i * 0.12, dim: down })
        n.shards.forEach((shard, k) => {
          const spec: BarSpec = { at: tileAt(i, k), ...TILE, rise: 0.55 + i * 0.12 + k * 0.08, dim: down }
          const hot = hotOf(i, shard)
          if (hot) Object.assign(spec, { hotFrom: hot[0], hotTo: hot[1] })
          specs.push(spec)
        })
      })
      if (!request) {
        // An arc between the two copies of each shard, while its turn lasts.
        ;["A", "B", "C"].forEach((l, turn) => {
          const copies: Vector3[] = []
          nodes.forEach((n, i) =>
            n.shards.forEach((s, k) => {
              if (letter(s) === l) copies.push(tileAt(i, k).setY(NODE.h + TILE.h))
            })
          )
          if (copies.length < 2) return
          list.push({
            from: copies[0]!,
            to: copies[1]!,
            out: up,
            in: up,
            // The simple version: all three at once, every copy lit.
            ...(simple
              ? { start: 0, dur: 0.01, hot: true }
              : { start: WINDOWS[turn]! + 0.1, dur: 0.45, end: WINDOWS[turn + 1]! - 0.1, hot: true }),
          })
        })
      } else {
        // The client, and its request to every node; the line to the node that goes down turns gray.
        specs.push({ at: new Vector3(0, CLIENT_Y, 0), w: 0.5, d: 0.22, h: 0.1, rise: 0.9, hot: true })
        const from = new Vector3(0, CLIENT_Y, 0)
        const out = new Vector3(0, -0.3, 0)
        const into = new Vector3(0, 0.45, 0)
        nodes.forEach((n, i) => {
          const to = new Vector3(xs[i]!, NODE.h + TILE.h, zs[i]!)
          if (!n.down) {
            list.push({ from, to, out, in: into, start: 1.3, dur: 0.5 })
            // It serves the down node's shards: its line brightens.
            list.push({ from, to, out, in: into, start: COVER, dur: 0.5, hot: true })
          } else {
            list.push({ from, to, out, in: into, start: 1.3, dur: 0.5, end: DOWN })
            list.push({ from, to, out, in: into, start: DOWN + 0.3, dur: 0.4, dim: true })
            // The accent mark on the node that's down, where its line lands.
            specs.push({ at: to.clone(), w: 0.09, d: 0.09, h: 0.09, rise: DOWN + 0.6, alt: true })
          }
        })
      }
      barSet.write(specs)
      if (zones) {
        const slabSet = bars(nodes.length, color("grid"), color("grid"), shared)
        slabSet.mesh.renderOrder = 2
        world.add(slabSet.mesh)
        slabSet.write(slabs)
      }
      arcSet.write(list)

      // ---- Labels: the page's own --------------------------------------------------------------------------------
      const ui = labels(renderer, palette)
      const tags = nodes.map((n) => ui.tag(ui.chip, ui.span(n.label, palette.star)))
      const letters = nodes.flatMap((n, i) =>
        n.shards.map((s, k) => ({
          el: ui.tag("font-size:10px;font-weight:600"),
          text: letter(s),
          at: tileAt(i, k).setY(NODE.h + TILE.h),
          node: i,
          hot: hotOf(i, s),
        }))
      )
      const client = request ? ui.tag(ui.chip, ui.span(request, palette.star)) : null
      const tagAt = nodes.map((_, i) => new Vector3(xs[i]!, NODE.h / 2, zs[i]!))
      const middle = new Vector3(0, NODE.h / 2, zs.reduce((a, b) => a + b, 0) / zs.length)
      const clientAt = new Vector3(0, CLIENT_Y + 0.1, 0)

      // ---- The view ------------------------------------------------------------------------------------------------
      const camera = isoCamera(0.5, 0.66)
      const extent = pos.flatMap((p) =>
        [-1, 1].flatMap((sx) =>
          [-1, 1].flatMap((sz) =>
            [0, request ? CLIENT_Y + 0.15 : 0.85].map((h) => new Vector3(p.x + sx * 0.5, h, p.z + sz * 0.5))
          )
        )
      )
      if (!zones)
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            extent.push(new Vector3((sx * (spread * 1.74 + 0.95)) / 2, 0, (sz * (spread * 1.23 + 0.95)) / 2))
      const margins = (h: number) => ({ top: 34, right: 18, bottom: Math.min(64, h * 0.16), left: 18 })
      fitOrtho(camera, extent, size, margins(size.height))

      // When something changes: the frame skips rendering in between.
      const events = request
        ? [1.3, 1.8, DOWN, DOWN + 0.4, DOWN + 0.7, COVER, COVER + 0.5]
        : WINDOWS.flatMap((w) => [w, w + 0.55])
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
          const e = simple ? (request ? COVER + 1.5 : 5) : still ? COVER + 1.5 : t % CYCLE
          const fade = 1 - clamp01((e - (CYCLE - 1)) / 0.8)
          const moving = !simple && (e < 1.5 || e > CYCLE - 1.1 || events.some((ev) => e > ev - 0.05 && e < ev + 0.5))
          const leaning = Math.abs(pointer.x * 0.1 - lean.x) > 1e-4 || Math.abs(pointer.y * 0.05 - lean.y) > 1e-4
          if (!moving && !leaning && !dirty) return false
          dirty = false

          lean = { x: pointer.x * 0.1, y: pointer.y * 0.05 }
          world.rotation.set(-lean.y, lean.x, 0)
          world.updateMatrixWorld()
          shared.u_e.value = e
          shared.u_fade.value = fade

          const shown = clamp01((e - 0.5) / 0.4) * fade
          const downNow = request ? clamp01((e - DOWN) / 0.4) : 0
          // Each node's tag outward from the cluster's middle on screen, so it never lands on another node.
          const [cx, cy] = ui.screen(middle, world, camera, s)
          nodes.forEach((n, i) => {
            const [x, y] = ui.screen(tagAt[i]!, world, camera, s)
            const dx = x - cx
            const dy = y - cy
            const len = Math.hypot(dx, dy) || 1
            const w = ui.width(tags[i]!)
            const reach = 46
            ui.place(
              tags[i]!,
              x + (dx / len) * reach - w / 2,
              y + (dy / len) * reach - 10,
              shown * (n.down ? 1 - 0.6 * downNow : 1)
            )
          })
          for (const l of letters) {
            const [x, y] = ui.screen(l.at, world, camera, s)
            const w = ui.width(l.el)
            const o = clamp01((e - 0.9 - l.node * 0.12) / 0.3) * fade
            // In the brightest color on its block, in the background's on its lit tile (written only when it turns).
            const lit = l.hot !== null && e >= l.hot[0] + 0.1 && e < l.hot[1] + 0.1
            ui.text(l.el, ui.span(l.text, lit ? palette.bg : palette.star))
            ui.place(l.el, x - w / 2, y - 6, o * (nodes[l.node]!.down ? 1 - 0.7 * downNow : 1))
          }
          if (client) {
            const [x, y] = ui.screen(clientAt, world, camera, s)
            const w = ui.width(client)
            ui.place(client, x - w / 2, y - 32, clamp01((e - 0.9) / 0.3) * fade)
          }
          return true
        },
        dispose: ui.dispose,
      }
    },
  }
}
