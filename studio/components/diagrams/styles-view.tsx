"use client"

import Link from "next/link"

import { cn } from "@qdrant/design-system/lib/utils"
import {
  defaultStyle,
  diagramStyles,
  tones,
  type DiagramStyle,
  type Tone,
} from "@qdrant/diagrams/kit"

import { HomePreview } from "./home-preview"
import { Specimen, specimens } from "./specimens"

const pill = (on: boolean) =>
  cn(
    "rounded-md px-3 py-1.5 text-sm hover:bg-muted",
    on ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
  )

// A specimen on the website's card surface, in one theme, in the style's family (or the one picked).
export function SpecimenPlate({
  style,
  specimen,
  theme,
  tone,
  still,
}: {
  style: DiagramStyle
  specimen: (typeof specimens)[number]["id"]
  theme?: "dark" | "light"
  tone?: Tone
  still?: boolean
}) {
  return (
    <div
      data-web
      data-context="marketing"
      data-theme={theme}
      className="w-fit max-w-full overflow-hidden rounded-lg border bg-(--card) text-foreground"
    >
      <div
        data-theme={theme}
        data-diagram-tone={tone ?? style.tone}
        className="bg-(--card)"
      >
        <Specimen style={style} specimen={specimen} still={still} />
      </div>
    </div>
  )
}

// Every style at a glance: each one's Search specimen, still, in the studio's theme, with what it is and where it
// comes from.
export function StylesOverview() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(552px,1fr))] gap-x-8 gap-y-12">
      {diagramStyles.map((s, i) => (
        <li key={s.id} className="flex flex-col gap-3">
          <Link
            href={`/diagrams/styles/${s.id}`}
            className="group flex flex-col gap-3"
          >
            <SpecimenPlate style={s} specimen="search" still />
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-semibold group-hover:underline">
                {s.name}
              </span>
              <span className="rounded border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground uppercase">
                {s.theme}
              </span>
              {s.id === defaultStyle.id && (
                <span className="rounded bg-foreground px-1.5 py-0.5 font-mono text-[11px] text-background uppercase">
                  Default
                </span>
              )}
            </div>
          </Link>
          <p className="max-w-[552px] text-sm text-muted-foreground">
            {s.description}
          </p>
          <p className="max-w-[552px] text-xs text-muted-foreground">
            From {s.from}.
          </p>
        </li>
      ))}
    </ul>
  )
}

// One style on all four specimens, moving, in dark and light side by side, with the family switch: any style can
// take indigo or any supporting color.
export function StyleDetail({
  id,
  tone,
  still = false,
}: {
  id: string
  tone?: Tone
  still?: boolean
}) {
  const style = diagramStyles.find((s) => s.id === id) ?? defaultStyle
  const index = diagramStyles.indexOf(style)
  const family = tone ?? style.tone
  const params = (next: { tone?: Tone; still?: boolean }) => {
    const q = new URLSearchParams()
    const t = "tone" in next ? next.tone : tone
    const st = "still" in next ? next.still : still
    if (t && t !== style.tone) q.set("tone", t)
    if (st) q.set("still", "1")
    const out = q.toString()
    return out ? `?${out}` : ""
  }
  return (
    <div className="flex flex-col gap-8">
      <nav
        aria-label="Diagram styles"
        className="flex flex-wrap items-center gap-1"
      >
        {diagramStyles.map((s, i) => (
          <Link
            key={s.id}
            href={`/diagrams/styles/${s.id}${tone ? `?tone=${tone}` : ""}${still ? `${tone ? "&" : "?"}still=1` : ""}`}
            title={s.description}
            aria-current={s.id === style.id ? "page" : undefined}
            className={pill(s.id === style.id)}
          >
            <span className="font-mono text-xs text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>{" "}
            {s.name}
          </Link>
        ))}
      </nav>

      <header className="flex max-w-3xl flex-col gap-2">
        <p className="font-mono text-xs text-muted-foreground uppercase">
          {String(index + 1).padStart(2, "0")} · {style.theme} ·{" "}
          {style.id === defaultStyle.id ? "the default" : "exploring"}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="text-2xl font-semibold">{style.name}</h2>
          <HomePreview style={style} tone={family} />
        </div>
        <p className="text-muted-foreground">{style.description}</p>
        <p className="text-sm text-muted-foreground">From {style.from}.</p>
      </header>

      <nav aria-label="Family" className="flex flex-wrap items-center gap-1">
        <span className="mr-2 font-mono text-xs text-muted-foreground uppercase">
          Family
        </span>
        {tones.map((t) => (
          <Link
            key={t}
            href={`/diagrams/styles/${style.id}${params({ tone: t })}`}
            aria-current={t === family ? "true" : undefined}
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
            {t === style.tone && (
              <span className="text-xs text-muted-foreground">(its own)</span>
            )}
          </Link>
        ))}
      </nav>

      <nav aria-label="Motion" className="flex flex-wrap items-center gap-1">
        <span className="mr-2 font-mono text-xs text-muted-foreground uppercase">
          Motion
        </span>
        <Link
          href={`/diagrams/styles/${style.id}${params({ still: false })}`}
          className={pill(!still)}
        >
          Moving
        </Link>
        <Link
          href={`/diagrams/styles/${style.id}${params({ still: true })}`}
          className={pill(still)}
        >
          Still (reduced motion)
        </Link>
      </nav>

      {specimens.map((sp) => (
        <section key={sp.id} className="flex flex-col gap-3">
          <h3 className="font-mono text-xs text-muted-foreground uppercase">
            {sp.name}
          </h3>
          <div className="flex flex-wrap gap-6">
            {(["dark", "light"] as const).map((theme) => (
              <SpecimenPlate
                key={`${style.id}-${family}-${theme}-${still}`}
                style={style}
                specimen={sp.id}
                theme={theme}
                tone={family}
                still={still}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
