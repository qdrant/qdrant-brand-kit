"use client"

import * as React from "react"

import { chip, container, cycle, defaultStyle, nodeCard, shard, step, zone } from "@qdrant/diagrams/kit"
import type { Palette } from "../../scene"
import { DiagramFrame } from "../frame"
import { StyledCanvas, type StyledDraw } from "./canvas"

// What your team operates on Private Cloud: what runs where, boxes inside boxes (proposal, 2026-12-10; the layers
// option of three, picked by the product marketing lead, 2026-12-11). Checked 2026-12-10 against
// documentation/private-cloud/ (private-cloud-setup, configuration, qdrant-cluster-management): Helm installs the
// Operator, the cluster manager and the cluster exporter (the exporter always runs) in your own Kubernetes cluster;
// images and charts can be mirrored to your registry; the deployment is air-gapped, with no Qdrant Cloud connectivity.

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
  // The chips sit in a row by their own widths, 12 apart like the cards above, so the last one stays inside the frame.
  let x = 24
  ;[
    [["STORAGECLASS", p.label], "CSI"],
    [["LOAD BALANCER", p.label]],
    [["IMAGE REGISTRY", p.label], "mirrored"],
  ].forEach((parts, i) => {
    x += chip(ctx, p, s, parts as [string, string][], x, 316, { opacity: at(2.2 + i * 0.2) }) + 12
  })
  chip(ctx, p, s, [["AIR-GAPPED", p.label], "no Qdrant Cloud connectivity"], 24, 372, { opacity: at(2.9) })
}

export function PrivateOps() {
  const scene = React.useMemo<StyledDraw<Base>>(
    () => ({ setup: (w, h, p, still) => ({ w, h, p, still }), draw: (ctx, st, t) => layers(ctx, st, t) }),
    []
  )
  return (
    <DiagramFrame aspect="552 / 420">
      <StyledCanvas style={s} tone="indigo" scene={scene} />
    </DiagramFrame>
  )
}
