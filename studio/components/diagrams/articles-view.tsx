"use client"

import { articleFigures } from "@qdrant/diagrams/examples/articles"
import { defaultStyle } from "@qdrant/diagrams/kit"

// The Articles tab: seven of qdrant.tech's article and docs figures rebuilt with the kit as models for the team
// (diagrams/examples/articles.tsx), in Plated, the default style, in its own family, in the studio's theme. No intro,
// style or family switch and no home preview since 2026-12-11 (design lead).
export function ArticlesView() {
  const style = defaultStyle
  const family = style.tone
  return (
    <div className="flex flex-col gap-10">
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
              className="w-fit max-w-full rounded-lg border bg-(--card) p-5 text-foreground"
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
