"use client"

import * as React from "react"

import { ProductPart } from "@qdrant/product/part"
import { prefersStill } from "@qdrant/diagrams/lib"
import { clamp, ease } from "@qdrant/diagrams/rand"
import {
  chip,
  connector,
  container,
  defaultStyle as st,
  edgeLabel,
  icon,
  segment,
  series,
  shard,
  solid,
  text,
  zone,
  type PointBar,
} from "@qdrant/diagrams/kit"

import { useReducedMotion } from "../../lib/use-reduced-motion"
import { SceneCanvas, clear, type CanvasScene, type Palette } from "../scene"
import { DiagramFrame } from "./frame"

// The vector search page's deployment stage (proposal for the design lead, PMM 2026-12-10, Meina): one scene that
// stays mounted beside the section's vertical tabs, a layer per tab, built from the bottom up. Positions never move;
// each tab adds its layer, and the earlier ones stay drawn, dimmed. Drawn with the diagram kit in the default style,
// in a 760 x 380 box scaled to the frame. Reduced motion: each tab's finished frame.
//
// - Rest (the header): the infrastructure. Managed Cloud in Qdrant's cloud account (AWS, GCP, Azure), Hybrid Cloud
//   and Private Cloud in your Kubernetes, the Qdrant Operator in each, and the Qdrant Cloud control plane linked to
//   Managed and Hybrid only: Private Cloud has no connection to Qdrant Cloud. Docs: shared-responsibility,
//   hybrid-cloud, private-cloud.
// - Sharding and replication: a collection splits into shards A, B and C over 3 nodes, each with a replica on
//   another node (replication factor 2). Node 2 goes down and the replicas on nodes 1 and 3 keep serving. Docs:
//   scaling/distributed_deployment; cloud/cluster-upgrades ("run at least 3 nodes, and set a replication factor of at
//   least 2").
// - Multi-AZ (Premium): the same nodes in zones of one region, then a zone goes down. Docs: cloud-premium,
//   "spreads its nodes across several availability zones in one region", "regions with 3 or more zones".
// - Multitenancy: a zoom into shard A. Tenants share a fallback shard, partitioned by a payload field, and a large
//   tenant is promoted to its own dedicated shard. Docs: manage-data/multitenancy, "Tiered Multitenancy" (fallback
//   shards, tenant promotion).
// - Metrics and alerts: back out; every node sends metrics to the Console's metrics view (the real RamChart from
//   @qdrant/product, laid over the canvas) and an alert emails the account owner (memory above 80% for 5 minutes).
//   Docs: cloud/cluster-monitoring, cloud/cluster-alerts. Managed and Hybrid Cloud only: Private Cloud has no Console
//   and sends no telemetry, so there the metrics go to your own Prometheus (private-cloud/logging-monitoring).
// Docs checked 2026-12-10.
// (full copy pass, Dec 10): the alert chip carries the docs' condition, "MEMORY > 80%" then "> 5 MIN" (cluster-alerts, Memory
// Overutilized: "above 80% of the allocation for more than 5 minutes"), and the metrics tab's label says the same.

// (Meina, Dec 10, approved): the rest frame holds about 4 s on load; FeatureTabs' autoplayDelay on the page matches it,
// so the first tab lights up as its layer builds.
const REST = 3 // (Meina, Dec 10: a touch faster than 4 s) the rest frame's hold on first load, before the first tab's layer
const DIM = 0.4

type Box = { x: number; y: number; w: number; h: number }
type Pt = { x: number; y: number }
type Mode = { current: number }
type State = { w: number; h: number; p: Palette; still: boolean; mode: number; prev: number; t0: number; first: boolean }

const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const lerpBox = (a: Box, b: Box, k: number): Box => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) })

