import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { Node as Hex } from "../lib/node"
import { DiagramGrid } from "./diagrams/frame"

// Small cluster diagrams (from the Resilience page's Figma, "Cluster-Configuration", node 20840:112203): three nodes
// with their shard replicas, and for a request, the lines to the nodes with one node down. Drawn in HTML from the
// Figma's labels, in the diagram system's default style, Plated (2026-12-10; outlined boxes until then): each node a
// plate (the website's card material, lit from above) on the 16px grid, its label a filled indigo tag, its shards filled chips with
// 4px corners, and the request landing on each node at a filled indigo hexagon, the website's node. The node that's
// down is gray (status, never amaranth, 2026-12-01). A visual for a section's `visual` slot: pass
// <ClusterDiagram diagram={...} />.

export type DiagramNode = { label: string; shards: [string, string]; down?: boolean }
type Node = DiagramNode

export type ClusterDiagramData =
  | { kind: "replicas"; nodes: DiagramNode[] }
  | { kind: "request"; request: string; nodes: DiagramNode[] }

// The gray of what's down, its line: neutral-600 on dark, neutral-400 on light.
const downLine = "border-(--qd-color-neutral-600) light:border-(--qd-color-neutral-400)"

// A node or request label: a filled mono tag with 4px corners, indigo with the page's background color as its label
// (dark on indigo-400, white on indigo-600), or, when its node is down, the muted fill with the muted text (about
// 4.5:1 in both themes).
function Tag({ down, className, ...props }: React.ComponentProps<"span"> & { down?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-sm py-1 text-center font-mono text-(length:--qd-font-size-14) leading-(--qd-line-height-150)",
        down ? "bg-muted text-muted-foreground" : "bg-(--qd-color-indigo-400) text-background light:bg-(--qd-color-indigo-600)",
        className
      )}
      {...props}
    />
  )
}

// A shard replica: a filled chip, the indigo family's faint tint over the plate, or the muted fill when down.
function Shard({ down, children }: { down?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "flex h-6 w-full max-w-20 items-center justify-center rounded-sm font-mono whitespace-nowrap text-(length:--qd-font-size-12) leading-(--qd-line-height-150)",
        down
          ? "bg-muted/60 text-muted-foreground"
          : "bg-(--qd-color-indigo-400)/16 text-foreground light:bg-(--qd-color-indigo-600)/10"
      )}
    >
      {children}
    </span>
  )
}

// A node: a plate in the website's card material; its tag and chips say when it's down.
function NodePlate({ node, gap }: { node: Node; gap: "gap-2" | "gap-4" }) {
  return (
    <div className="web-plate relative flex flex-col items-center gap-4 rounded-md px-1 py-4">
      <Tag down={node.down} className="w-12">
        {node.label}
      </Tag>
      <div className={cn("flex w-full flex-col items-center", gap)}>
        {node.shards.map((shard) => (
          <Shard key={shard} down={node.down}>
            {shard}
          </Shard>
        ))}
      </div>
    </div>
  )
}

// The request's lines to the three nodes, each landing on a hexagon node: filled indigo on the nodes that are up,
// gray on the node that's down, whose line is gray.
function Connectors({ down }: { down: number }) {
  const at = ["left-1/6", "left-1/2", "left-5/6"]
  return (
    <div className="relative h-8 w-full">
      <span className="absolute top-0 bottom-1/2 left-1/2 border-l border-muted-foreground" />
      <span className={cn("absolute top-1/2 bottom-0 left-1/2 border-l", down === 1 ? downLine : "border-muted-foreground")} />
      <span className="absolute top-1/2 right-1/2 bottom-0 left-1/6 rounded-tl-md border-t border-l border-muted-foreground" />
      <span className="absolute top-1/2 right-1/6 bottom-0 left-1/2 rounded-tr-md border-t border-r border-muted-foreground" />
      {at.map((left, i) => (
        <Hex
          key={left}
          color={i === down ? "var(--qd-color-neutral-500)" : undefined}
          className={cn("absolute bottom-0 h-3 w-[10.5px] -translate-x-1/2 translate-y-1/2", left)}
        />
      ))}
    </div>
  )
}

function Diagram({ diagram }: { diagram: ClusterDiagramData }) {
  if (diagram.kind === "replicas") {
    // The request's row held empty above the nodes from md, where the cards sit in a row, so this diagram is as tall
    // as one with a request and the text under them lines up (the review, 2026-12-10). Stacked on phones, no gap.
    return (
      <div className="flex flex-col items-center">
        <div className="invisible hidden w-full flex-col items-center md:flex">
          <Tag className="px-4">&nbsp;</Tag>
          <div className="h-8" />
        </div>
        <div className="grid w-full grid-cols-3 gap-1.5 pt-1.5 sm:gap-2">
          {diagram.nodes.map((node) => (
            <NodePlate key={node.label} node={node} gap="gap-2" />
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center">
      <Tag className="relative px-4">{diagram.request}</Tag>
      <Connectors down={diagram.nodes.findIndex((n) => n.down)} />
      <div className="grid w-full grid-cols-3 gap-1.5 pt-1.5 sm:gap-2">
        {diagram.nodes.map((node) => (
          <NodePlate key={node.label} node={node} gap="gap-2" />
        ))}
      </div>
    </div>
  )
}

// The diagram centered in its slot on the default style's grid, hidden from assistive tech (the text beside it says
// the same).
export function ClusterDiagram({ diagram, className }: { diagram: ClusterDiagramData; className?: string }) {
  return (
    <div aria-hidden className={cn("relative mx-auto flex w-full max-w-xs flex-col px-1 py-4 xl:px-4", className)}>
      <DiagramGrid />
      <div className="relative flex flex-1 flex-col">
        <Diagram diagram={diagram} />
      </div>
    </div>
  )
}
