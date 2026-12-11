"use client"

import { ProductApp } from "@qdrant/product/app"

import { BrowserWindow } from "./browser-window"

// The Observability page's visual (/observability/, 2026-12-10): the site's chart image (observability-chart.png) as
// the Console's Metrics tab from the product library (@qdrant/product), interactive in a browser window, as the
// Managed Cloud page shows it.
export function ObservabilityMetrics() {
  return (
    <BrowserWindow
      label="Qdrant Cloud Console: a cluster's Metrics tab, with its RAM and CPU over a week"
      // 1100px, the narrowest desktop width (web/guidelines.ts), so it fits a row's half column at 1440 instead of
      // running past the rail.
      width={1100}
      height={760}
    >
      <ProductApp
        start={{
          screen: "cluster",
          cluster: "specific-gecko-rose",
          tab: "metrics",
        }}
      />
    </BrowserWindow>
  )
}