// Where every part sits, in the layout's own box (W x H), scaled to the frame's width. Two layouts: the wide one, and a
// portrait one for phones (responsiveness check, 2026-12-15: phone layout; labels 8–10px allowed on phones). The scene
// picks the phone layout when its canvas is portrait, which the frame is below sm.
type Layout = {
  W: number
  H: number
  // The infrastructure row, and in each the owner's line, the first row of chips and the Qdrant Operator's chip (x is
  // where the row of chips ended).
  infra: Box[]
  owner: (b: Box) => Pt
  chips: (b: Box) => Pt
  operator: (b: Box, i: number, x: number) => Pt
  // The control plane's chip, and its links to Managed and Hybrid Cloud.
  cp: Pt
  cpLinks: [Pt, Pt][]
  cpAxis: "x" | "y"
  // The cluster, its nodes and their zones.
  cluster: Box
  nodeX: number[]
  node: (i: number) => Box
  zoneBox: (i: number) => Box
  // Shards A, B, C (0, 1, 2): each on its own node, its replica on another (N1: A, B; N2: B, C; N3: C, A).
  slot: (n: number, k: number) => Pt
  // The collection's chips: the replication factor's after the collection's chip when replicationAfter (its x then
  // comes from the collection chip's width), and where the shards leave from.
  collection: Pt
  replication: Pt
  replicationAfter: boolean
  zonesChip: Pt
  shardsFrom: (collectionWidth: number) => Pt
  // The zoom into shard A: the panel, the fallback shard, the payload chip, the tenants' row, the dedicated shard
  // and the promotion's arrow.
  panel: Box
  fallback: Box
  payload: Pt
  tenantsRow: Pt
  dedicated: Box
  promote: [Pt, Pt]
  // The metrics row: the Console, the chart's place in it, the nodes' lines to it, the alert's arrow and chips, and
  // the endpoints' chip. The email chip follows the memory chip when emailAfter (its x then comes from that width).
  dashboard: Box
  inset: Box
  metricFrom: (i: number) => Pt
  metricTo: (i: number) => Pt
  alertLink: [Pt, Pt]
  memory: Pt
  email: Pt
  emailAfter: boolean
  endpoints: Pt
}

// The wide layout: 760 x 380, the infrastructure along the bottom, the cluster above it, the metrics on top.
const wideNodeX = [300, 468, 636]
const wideCollection: Pt = { x: 28, y: 132 }
const widePanel: Box = { x: 210, y: 10, w: 330, h: 218 }
const wideDedicated: Box = { x: 600, y: 52, w: 140, h: 112 }
const wideDashboard: Box = { x: 300, y: 6, w: 260, h: 84 }
const wideCp: Pt = { x: 256, y: 246 }
const wideInfra = [0, 1, 2].map((i) => ({ x: 16 + i * 246, y: 272, w: 234, h: 96 }))
const wide: Layout = {
  W: 760,
  H: 380,
  infra: wideInfra,
  owner: (b) => ({ x: b.x + 12, y: b.y + 34 }),
  chips: (b) => ({ x: b.x + 12, y: b.y + 58 }),
  operator: (b) => ({ x: b.x + 12, y: b.y + 82 }),
  cp: wideCp,
  cpLinks: [wideInfra[0]!, wideInfra[1]!].map((to, i): [Pt, Pt] => [{ x: wideCp.x + (i === 0 ? -60 : 60), y: wideCp.y }, { x: to.x + to.w / 2, y: to.y }]),
  cpAxis: "x",
  cluster: { x: 16, y: 96, w: 726, h: 136 },
  nodeX: wideNodeX,
  node: (i) => ({ x: wideNodeX[i]! - 70, y: 140, w: 140, h: 80 }),
  zoneBox: (i) => ({ x: wideNodeX[i]! - 82, y: 106, w: 164, h: 120 }),
  slot: (n, k) => ({ x: wideNodeX[n]! - 30 + k * 40, y: 182 }),
  collection: wideCollection,
  replication: { x: wideCollection.x, y: 172 },
  replicationAfter: false,
  zonesChip: { x: wideCollection.x, y: 200 },
  shardsFrom: () => ({ x: wideCollection.x + 4, y: wideCollection.y + 18 }),
  panel: widePanel,
  fallback: { x: 228, y: 52, w: 294, h: 112 },
  payload: { x: 528, y: 30 },
  tenantsRow: { x: 228, y: 190 },
  dedicated: wideDedicated,
  promote: [{ x: widePanel.x + widePanel.w, y: 108 }, { x: wideDedicated.x, y: 108 }],
  dashboard: wideDashboard,
  inset: { x: 312, y: 28, w: 236, h: 56 },
  metricFrom: (i) => ({ x: wideNodeX[i]!, y: 140 }),
  metricTo: (i) => ({ x: wideDashboard.x + 60 + i * 70, y: wideDashboard.y + wideDashboard.h }),
  alertLink: [{ x: wideDashboard.x + wideDashboard.w, y: 48 }, { x: 582, y: 48 }],
  memory: { x: 584, y: 34 },
  email: { x: 584, y: 62 },
  emailAfter: false,
  endpoints: { x: wideCollection.x, y: 48 },
}

