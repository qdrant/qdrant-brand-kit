"use client"

import type * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import { Node } from "../lib/node"
import { BrowserWindow, type WindowChrome } from "./browser-window"

// Looks for the browser window that holds a product screen on the website (exploring, design lead, 2026-11-30):
// the window's frame (BrowserWindow's `chrome`) and what sits around it (a backdrop, a glow, a plate, a tilt), each
// after a site on Mobbin and in the brand's palette and the website's lines. Options to compare in the studio's App
// tab, Windows, not decisions. The glass frame (W-02's, without its backdrop) is the website's since 2026-12-01; W-01,
// the plate, was before. Effects are CSS in the palette's colors,
// behind the window, aria-hidden; none lives in a design-system component.

export type WindowLook = {
  code: string
  name: string
  idea: string
  // The Mobbin section it takes after.
  inspiration: { site: string; url: string }
  render: (props: LookProps) => React.ReactNode
}

type LookProps = {
  label: string
  width: number
  height: number
  still?: boolean
  children: React.ReactNode
}

const mobbin = (id: string) => `https://mobbin.com/sites/sections/${id}`

// The looks are drawn on the plate unless they name another frame, as they were made.
function Window({
  chrome = "plate",
  fade = false,
  className,
  ...props
}: LookProps & { chrome?: WindowChrome; fade?: boolean; className?: string }) {
  return (
    <BrowserWindow
      {...props}
      chrome={chrome}
      fade={fade}
      minScale={0.3}
      className={className}
    />
  )
}

// A panel the window sits in, cut at the bottom: a backdrop behind, the window set in from the top and sides.
function Panel({
  backdrop,
  className,
  children,
}: {
  backdrop: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "relative isolate w-full overflow-hidden rounded-2xl px-8 pt-10 max-sm:px-4 max-sm:pt-6",
        className
      )}
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        {backdrop}
      </div>
      <div className="-mb-px max-h-[22rem] overflow-hidden">{children}</div>
    </div>
  )
}

// Four L-shaped marks at a box's corners, like a print's crop marks.
function CropMarks({ className }: { className?: string }) {
  const corner = "absolute size-4 border-current"
  return (
    <div aria-hidden className={cn("pointer-events-none absolute", className)}>
      <span className={cn(corner, "top-0 left-0 border-t border-l")} />
      <span className={cn(corner, "top-0 right-0 border-t border-r")} />
      <span className={cn(corner, "bottom-0 left-0 border-b border-l")} />
      <span className={cn(corner, "right-0 bottom-0 border-r border-b")} />
    </div>
  )
}

