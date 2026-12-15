import Link from "next/link"
import { notFound } from "next/navigation"

import { Button } from "@qdrant/design-system/components/ui/button"
import { cn } from "@qdrant/design-system/lib/utils"
import { type } from "@qdrant/web/lib/type"

import { spaceScenes } from "@/components/space"
import { subNavPill } from "@/components/sub-nav"
import { planetFamilies } from "@/components/space/planets/families"
import { polygonLooks, polygonScenes } from "@/components/space/polygons"
import type { PolygonLook } from "@qdrant/web/visuals/polygons/index"
import { spaceOptions, spaceTabs, type SpaceOption } from "@/lib/space"

import "../space.css"
import "@/components/space/backgrounds/backgrounds.css"
import "@/components/space/signatures/signatures.css"
import "@/components/space/surfaces/surfaces.css"
import "@/components/space/shaders/shaders.css"

export const metadata = { title: "Visuals · Qdrant Studio" }

// The heading in each frame: the studio's sample sentence (design lead, 2026-11-17).
const SAMPLE = "High-Performance Vector Search at Scale"

export function generateStaticParams() {
  return spaceTabs.map(({ id }) => ({ tab: id }))
}

// The space theme (Step 9): options for section backgrounds, signature visuals and card surfaces, built on
// the palette and checked in dark and light. Explorations to compare, not decisions (lib/space.ts). The tabs are the
// Visuals bar under the menu (layout.tsx); no heading or intro (design lead, 2026-12-10).
export default async function SpaceTab({
  params,
  searchParams,
}: {
  params: Promise<{ tab: string }>
  searchParams: Promise<{ style?: string }>
}) {
  const { tab } = await params
  const { style } = await searchParams
  const current = spaceTabs.find(({ id }) => id === tab)
  if (!current) notFound()
  // Polygon has its looks as sub-tabs: Lines (the default), Color (?style=color) and Glass (?style=glass). Planets has
  // Styles (the default, every look) and one sub-tab per look's family of four (?style=<family>), named by its effect.
  const look: PolygonLook =
    current.id === "polygon" && (style === "color" || style === "glass") ? style : "lines"
  const family =
    current.id === "planets"
      ? planetFamilies.find(({ id }) => id === style)
      : undefined
  const options = family
    ? family.options
    : spaceOptions.filter((o) => o.tab === current.id)
  const number = (option: SpaceOption, i: number) =>
    family
      ? `${family.code}.${i + 1}`
      : `${CODES[option.tab]}${look === "color" ? "C" : look === "glass" ? "G" : ""}-${String(i + 1).padStart(2, "0")}`
  const subTabs =
    current.id === "polygon"
      ? polygonLooks.map(({ id, label }) => ({
          id,
          label,
          on: look === id,
          base: id === "lines",
        }))
      : current.id === "planets"
        ? [
            { id: "styles", label: "Styles", on: !family, base: true },
            ...planetFamilies.map(({ id, label }) => ({
              id,
              label,
              on: family?.id === id,
              base: false,
            })),
          ]
        : []

  return (
    <div className="flex flex-col gap-8 p-8">
      {subTabs.length > 0 && (
        <nav
          aria-label={`${current.label} styles`}
          className="flex flex-wrap gap-1"
        >
          {subTabs.map(({ id, label, on, base }) => (
            <Link
              key={id}
              href={
                base
                  ? `/visuals/${current.id}`
                  : `/visuals/${current.id}?style=${id}`
              }
              aria-current={on ? "page" : undefined}
              className={subNavPill(on)}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      <div className="grid gap-x-8 gap-y-12 xl:grid-cols-2">
        {options.map((option, i) => (
          <Option
            key={`${option.id}-${look}`}
            option={option}
            look={look}
            number={number(option, i)}
          />
        ))}
      </div>
    </div>
  )
}

// A short code per option, to point at one when choosing ("SH-07").
const CODES: Record<SpaceOption["tab"], string> = {
  backgrounds: "BG",
  signatures: "SG",
  surfaces: "SF",
  shaders: "SH",
  planets: "PL",
  polygon: "PG",
  led: "LE",
}

function Option({
  option,
  number,
  look,
}: {
  option: SpaceOption
  number: string
  look: PolygonLook
}) {
  const Scene =
    (option.tab === "polygon" ? polygonScenes[look][option.id] : undefined) ??
    spaceScenes[option.id]
  const backdrop = option.tab === "backgrounds" || option.tab === "shaders"
  const stage =
    option.tab === "planets" || option.tab === "polygon" || option.tab === "led"
  return (
    <article className="flex flex-col gap-4">
      <div
        data-theme={option.darkOnly ? "dark" : undefined}
        // Planets, polygons and the LED subjects read the website's scene colors (--web-scene-*), which apply under
        // data-web.
        data-web={stage ? "" : undefined}
        className={cn(
          "space-scene relative isolate overflow-hidden rounded-lg border",
          stage && "h-[440px] bg-(--web-scene-bg)",
          backdrop && "h-[400px]",
          option.tab === "signatures" && "h-[420px]",
          option.tab === "surfaces" && "grid h-[440px] place-items-center p-8"
        )}
      >
        {option.backdrop && (
          <div aria-hidden className="sp-backdrop">
            <div className="sp-stars" />
          </div>
        )}
        {option.tab === "polygon" && <PolygonBackdrop />}
        <Scene />
        {backdrop && <Copy />}
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-xs text-muted-foreground">
            {number}
          </span>
          <h2 className="text-base font-semibold">{option.name}</h2>
          <span className="font-mono text-xs text-muted-foreground uppercase">
            {[option.tech, option.motion, option.darkOnly && "Dark only"]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>
        <p className="max-w-3xl text-sm text-muted-foreground">{option.idea}</p>
        <p className="text-xs text-muted-foreground">
          From the Brand Direction: {option.source}
        </p>
      </div>
    </article>
  )
}

// Where a section's copy would sit, to judge each background with content on it.
function Copy() {
  return (
    <div className="relative flex h-full max-w-sm flex-col justify-center gap-6 p-10">
      <div className="flex flex-col gap-3">
        <span className={type.kicker}>Kicker</span>
        <h3 className={type.h5}>{SAMPLE}</h3>
      </div>
      <div>
        <Button size="lg">Primary</Button>
      </div>
    </div>
  )
}

// The polygons' stage, as in Home A's CTA: an indigo glow rising from the bottom.
function PolygonBackdrop() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-[radial-gradient(70%_55%_at_70%_115%,color-mix(in_oklab,var(--web-scene-glow)_38%,transparent),transparent)]"
    />
  )
}