// The phone layout (responsiveness check, 2026-12-15: phone layout; labels 8–10px allowed on phones): 360 wide, so the
// kit's labels draw at about 11px on a 390px phone, the same parts restacked top to bottom. The alert's chips, then
// the Console, the endpoints' chip in the gap under it, the cluster (its chips under the nodes, so the metrics lines
// leave the nodes' tops clear of every label), then Managed Cloud, the control plane's chip, Hybrid and Private Cloud,
// one under the other, each owner on its title's line. The zoom into shard A covers the cluster, with the dedicated
// shard above it.
const phoneNodeX = [68, 180, 292]
const phoneCollection: Pt = { x: 20, y: 362 }
const phonePanel: Box = { x: 8, y: 160, w: 344, h: 186 }
const phoneDedicated: Box = { x: 110, y: 10, w: 140, h: 104 }
const phoneDashboard: Box = { x: 8, y: 50, w: 344, h: 104 }
const phoneInfra = [
  { x: 8, y: 422, w: 344, h: 90 },
  { x: 8, y: 564, w: 344, h: 62 },
  { x: 8, y: 634, w: 344, h: 62 },
]
const phoneCp: Pt = { x: 180, y: 538 }
const phone: Layout = {
  W: 360,
  H: 704,
  infra: phoneInfra,
  owner: (b) => ({ x: b.x + 136, y: b.y + 14.5 }),
  chips: (b) => ({ x: b.x + 12, y: b.y + 42 }),
  // Managed Cloud's three clouds fill its first row, so its operator takes a second; Hybrid and Private Cloud's
  // operator follows Kubernetes.
  operator: (b, i, x) => (i === 0 ? { x: b.x + 12, y: b.y + 70 } : { x, y: b.y + 42 }),
  cp: phoneCp,
  cpLinks: [
    [{ x: phoneCp.x - 50, y: phoneCp.y - 12 }, { x: phoneCp.x - 50, y: phoneInfra[0]!.y + phoneInfra[0]!.h }],
    [{ x: phoneCp.x + 50, y: phoneCp.y + 12 }, { x: phoneCp.x + 50, y: phoneInfra[1]!.y }],
  ],
  cpAxis: "y",
  cluster: { x: 8, y: 194, w: 344, h: 216 },
  nodeX: phoneNodeX,
  node: (i) => ({ x: phoneNodeX[i]! - 48, y: 256, w: 96, h: 80 }),
  zoneBox: (i) => ({ x: phoneNodeX[i]! - 54, y: 222, w: 108, h: 120 }),
  slot: (n, k) => ({ x: phoneNodeX[n]! - 30 + k * 40, y: 298 }),
  collection: phoneCollection,
  replication: { x: 0, y: phoneCollection.y },
  replicationAfter: true,
  zonesChip: { x: phoneCollection.x, y: 390 },
  // From where the replication factor's chip shows later, beside the collection's.
  shardsFrom: (cw) => ({ x: phoneCollection.x + cw + 6, y: phoneCollection.y - 9 }),
  panel: phonePanel,
  fallback: { x: phonePanel.x + 18, y: phonePanel.y + 40, w: 308, h: 100 },
  payload: { x: phonePanel.x + phonePanel.w - 12, y: phonePanel.y + 20 },
  tenantsRow: { x: phonePanel.x + 18, y: phonePanel.y + 162 },
  dedicated: phoneDedicated,
  promote: [{ x: 180, y: phonePanel.y }, { x: 180, y: phoneDedicated.y + phoneDedicated.h }],
  dashboard: phoneDashboard,
  inset: { x: 20, y: 72, w: 320, h: 76 },
  // From each node's top, right of the zone's name, curving right of the cluster's name to the Console's bottom.
  metricFrom: (i) => ({ x: phoneNodeX[i]! + 36, y: 256 }),
  metricTo: (i) => ({ x: [250, 292, 334][i]!, y: phoneDashboard.y + phoneDashboard.h }),
  alertLink: [{ x: 90, y: phoneDashboard.y }, { x: 90, y: 31 }],
  memory: { x: 8, y: 18 },
  email: { x: 0, y: 18 },
  emailAfter: true,
  endpoints: { x: 8, y: 174 },
}
export const inset: Box = wide.inset
const LETTERS = ["A", "B", "C"]