export const windowLooks: WindowLook[] = [
  {
    code: "W-01",
    name: "Plate",
    idea: "The website's until 2026-12-01: the plate as the bezel, the three dots, fading into the page.",
    inspiration: { site: "qdrant.tech", url: "https://qdrant.tech/cloud/" },
    render: (p) => <Window {...p} fade />,
  },
  {
    code: "W-02",
    name: "Glass over space",
    idea: "A translucent bezel over the Space theme's light: deep blue to indigo with an amaranth glint, the window catching it.",
    inspiration: {
      site: "Linear",
      url: mobbin("b3626c90-279d-4b7c-9de0-06309c5002cc"),
    },
    render: (p) => (
      <Panel
        className="border"
        backdrop={
          <div className="size-full bg-(--qd-color-neutral-975) light:bg-(--qd-color-indigo-50)">
            <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_20%_100%,color-mix(in_oklab,var(--qd-color-indigo-500)_45%,transparent),transparent_70%),radial-gradient(40%_50%_at_85%_10%,color-mix(in_oklab,var(--qd-color-amaranth-500)_30%,transparent),transparent_70%),radial-gradient(50%_60%_at_60%_60%,color-mix(in_oklab,var(--qd-color-blue-600)_35%,transparent),transparent_70%)] light:opacity-60" />
          </div>
        }
      >
        <Window {...p} chrome="glass" />
      </Panel>
    ),
  },
  {
    code: "W-03",
    name: "Edge glow",
    idea: "The plate with a lit edge: a hairline running indigo to purple to amaranth, and its soft glow on the page.",
    inspiration: {
      site: "Shopify Editions",
      url: mobbin("1a1c2145-71da-40a3-9e78-56b515a907e8"),
    },
    render: (p) => (
      <div className="relative isolate w-full px-6 pt-8">
        <div
          aria-hidden
          className="absolute inset-x-6 top-8 bottom-0 -z-10 rounded-t-[28px] bg-linear-to-r from-(--qd-color-indigo-500) via-(--qd-color-purple-500) to-(--qd-color-amaranth-500) opacity-50 blur-2xl"
        />
        <div className="rounded-t-[15px] bg-linear-to-r from-(--qd-color-indigo-400) via-(--qd-color-purple-400) to-(--qd-color-amaranth-400) p-px pb-0">
          <Window {...p} fade />
        </div>
      </div>
    ),
  },
  {
    code: "W-04",
    name: "Title bar",
    idea: "A desktop window: the dots and the page's address in a pill across a solid title bar, the app edge to edge, a deep shadow.",
    inspiration: {
      site: "Antimetal",
      url: mobbin("38557cd6-0834-4d5a-b186-89ac968d8332"),
    },
    render: (p) => (
      <div className="w-full px-6 pt-6">
        <Window
          {...p}
          chrome="titlebar"
          fade
          className="shadow-[0_24px_60px_-12px_rgb(0_0_0/0.6)] light:shadow-[0_24px_60px_-16px_rgb(0_0_0/0.25)]"
        />
      </div>
    ),
  },
  {
    code: "W-05",
    name: "Wallpaper",
    idea: "The window on a desktop wallpaper of the brand's colors, purple and indigo melting into amaranth, cut by the panel.",
    inspiration: {
      site: "Framer",
      url: mobbin("0ff6a925-ee1d-4f53-aca0-05b0cab5419b"),
    },
    render: (p) => (
      <Panel
        backdrop={
          <div className="size-full bg-(--qd-color-indigo-900) bg-[radial-gradient(80%_90%_at_0%_0%,var(--qd-color-purple-600),transparent_60%),radial-gradient(70%_80%_at_100%_20%,var(--qd-color-amaranth-500),transparent_60%),radial-gradient(90%_90%_at_50%_100%,var(--qd-color-indigo-700),transparent_70%)]" />
        }
      >
        <Window {...p} chrome="titlebar" />
      </Panel>
    ),
  },
  {
    code: "W-06",
    name: "Indigo plate",
    idea: "The app alone on a solid plate of the product's indigo, framed by crop marks, as if pinned to a board.",
    inspiration: {
      site: "Retool",
      url: mobbin("cc463b41-675a-4256-ac9f-88ce9f519687"),
    },
    render: (p) => (
      <Panel
        className="px-12 pt-12 max-sm:px-6 max-sm:pt-8"
        backdrop={
          <div className="size-full bg-(--qd-color-indigo-600) light:bg-(--qd-color-indigo-500)" />
        }
      >
        <div className="relative">
          <CropMarks className="-inset-3 text-white/70" />
          <Window
            {...p}
            chrome="bare"
            className="shadow-[0_16px_40px_-12px_rgb(0_0_0/0.45)]"
          />
        </div>
      </Panel>
    ),
  },
  {
    code: "W-07",
    name: "Offset plate",
    idea: "A plate of amaranth set behind the window, offset down and to the right like a hard shadow.",
    inspiration: {
      site: "Tines",
      url: mobbin("74206d6d-78d2-4bfc-97d5-eaeafe8e930c"),
    },
    render: (p) => (
      <div className="relative isolate w-full pt-6 pr-8 pl-4">
        <div
          aria-hidden
          className="absolute top-12 right-0 bottom-0 left-10 -z-10 rounded-t-xl bg-(--qd-color-amaranth-500)"
        />
        <Window {...p} chrome="titlebar" />
      </div>
    ),
  },
  {
    code: "W-08",
    name: "Stacked",
    idea: "Two windows behind the first, each a step smaller and fainter: more of the product than one screen shows.",
    inspiration: {
      site: "Grammarly",
      url: mobbin("d6cbb462-28bd-4e04-8338-e8d7785c04c0"),
    },
    render: (p) => (
      <div className="relative isolate w-full px-6 pt-10">
        <div
          aria-hidden
          className="web-plate absolute inset-x-16 top-0 bottom-0 -z-20 rounded-t-[28px] opacity-40"
        />
        <div
          aria-hidden
          className="web-plate absolute inset-x-11 top-5 bottom-0 -z-10 rounded-t-[28px] opacity-70"
        />
        <Window {...p} fade />
      </div>
    ),
  },
  {
    code: "W-09",
    name: "Perspective",
    idea: "The window tilted back in perspective, rising from the page into the light above it. Still: a picture of the product.",
    inspiration: {
      site: "Linear",
      url: mobbin("2754727c-0d9b-426e-8f87-f3bf560afda4"),
    },
    render: (p) => (
      <div className="relative isolate w-full overflow-hidden px-6 pt-6 [perspective:1400px]">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-[radial-gradient(50%_60%_at_50%_0%,color-mix(in_oklab,var(--qd-color-indigo-500)_30%,transparent),transparent_70%)]"
        />
        <div className="origin-bottom [transform:rotateX(32deg)_scale(0.94)]">
          <Window {...p} still fade />
        </div>
      </div>
    ),
  },
  {
    code: "W-10",
    name: "Blueprint",
    idea: "The window drawn into the website's own lines: a hairline grid behind, rails along its sides and nodes where they meet.",
    inspiration: {
      site: "1Password",
      url: mobbin("84ae4767-03c2-40fd-a88b-d10071d797d8"),
    },
    render: (p) => (
      <div className="relative isolate w-full px-10 pt-10">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(var(--web-line)_1px,transparent_1px),linear-gradient(90deg,var(--web-line)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] bg-size-[32px_32px]"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 left-10 -z-10 w-px bg-(--web-line-strong)"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 right-10 -z-10 w-px bg-(--web-line-strong)"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 top-10 -z-10 h-px bg-(--web-line-strong)"
        />
        <Node solid className="absolute top-10 left-10 z-10 -translate-1/2" />
        <Node
          solid
          className="absolute top-10 right-10 z-10 translate-x-1/2 -translate-y-1/2"
        />
        <Window {...p} chrome="bare" fade />
      </div>
    ),
  },
  {
    code: "W-11",
    name: "Terminal",
    idea: "Square corners and hairlines, a mono caption across the top with the address, a square of indigo for the dots.",
    inspiration: {
      site: "The Content Architecture",
      url: mobbin("29bfe158-19c6-48e3-b87a-f4e5e03b0e6f"),
    },
    render: (p) => (
      <div className="w-full px-6 pt-6">
        <Window {...p} chrome="mono" fade />
      </div>
    ),
  },
  {
    code: "W-12",
    name: "Laptop",
    idea: "The screen in a laptop: a dark lid with a thin bezel, the hinge and the base beneath, the whole screen shown.",
    inspiration: {
      site: "Frontify",
      url: mobbin("67380933-75aa-40ed-b13c-617db6250c9c"),
    },
    render: (p) => (
      <div className="flex w-full flex-col items-center px-6 pt-6">
        <div className="w-full rounded-t-2xl border border-white/10 bg-(--qd-color-neutral-950) p-2.5 pb-3 light:border-black/15">
          <div className="overflow-hidden rounded-md">
            <Window {...p} chrome="bare" />
          </div>
        </div>
        <div className="h-3 w-[112%] rounded-b-xl bg-linear-to-b from-(--qd-color-neutral-700) to-(--qd-color-neutral-900) shadow-[0_8px_20px_-6px_rgb(0_0_0/0.5)] light:from-(--qd-color-neutral-300) light:to-(--qd-color-neutral-400)">
          <div className="mx-auto h-1.5 w-1/6 rounded-b-md bg-black/25" />
        </div>
      </div>
    ),
  },
]
