"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ArrowLink } from "../lib/arrow-link"
import { Inline } from "../lib/inline"
import { Node } from "../lib/node"
import { Plate } from "../lib/plate"
import {
  FilterTabs,
  ProductTag,
  type ProductOption,
} from "../lib/product-filter"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { heading, type } from "../lib/type"

// A plan on the roadmap: its product, its area (Search, Storage…), its title and a line, and a link to follow it.
export type RoadmapItem = {
  product: string
  area?: string
  title: string
  description: string
  link?: Link
}

// A stage of the roadmap (In Progress, Planned): its name, a line, and its plans.
export type RoadmapStage = {
  id: string
  title: string
  description?: string
  items: RoadmapItem[]
}

export type RoadmapProps = SectionProps & {
  header?: HeaderProps
  // The products (the first is chosen at first), each with its dot's color.
  products: ProductOption[]
  stages: RoadmapStage[]
  // What shows when the chosen product has no plans.
  emptyText?: string
}

// A product roadmap (2026-12-02, qdrant.tech's /roadmap/): a product filter with each product's count, then each stage
// with its count and line over a grid of cards (the product, the area in mono, the title, a line, a link). The stage
// being built now has the indigo node, the others quiet. Filtering runs in the browser.
export function Roadmap({
  header,
  products,
  stages,
  emptyText,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: RoadmapProps) {
  const [product, setProduct] = React.useState(products[0]?.id ?? "")
  const all = stages.flatMap((s) => s.items)
  // The stage being built now is the first of all the stages, so the indigo node stays on it whatever the filter hides.
  const current = stages[0]?.id
  const byId = new Map(products.map((p) => [p.id, p]))
  const shown = stages
    .map((s) => ({ ...s, items: s.items.filter((i) => i.product === product) }))
    .filter((s) => s.items.length > 0)

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      id={id}
      className={className}
      innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)"
    >
      {header && (
        <SectionHeader
          kicker={header.kicker}
          title={header.title}
          description={header.description}
        />
      )}
      <FilterTabs
        label="Filter by product"
        options={products.map((p) => ({
          ...p,
          count: all.filter((i) => i.product === p.id).length,
        }))}
        value={product}
        onChange={setProduct}
        className="self-start"
      />
      {shown.length === 0 && emptyText && (
        <p className={type.body}>{emptyText}</p>
      )}
      {shown.map((stage) => (
        <section
          key={stage.id}
          aria-labelledby={`${stage.id}-title`}
          className="flex flex-col gap-8"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-[1lh] shrink-0 items-center text-(length:--qd-font-size-18)">
              <Node quiet={stage.id !== current} />
            </span>
            <div className="flex flex-col gap-2">
              <h2
                id={`${stage.id}-title`}
                className={cn(heading.card, "flex items-baseline gap-3")}
              >
                {stage.title}
                <span className="font-mono text-sm font-normal text-muted-foreground">
                  {stage.items.length}
                </span>
              </h2>
              {stage.description && (
                <p className={type.body}>{stage.description}</p>
              )}
            </div>
          </div>
          <ul className="grid gap-(--web-card-gap) sm:grid-cols-2 lg:grid-cols-3">
            {stage.items.map((item) => {
              const p = byId.get(item.product)
              return (
                <Plate
                  as="li"
                  simple
                  key={item.title}
                  className="flex flex-col gap-3 rounded-xl p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    {p && <ProductTag product={p} />}
                    {item.area && (
                      <span className={cn(type.xsmall, "font-mono uppercase")}>
                        {item.area}
                      </span>
                    )}
                  </div>
                  <h3 className={heading.card}>{item.title}</h3>
                  <p className={type.small}>
                    <Inline text={item.description} />
                  </p>
                  {item.link && (
                    <ArrowLink
                      href={item.link.href}
                      className="mt-auto pt-1 text-sm"
                    >
                      {item.link.label}
                    </ArrowLink>
                  )}
                </Plate>
              )
            })}
          </ul>
        </section>
      ))}
    </Section>
  )
}
