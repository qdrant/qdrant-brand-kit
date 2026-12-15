"use client"

import { ProductApp } from "@qdrant/product/app"

import { BrowserWindow } from "./browser-window"

// In its own file, not in visuals/home.tsx with the diagrams: it brings the whole product library (the Console and the
// Web UI, with their charts), so a page that draws only a diagram doesn't carry it (2026-12-15).
// Engineered for Builders, "Built-In Web UI & Visualizations": the Qdrant Web UI from the product library, a
// collection drawn as a graph of its points and point 225 open in the Data Panel, interactive in a browser window as
// the site's screenshot shows it (web-ui.png; design lead, 2026-11-27, interactive since 2026-11-30).
export function WebUi({ className, maxWidth }: { className?: string; maxWidth?: number }) {
  return (
    <BrowserWindow
      label="Qdrant Web UI: the midjourney_images collection drawn as a graph of its points, with point 225 open: its image, its payload and its vector"
      width={1200}
      height={780}
      maxWidth={maxWidth}
      minScale={0.42}
      className={className}
    >
      <ProductApp start={{ screen: "collection", collection: "midjourney_images", point: 225 }} />
    </BrowserWindow>
  )
}
