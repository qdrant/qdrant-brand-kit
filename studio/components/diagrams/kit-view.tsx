"use client"

import Link from "next/link"

import { cn } from "@qdrant/design-system/lib/utils"
import {
  brands,
  defaultStyle,
  diagramStyles,
  kitParts,
  kitPartsMore,
  tones,
  type Tone,
} from "@qdrant/diagrams/kit"

import { BrandCollection } from "./brand-collection"
import { HomePreview } from "./home-preview"
import { InteractiveExample } from "./interactive-example"
import { PartsCatalog } from "./parts-catalog"
import { SpecimenPlate } from "./styles-view"

const pill = (on: boolean) =>
  cn(
    "rounded-md px-3 py-1.5 text-sm hover:bg-muted",
    on ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
  )

// The Kit tab: the marks on one sheet, then every composite part on its own example, in any style and family (the
// style's own family unless one is picked).
export function KitView({ styleId, tone }: { styleId?: string; tone?: Tone }) {
  const style = diagramStyles.find((s) => s.id === styleId) ?? defaultStyle
  const family = tone ?? style.tone
  const href = (next: { style?: string; tone?: Tone | null }) => {
    const q = new URLSearchParams()
    const st = next.style ?? style.id
    if (st !== defaultStyle.id) q.set("style", st)
    const t = next.tone === null ? undefined : (next.tone ?? tone)
    if (t) q.set("tone", t)
    const out = q.toString()
    return `/diagrams/kit${out ? `?${out}` : ""}`
  }
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <nav aria-label="Style" className="flex flex-wrap items-center gap-1">
          <span className="mr-2 font-mono text-xs text-muted-foreground uppercase">
            Style
          </span>
          {diagramStyles.map((s) => (
            <Link
              key={s.id}
              href={href({ style: s.id })}
              className={pill(s.id === style.id)}
            >
              {s.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Family" className="flex flex-wrap items-center gap-1">
          <span className="mr-2 font-mono text-xs text-muted-foreground uppercase">
            Family
          </span>
          {tones.map((t) => (
            <Link
              key={t}
              href={href({ tone: t === style.tone ? null : t })}
              className={cn(
                pill(t === family),
                "flex items-center gap-2 capitalize"
              )}
            >
              <span
                className="size-2.5 rounded-sm"
                style={{ background: `var(--qd-color-${t}-500)` }}
              />
              {t}
            </Link>
          ))}
        </nav>
        {/* The home page with every graphic in the style and family picked here (home-preview.tsx, 2026-12-01). */}
        <div>
          <HomePreview style={style} tone={family} />
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">Marks</h2>
          <p className="text-sm text-muted-foreground">
            Points (quiet, matched, the key one), the query, results, a vector,
            shards, a node, a lit container, a zone, connectors, the one path
            that matters, links and replicas, and the readout chip, in dark and
            light. Amaranth marks only the key result.
          </p>
        </div>
        <div className="flex flex-wrap gap-6">
          <SpecimenPlate
            style={style}
            specimen="parts"
            theme="dark"
            tone={family}
          />
          <SpecimenPlate
            style={style}
            specimen="parts"
            theme="light"
            tone={family}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">
            Parts · {kitParts.length + kitPartsMore.length}
          </h2>
          <p className="text-sm text-muted-foreground">
            What Qdrant&apos;s article and docs figures (the 180 HTML figures on
            qdrant.tech) and developer tools&apos; diagrams (workflow builders,
            schema visualizers, trace waterfalls, service maps) are built from:
            cards, tables, annotations, layout, time and data. Each part on its
            own example, in the studio&apos;s theme (the moon and sun switch
            it).
          </p>
        </div>
        <PartsCatalog style={style} tone={family} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">
            Brandmarks · {Object.keys(brands).length}
          </h2>
          <p className="text-sm text-muted-foreground">
            When a diagram names a tool that works with Qdrant, its label leads
            with that tool&apos;s mark, in the label&apos;s color; Qdrant&apos;s
            own parts lead with the Qdrant brandmark, in amaranth. Only tools
            developers use with Qdrant, never a competitor. A label calls a mark
            up by its name (hover a mark for the names and its source); a tool
            that isn&apos;t here keeps a plain label.
          </p>
        </div>
        <BrandCollection />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">Interactive figure</h2>
          <p className="text-sm text-muted-foreground">
            About 110 of the 180 figures on qdrant.tech work like this: a row of
            choices above the drawing (a mode, a step, a setting), and a status
            line under it that says in words what the drawing shows, read out to
            screen readers and keeping its height so the page never jumps.{" "}
            <code className="font-mono text-xs">DiagramFigure</code>{" "}
            (diagrams/figure.tsx) gives any diagram that frame, with the design
            system&apos;s toggle group.
          </p>
        </div>
        <InteractiveExample style={style} tone={family} />
      </section>
    </div>
  )
}