// Tenants in the fallback shard: tenant A (0) is the large one, mixed in with B, C and D.
const tenants: number[] = Array.from({ length: 36 }, (_, i) => (i % 5 < 2 ? 0 : (i % 5) - 1))
const largeCount = tenants.filter((t) => t === 0).length

function makeScene(mode: Mode): CanvasScene<State> {
  return {
    setup({ width: w, height: h }, p) {
      return { w, h, p, still: prefersStill(), mode: mode.current, prev: -1, t0: 0, first: true }
    },
    draw(ctx, s, t) {
      const { p } = s
      clear(ctx, p, s.w, s.h)
      if (mode.current !== s.mode) {
        s.prev = s.mode
        s.mode = mode.current
        s.t0 = t
        s.first = false
      }
      const m = s.mode
      // Time into the active tab's layer; on first load the rest frame holds first.
      const e = s.still ? 99 : t - s.t0 - (s.first ? REST : 0)
      const show = (at: number, dur = 0.5) => clamp((e - at) / dur)
      // A layer's opacity: built in while it's the active tab's, dimmed once a later tab is.
      const layer = (l: number, at = 0) => (l < m ? DIM : l === m ? show(at) : 0)
      // The phone layout when the canvas is portrait (below sm), else the wide one.
      const L = s.h > s.w ? phone : wide
      const { infra, cluster, collection, panel, dedicated, dashboard } = L
      const primary = (sh: number) => L.slot(sh, 0)
      const replica = (sh: number) => L.slot((sh + 2) % 3, 1)
      const k = s.w / L.W
      ctx.save()
      ctx.scale(k, k)

      // Rest frame: the infrastructure, then dimmed under the tabs' layers.
      const restOp = s.still || !s.first ? DIM + 0.2 : lerp(1, DIM + 0.2, clamp((t - REST) / 0.6))
      const titles = ["MANAGED CLOUD", "HYBRID CLOUD", "PRIVATE CLOUD"]
      const owners = ["QDRANT'S CLOUD ACCOUNT", "YOUR INFRASTRUCTURE", "YOUR INFRASTRUCTURE"]
      const cp = L.cp
      for (const [a, b] of L.cpLinks) connector(ctx, p, st, a, b, { axis: L.cpAxis, dashed: true, head: false, opacity: restOp })
      chip(ctx, p, st, ["QDRANT CLOUD CONTROL PLANE"], cp.x, cp.y, { align: "center", opacity: restOp })
      infra.forEach((b, i) => {
        container(ctx, p, st, b, { title: titles[i], qdrant: i === 0, opacity: restOp })
        const owner = L.owner(b)
        text(ctx, p, st, owners[i]!, owner.x, owner.y, { color: p.label, opacity: restOp })
        const row = L.chips(b)
        let x = row.x
        for (const name of i === 0 ? ["AWS", "GCP", "AZURE"] : ["KUBERNETES"]) x += chip(ctx, p, st, [name], x, row.y, { opacity: restOp }) + 6
        const op = L.operator(b, i, x)
        chip(ctx, p, st, ["QDRANT OPERATOR"], op.x, op.y, { opacity: restOp })
      })
      container(ctx, p, st, cluster, { title: "QDRANT CLUSTER", opacity: m === 2 ? DIM : 1 })

      // Multi-AZ (1): zones of one region around the nodes; zone B goes down.
      const zoneOp = layer(1)
      const zoneDown = m === 1 && e > 3
      if (zoneOp > 0) {
        ;[0, 1, 2].forEach((i) => zone(ctx, p, st, L.zoneBox(i), `ZONE ${LETTERS[i]}`, zoneOp * (i === 1 && zoneDown ? 0.45 : 1)))
        chip(ctx, p, st, ["ZONES IN ONE REGION"], L.zonesChip.x, L.zonesChip.y, { opacity: zoneOp })
      }

      // Sharding and replication (0): the nodes, then shards A, B and C leaving the collection for their nodes, then a
      // replica of each on the next node; node 2 goes down and the replicas of B and C keep serving. The nodes stay
      // lit under Multi-AZ and metrics, which build on them, and dim under the zoom.
      const nodesOp = m === 0 ? show(0) : m === 2 ? DIM : m > 0 ? 1 : 0
      const down = (m === 0 && e > 3.4) || zoneDown
      const collOp = layer(0)
      // The collection chip's width, measured by drawing it: the phone layout places the next chip and the shards by it.
      let collW = 0
      if (collOp > 0) {
        collW = chip(ctx, p, st, ["COLLECTION"], collection.x, collection.y, { opacity: collOp })
        const rx = L.replicationAfter ? collection.x + collW + 6 : L.replication.x
        chip(ctx, p, st, ["REPLICATION FACTOR 2"], rx, L.replication.y, { opacity: layer(0, 1.6) })
      }
      if (nodesOp > 0) {
        ;[0, 1, 2].forEach((i) => {
          const off = i === 1 && down
          const nb = L.node(i)
          container(ctx, p, st, nb, { title: `NODE ${i + 1}`, opacity: nodesOp * (off ? 0.4 : 1) })
          if (off) icon(ctx, p, "cross", nb.x + nb.w - 14, nb.y + 14, { size: 14, color: p.dim, opacity: nodesOp })
        })
        const go = m === 0 ? ease(show(0.4, 1)) : 1
        const copy = m === 0 ? ease(show(1.6, 1)) : 1
        const from = L.shardsFrom(collW)
        for (let sh = 0; sh < 3; sh++) {
          const a = primary(sh)
          const onDown = (n: number) => down && n === 1
          // Lit while it's the copy that answers for a shard whose other copy is down.
          const pa = { x: lerp(from.x + sh * 24, a.x, go), y: lerp(from.y, a.y, go) }
          shard(ctx, p, st, pa.x, pa.y, { label: LETTERS[sh], opacity: nodesOp * (onDown(sh) ? 0.35 : 1), lit: down && sh === 2 ? 1 : 0 })
          if (copy > 0) {
            const r = replica(sh)
            const n = (sh + 2) % 3
            shard(ctx, p, st, lerp(a.x, r.x, copy), lerp(a.y, r.y, copy), { label: LETTERS[sh], opacity: nodesOp * (onDown(n) ? 0.35 : 1), lit: down && sh === 1 ? 1 : 0 })
          }
        }
      }

      // Multitenancy (2): a zoom into shard A on node 1, the fallback shard its tenants share, and tenant A promoted
      // to a dedicated shard. Backing out to metrics, the zoom closes.
      const a0 = primary(0)
      const from: Box = { x: a0.x, y: a0.y, w: 18, h: 18 }
      const zoomIn = m === 2 ? ease(show(0, 0.7)) : m === 3 && s.prev === 2 ? 1 - ease(clamp(e / 0.5)) : 0
      if (zoomIn > 0) {
        const b = lerpBox(from, panel, zoomIn)
        for (const [px, py] of [[b.x, b.y + b.h], [b.x + b.w, b.y + b.h]] as const)
          connector(ctx, p, st, { x: px, y: py }, { x: from.x + (px === b.x ? 0 : 18), y: from.y + 18 }, { emphasis: "quiet", head: false, opacity: zoomIn })
        ctx.save()
        ctx.fillStyle = solid(p)
        ctx.beginPath()
        ctx.roundRect(b.x, b.y, b.w, b.h, 6)
        ctx.fill()
        ctx.restore()
        container(ctx, p, st, b, { title: zoomIn > 0.9 ? "SHARD A" : undefined, opacity: zoomIn })
        const inner = m === 2 ? show(0.7) : 0
        if (inner > 0) {
          const moved = Math.round(largeCount * ease(show(2.6, 1.4)))
          let left = moved
          const shared: PointBar[] = tenants.filter((tn) => tn !== 0 || left-- <= 0)
          segment(ctx, p, st, L.fallback, shared, { title: "FALLBACK SHARD", perRow: 12, opacity: inner })
          chip(ctx, p, st, ["PAYLOAD: group_id"], L.payload.x, L.payload.y, { align: "right", opacity: inner })
          let x = L.tenantsRow.x
          for (const [i, name] of ["TENANTS", "A", "B", "C", "D"].entries())
            x += chip(ctx, p, st, [name], x, L.tenantsRow.y, { mark: i ? series(p, i - 1) : undefined, opacity: inner }) + 6
          // The dedicated shard the large tenant is promoted to, beside the zoomed shard (above it on phones).
          const dOp = inner * show(2.2)
          if (dOp > 0) {
            ctx.save()
            ctx.fillStyle = solid(p)
            ctx.beginPath()
            ctx.roundRect(dedicated.x, dedicated.y, dedicated.w, dedicated.h, 6)
            ctx.fill()
            ctx.restore()
            segment(ctx, p, st, dedicated, Array<PointBar>(moved).fill(0), { title: "DEDICATED SHARD", perRow: 6, opacity: dOp })
            const pts = connector(ctx, p, st, L.promote[0], L.promote[1], { emphasis: "path", progress: show(2.4, 0.4), opacity: dOp })
            if (show(2.6) > 0) edgeLabel(ctx, p, st, pts, "PROMOTE", { opacity: dOp * show(2.6) })
          }
        }
      }

      // Metrics and alerts (3): every node sends metrics to the Console's metrics view, which alerts the account owner
      // by email. The chart itself is HTML over the canvas (DeployStage).
      const metOp = m === 3 ? show(s.prev === 2 ? 0.4 : 0) : 0
      if (metOp > 0) {
        const lines = show(s.prev === 2 ? 0.6 : 0.2, 0.8)
        L.nodeX.forEach((_, i) => connector(ctx, p, st, L.metricFrom(i), L.metricTo(i), { axis: "y", progress: lines, opacity: metOp, t }))
        container(ctx, p, st, dashboard, { title: "QDRANT CLOUD CONSOLE", opacity: metOp })
        connector(ctx, p, st, L.alertLink[0], L.alertLink[1], { opacity: metOp * show(1.2) })
        const memW = chip(ctx, p, st, ["MEMORY > 80%", ["> 5 MIN", p.label]], L.memory.x, L.memory.y, { opacity: metOp * show(1.2) })
        chip(ctx, p, st, ["EMAIL: ACCOUNT OWNER"], L.emailAfter ? L.memory.x + memW + 6 : L.email.x, L.email.y, { opacity: metOp * show(1.4) })
        chip(ctx, p, st, ["OPENMETRICS ENDPOINTS"], L.endpoints.x, L.endpoints.y, { opacity: metOp })
      }
      ctx.restore()
    },
  }
}

