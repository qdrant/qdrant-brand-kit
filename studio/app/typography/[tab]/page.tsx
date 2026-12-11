import type { CSSProperties, ReactNode } from "react"
import { notFound } from "next/navigation"

import { cn } from "@qdrant/design-system/lib/utils"

import { SubNav } from "@/components/sub-nav"
import { TypeSpecimen } from "@/components/type-specimen"
import {
  creativeStyles,
  groups,
  styleOf,
  tabs,
  textStyles,
  weightNames,
} from "@/lib/typography"

import "../brand-components.css"

export const metadata = { title: "Typography · Qdrant Studio" }

// The sentence every style shows (design lead, 2026-11-17).
const SAMPLE = "High-Performance Vector Search at Scale"

// A creative's canvas at its reference size: 1 canvas unit is 1px, so sizes read as the CSS writes them.
const referenceCanvas = { "--qd-canvas-u": "1px" } as CSSProperties

export function generateStaticParams() {
  return tabs.map(({ id }) => ({ tab: id }))
}

// Every text style in primitives/typography, one tab per family of the Mona Sans family, then the text in
// creatives and brand components, to refine the type primitives (design lead, 2026-11-17). Each one shows the sample
// sentence and, in small type, its family, size, line height, letter spacing and weight, with its name as a tag.
export default async function TypographyTab({
  params,
}: {
  params: Promise<{ tab: string }>
}) {
  const { tab } = await params
  const current = tabs.find(({ id }) => id === tab)
  if (!current) notFound()
  const all = textStyles()
  const kind = current.id === "creatives" ? "creatives" : "typeface"

  return (
    <>
      <SubNav
        label="Typography"
        items={tabs.map(({ id, label }) => ({ href: `/typography/${id}`, label, active: id === current.id }))}
      />
      <div className="flex flex-col gap-8 p-8">
      {kind === "typeface" &&
        groups.map((group) => {
          const inGroup = all.filter(
            (s) => s.typeface === current.id && s.group === group
          )
          if (inGroup.length === 0) return null
          return (
            <Group key={group} title={group}>
              {inGroup.flatMap((style) =>
                style.weights.map((weight) => (
                  <TypeSpecimen
                    key={`${style.name}-${weight}`}
                    name={
                      style.weights.length > 1
                        ? `${style.name} ${weightNames[weight] ?? weight}`
                        : style.name
                    }
                  >
                    <p
                      data-sample
                      className="wrap-break-word text-foreground"
                      style={{ ...styleOf(style), fontWeight: weight }}
                    >
                      {SAMPLE}
                    </p>
                  </TypeSpecimen>
                ))
              )}
            </Group>
          )
        })}

      {kind === "creatives" && (
        <Group title="Creatives and brand components">
          {creativeStyles.flatMap((style) =>
            style.shapes.map((shapes) => (
              <TypeSpecimen
                key={`${style.name}-${shapes[0]}`}
                name={style.name}
                info={[["Shapes", shapes.join(", ")]]}
              >
                <div
                  className="qd-canvas"
                  data-shape={shapes[0]}
                  style={referenceCanvas}
                >
                  {style.button ? (
                    <div className="overflow-x-auto">
                      <span data-sample className={style.className}>
                        {SAMPLE}
                      </span>
                    </div>
                  ) : (
                    <p
                      data-sample
                      className={cn(style.className, "wrap-break-word")}
                    >
                      {SAMPLE}
                    </p>
                  )}
                </div>
              </TypeSpecimen>
            ))
          )}
        </Group>
      )}

      </div>
    </>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col">
      <header className="flex flex-col gap-1 border-b pb-3">
        <h2 className="text-xs font-medium text-muted-foreground uppercase">
          {title}
        </h2>
      </header>
      {children}
    </section>
  )
}
