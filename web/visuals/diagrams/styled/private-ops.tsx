"use client"

import * as React from "react"

import { chip, connector, container, cycle, defaultStyle, icon, nodeCard, shard, step, tableCard, text, zone } from "@qdrant/diagrams/kit"
import type { Palette } from "../../scene"
import { DiagramFrame } from "../frame"
import { StyledCanvas, type StyledDraw } from "./canvas"

// What your team operates on Private Cloud (proposal, 2026-12-10, for the design lead): three options for the
// placeholder in the "What You Operate" row, drawn with the kit in the default style. Checked 2026-12-10 against
// documentation/private-cloud/ (private-cloud-setup, configuration, qdrant-cluster-management) and scaling/resilience:
// Helm installs the Operator, the cluster manager and the cluster exporter (the exporter always runs) in your own
// Kubernetes cluster; images and charts can be mirrored to your registry; the deployment is air-gapped, with no Qdrant
// Cloud connectivity; API keys, TLS and audit logging live on the QdrantCluster resource; shards replicate to the
// replication factor, and spreading across availability zones is configured separately.
//   layers: what runs where, boxes inside boxes.
//   resource: the QdrantCluster resource your team applies, through the Operator, to the nodes.
//   zones: replicas and availability zones, set separately.

export type PrivateOpsVariant = "layers" | "resource" | "zones"

const CYCLE = 12
const s = defaultStyle
type Base = { w: number; h: number; p: Palette; still: boolean }

function nodes(ctx: CanvasRenderingContext2D, p: Palette, x: number, y: number, w: number, on: number) {
  // Three Qdrant nodes, each holding a replica of the same three shards (replication factor 3).
  for (let n = 0; n < 3; n++) {
    const nx = x + n * (w + 12)
    container(ctx, p, s, { x: nx, y, w, h: 64 }, { title: `NODE ${n + 1}`, opacity: on })
    for (let k = 0; k < 3; k++) shard(ctx, p, s, nx + 12 + k * 26, y + 34, { lit: k === n ? 1 : 0.4, opacity: on })
  }
}

function layers(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  const { e, fade } = cycle(t, CYCLE, false)
  const at = (start: number) => step(e, start, 0.4) * fade
  zone(ctx, p, s, { x: 8, y: 8, w: 536, h: 404 }, "YOUR INFRASTRUCTURE", at(0.1))
  container(ctx, p, s, { x: 24, y: 40, w: 504, h: 252 }, { title: "KUBERNETES CLUSTER", opacity: at(0.3) })
  ;["QDRANT OPERATOR", "CLUSTER MANAGER", "CLUSTER EXPORTER"].forEach((title, i) =>
    nodeCard(ctx, p, s, { x: 40 + i * 160, y: 76, w: 148, h: 56 }, { kind: "HELM CHART", title, qdrant: true, opacity: at(0.6 + i * 0.2) })
  )
  container(ctx, p, s, { x: 40, y: 148, w: 472, h: 128 }, { title: "QDRANT CLUSTER", opacity: at(1.4) })
  nodes(ctx, p, 56, 188, 136, at(1.7))
  ;[
    [["STORAGECLASS", p.label], "CSI"],
    [["LOAD BALANCER", p.label]],
    [["IMAGE REGISTRY", p.label], "mirrored"],
  ].forEach((parts, i) => chip(ctx, p, s, parts as [string, string][], 24 + i * 176, 316, { opacity: at(2.2 + i * 0.2) }))
  chip(ctx, p, s, [["AIR-GAPPED", p.label], "no Qdrant Cloud connectivity"], 24, 372, { opacity: at(2.9) })
}

function resource(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  const { e, fade } = cycle(t, CYCLE, false)
  const at = (start: number) => step(e, start, 0.4) * fade
  icon(ctx, p, "people", 24, 28, { color: p.bright, opacity: at(0.1) })
  text(ctx, p, s, "YOUR TEAM APPLIES", 40, 28, { opacity: at(0.1) })
  tableCard(ctx, p, s, { x: 16, y: 52, w: 220 }, {
    title: "QDRANTCLUSTER",
    rows: [
      { key: "NODES", value: "3" },
      { key: "API KEY", value: "secret", mark: "key" },
      { key: "TLS", value: "on" },
      { key: "AUDIT", value: "spec.config.audit" },
    ],
    opacity: at(0.3),
  })
  connector(ctx, p, s, { x: 240, y: 110 }, { x: 300, y: 110 }, { progress: step(e, 1, 0.5), emphasis: "path", opacity: fade, t })
  nodeCard(ctx, p, s, { x: 304, y: 82, w: 232, h: 56 }, { kind: "WATCHES THE RESOURCE", title: "QDRANT OPERATOR", opacity: at(1.4) })
  connector(ctx, p, s, { x: 420, y: 142 }, { x: 420, y: 196 }, { progress: step(e, 1.8, 0.5), emphasis: "path", axis: "y", opacity: fade, t })
  container(ctx, p, s, { x: 16, y: 200, w: 520, h: 132 }, { title: "QDRANT CLUSTER  IN YOUR KUBERNETES", opacity: at(2.2) })
  nodes(ctx, p, 32, 240, 152, at(2.4))
  chip(ctx, p, s, [["VOLUMES", p.label], "your StorageClass"], 16, 366, { opacity: at(2.9) })
}

function zones(ctx: CanvasRenderingContext2D, { p }: Base, t: number) {
  const { e, fade } = cycle(t, CYCLE, false)
  const at = (start: number) => step(e, start, 0.4) * fade
  ;["ZONE A", "ZONE B", "ZONE C"].forEach((z, i) => {
    const x = 8 + i * 182
    zone(ctx, p, s, { x, y: 8, w: 172, h: 300 }, z, at(0.2 + i * 0.15))
    nodeCard(ctx, p, s, { x: x + 12, y: 48, w: 148, h: 56 }, { kind: "QDRANT", title: `NODE ${i + 1}`, qdrant: true, opacity: at(0.8 + i * 0.15) })
    for (let k = 0; k < 3; k++) shard(ctx, p, s, x + 24 + k * 30, 136, { lit: step(e, 1.6 + k * 0.3, 0.4), label: `S${k + 1}`, opacity: fade })
  })
  chip(ctx, p, s, [["REPLICATION FACTOR", p.label], "3: a copy of every shard on each node"], 8, 340, { opacity: at(2.6) })
  chip(ctx, p, s, [["ZONE SPREADING", p.label], "configured separately"], 8, 380, { opacity: at(3) })
}

const DRAW = { layers, resource, zones }

export function PrivateOps({ variant }: { variant: PrivateOpsVariant }) {
  const scene = React.useMemo<StyledDraw<Base>>(
    () => ({ setup: (w, h, p, still) => ({ w, h, p, still }), draw: (ctx, st, t) => DRAW[variant](ctx, st, t) }),
    [variant]
  )
  return (
    <DiagramFrame aspect="552 / 420">
      <StyledCanvas key={variant} style={s} tone="indigo" scene={scene} />
    </DiagramFrame>
  )
}