const LABELS = [
  "Three nodes hold a collection's shards A, B and C, each with a replica on another node (replication factor 2). When node 2 goes down, the replicas on nodes 1 and 3 keep serving.",
  "The same nodes in three availability zones of one region. When zone B goes down, the replicas in the other zones keep serving.",
  "Inside shard A: tenants share a fallback shard, partitioned by a payload field, and the large tenant A is promoted to its own dedicated shard.",
  "Every node sends metrics to the Qdrant Cloud Console, which emails the account owner when memory stays above 80% of its allocation for more than 5 minutes.",
]
const BASE =
  "Under the cluster: Managed Cloud in Qdrant's cloud account on AWS, GCP or Azure, and Hybrid Cloud and Private Cloud in your Kubernetes, each with the Qdrant Operator; the Qdrant Cloud control plane links to Managed and Hybrid Cloud only."

// The stage for FeatureTabs' `stage` prop: one canvas that stays mounted and takes the active tab, with the Console's
// RAM chart laid over the metrics view.
// The Console's RAM chart, loaded only when the stage draws (2026-12-15): it brings the charting library (recharts, about
// 100 KB compressed), which nothing else on the Vector Search Engine page needs up front. It shows on the last tab only,
// after a fade, so it's loaded long before it's seen.
const RamChart = React.lazy(() => import("@qdrant/product/console/metrics").then((m) => ({ default: m.RamChart })))

