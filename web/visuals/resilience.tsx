"use client"

import * as React from "react"

import { ProductApp, ProductPart } from "@qdrant/product/app"
import { BackupScheduleCard } from "@qdrant/product/console/backups"

import { type } from "../lib/type"
import { useCleanCut } from "./clean-cut"
import { ProductInset } from "./product-frame"

// The Resilience page's Console screens (its Figma, "Hero" 20868:124485 and "Capabilities" 20034:36551), from the
// product library (@qdrant/product) and framed as the Figma frames them: set in from the frame's top-left corner and
// cut at its right and bottom, scaled down so the frame's surface (a card pattern like the depth haze) shows around
// them. Still: at these scales they're pictures of the product, one image each for assistive tech. Each draws the
// desktop app (1100px wide or more) and lets the frame cut it, so a phone sees the desktop screen too, never the app's
// narrow layout (design lead, 2026-11-30).

// "Create a Cluster": cloud provider and region, the Console at 65%.
export function ConsoleCreateCluster() {
  return (
    <ProductInset
      label="Qdrant Cloud console: Create a Cluster"
      width={1100}
      height={680}
      zoom={0.65}
      still
    >
      <ProductApp start={{ screen: "create-cluster", focus: "provider" }} />
    </ProductInset>
  )
}

// A cluster's overview: its nodes, their health and usage, the Console at 50%.
export function ConsoleClusterOverview() {
  return (
    <ProductInset
      label="Qdrant Cloud console: a cluster's overview"
      width={1100}
      height={810}
      zoom={0.5}
      still
    >
      <ProductApp
        start={{
          screen: "cluster",
          cluster: "ultimate-cluster-name",
          tab: "overview",
        }}
      />
    </ProductInset>
  )
}

// "Set up Backup Schedule": the dialog in a faint frame, at 75% (55% on phones), over the Honest Note. The note is
// in the frame's flow at its bottom, and the dialog's area above it ends in a 56px fade into the frame, so however
// many lines the note takes (more on a narrow frame), it never cuts a line of the dialog in half (the review,
// 2026-12-10; "An inset cuts cleanly").
export function ConsoleBackupSchedule() {
  return (
    <div className="relative isolate flex h-[500px] w-[516px] max-w-full flex-col overflow-hidden">
      <div className="relative min-h-0 flex-1 overflow-hidden pt-6 [mask-image:linear-gradient(to_bottom,black_calc(100%-56px),transparent)]">
        <div className="flex justify-center">
        <div
          role="img"
          aria-label="Qdrant Cloud console: Set up Backup Schedule dialog"
        >
          <div
            inert
            // The dialog's own 512px and the frame's padding: without a width it shrank to its narrowest word.
            className="w-136 rounded-t-2xl bg-foreground/5 p-4 [zoom:0.55] sm:[zoom:0.75]"
          >
            <ProductPart>
              <BackupScheduleCard />
            </ProductPart>
          </div>
        </div>
        </div>
      </div>

      {/* "Note-Card" (20034:36707): its left edge is the Figma's teal #038585, teal-600. */}
      <div className="shrink-0 border-t border-l-2 border-l-(--qd-color-teal-600) bg-card px-6 py-4">
        <p className={type.xsmall}>
          <strong className="font-semibold text-foreground">Honest Note</strong>{" "}
          Backups protect against data loss; they are not a fast-failover
          substitute. For low recovery time, run replicated and Multi-AZ. For
          planned data-center switchovers or full region loss, talk to us about
          an active-active pattern.
        </p>
      </div>
    </div>
  )
}

// The hero's "Create a Cluster": the plan, the details and the provider, at 60% in a 440×518 window that crops the
// screen (its summary falls outside) and fades into the page at the bottom. Its right edge cuts cleanly, never
// through a control, and fades into the page (clean-cut.ts).
export function ConsoleClusterSetup() {
  const frame = React.useRef<HTMLDivElement>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const cut = useCleanCut(box, frame)
  return (
    <div ref={frame} className="relative h-[518px] w-[440px] max-w-full">
      <div
        ref={box}
        role="img"
        aria-label="Qdrant Cloud console: Create a Cluster"
        data-context="product"
        className="absolute inset-0 overflow-hidden bg-background text-foreground"
        style={cut}
      >
        <div inert style={{ width: 1100, height: 864, zoom: 0.6 }}>
          <ProductApp start={{ screen: "create-cluster" }} />
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[301px] bg-linear-to-b from-transparent from-15% to-background to-80%"
      />
    </div>
  )
}
