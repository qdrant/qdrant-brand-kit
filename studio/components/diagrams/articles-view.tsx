"use client"

import Link from "next/link"

import { cn } from "@qdrant/design-system/lib/utils"
import { articleFigures } from "@qdrant/web/visuals/diagrams/articles"
import {
  diagramStyles,
  tones,
  type Tone,
} from "@qdrant/web/visuals/diagrams/kit"

import { HomePreview } from "./home-preview"

const pill = (on: boolean) =>
  cn(
    "rounded-md px-3 py-1.5 text-sm hover:bg-muted",
    on ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
  )

// The Articles tab: seven of qdrant.tech's article and docs figures, one per family, rebuilt with the kit as models
// for the team (web/visuals/diagrams/articles.tsx). In any style and family, in the studio's theme.
export function ArticlesView({
  styleId,
  tone,
}: {
  styleId?: string
  tone?: Tone
}) {
  const style = diagramStyles.find((s) => s.id === styleId) ?? diagramStyles[0]!
  const family = tone ?? style.tone
  const href = (next: { style?: string; tone?: Tone | null }) => {
    const q = new URLSearchParams()
    const st = next.style ?? style.id
    if (st !== diagramStyles[0]!.id) q.set("style", st)
    const t = next.tone === null ? undefined : (next.tone ?? tone)
    if (t) q.set("tone", t)
    const out = q.toString()
    return `/diagrams/articles${out ? `?${out}` : ""}`
  }
  return (
    <div className="flex flex-col gap-10">
      <p className="max-w-3xl text-sm text-muted-foreground">
        Seven of the 180 figures in qdrant.tech&apos;s articles and docs, one
        per family, rebuilt with the kit: same content and behavior as the
        originals, in the system&apos;s look. They&apos;re models for the team,
        who will move the site&apos;s figures onto the system later; nothing on
        the website changes here. Each says where it comes from in
        qdrant/landing_page.
      </p>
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
      <ul className="flex flex-col gap-12">
        {articleFigures.map(({ id, name, family: kind, source, Figure }) => (
          <li key={id} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="text-lg font-semibold">{name}</h2>
              <span className="rounded border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground uppercase">
                {kind}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                landing_page: {source}
              </span>
            </div>
            <div
              data-web
              data-context="marketing"
              className="w-fit max-w-full rounded-lg border bg-card p-5 text-foreground"
            >
              <Figure
                key={`${style.id}-${family}`}
                style={style}
                tone={family}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