export function DeployStage({ active }: { active: number }) {
  // The scene reads the active tab from a box it shares with this component, set after each render.
  const [{ scene, setMode }] = React.useState(() => {
    const mode: Mode = { current: active }
    return { scene: makeScene(mode), setMode: (n: number) => void (mode.current = n) }
  })
  const still = useReducedMotion()
  const frame = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(inset.w / 880)
  // The phone layout when the frame is portrait (below sm), as the scene picks it; the chart follows its place.
  const [L, setLayout] = React.useState<Layout>(wide)
  React.useEffect(() => {
    setMode(active)
  }, [setMode, active])
  React.useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const fit = () => {
      const next = el.clientHeight > el.clientWidth ? phone : wide
      setLayout(next)
      setScale((el.clientWidth / next.W) * (next.inset.w / 880))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const pct = (v: number, of: number) => `${(v / of) * 100}%`
  return (
    // (Neil, Dec 11, proposal for the design lead): "use red sparingly", red to teal on this stage. Qdrant's parts keep the
    // key-mark role (the kit's accent), drawn in the themed teal (--web-tone-teal-fg: 400 on dark, 600 on light) here only.
    <div ref={frame} role="img" aria-label={`${LABELS[active] ?? ""} ${BASE}`} className="w-[760px] max-w-full" style={{ "--web-scene-accent": "var(--web-tone-teal-fg)" } as React.CSSProperties}>
      {/* Portrait on phones, for the phone layout (responsiveness check, 2026-12-15: phone layout; labels 8–10px allowed
          on phones). */}
      <DiagramFrame width={760} aspect="2 / 1" className="max-sm:aspect-[360/704]!">
        {/* Reduced motion draws one frame, so each tab gets its own canvas then. */}
        <SceneCanvas key={still ? active : "live"} scene={scene} />
        <div
          aria-hidden
          inert
          className="absolute overflow-hidden transition-opacity duration-500 motion-reduce:transition-none"
          style={{ left: pct(L.inset.x, L.W), top: pct(L.inset.y, L.H), width: pct(L.inset.w, L.W), height: pct(L.inset.h, L.H), opacity: active === 3 ? 1 : 0, transitionDelay: active === 3 ? "600ms" : "0ms" }}
        >
          <div data-context="product" style={{ width: 880, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            <ProductPart>
              <React.Suspense fallback={null}>
                <RamChart />
              </React.Suspense>
            </ProductPart>
          </div>
        </div>
      </DiagramFrame>
    </div>
  )
}
