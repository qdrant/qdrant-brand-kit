"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import { Node } from "./node"
import type { Tone } from "./tone"
import { tabClass, tabListClass } from "./tabs"
import { useTabRow } from "./use-tab-row"

// A product, as the changelog and the roadmap tell them apart (2026-12-02): its name, a line for the tab's tooltip and
// its color, shown as the website's hexagon (design lead, 2026-12-05; a colored dot, then a Lucide icon, earlier that
// day): Qdrant in amaranth, the brand's own product, Qdrant Cloud in indigo, Qdrant Private Cloud in purple.
export type ProductTone = Tone | "amaranth"

export type ProductOption = {
  id: string
  label: string
  title?: string
  tone: ProductTone
}

// A product's color as a CSS value, for its hexagon and its changelog nodes: its tone's solid step (styles/web.css,
// where amaranth is a tone only for this).
export const productColor = (tone: ProductTone) => `var(--web-tone-${tone}-fg)`

// A product's mark: the website's hexagon (lib/node.tsx) filled in its color.
export function ProductMark({ tone }: { tone: ProductTone }) {
  return <Node color={productColor(tone)} />
}

// A product's tag on an entry or a card: a pill in its color, like qdrant.tech's (design lead, 2026-12-05), on the icon
// tiles' material (.web-tone-tag): the family's quiet tint, its quiet 1px edge and the soft light from the bottom, the
// name in its text step (AA), after its hexagon. `bare` leaves the hexagon out where a node in the product's color
// already sits beside the tag, like a changelog entry's.
export function ProductTag({ product, bare }: { product: ProductOption; bare?: boolean }) {
  return (
    <span className={cn("web-tone-tag inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-0.5 text-sm font-medium", `web-tone-${product.tone}`)}>
      {!bare && <ProductMark tone={product.tone} />}
      {product.label}
    </span>
  )
}

// A row of filter tabs, one chosen at a time, each with its count in mono and, for products, its hexagon: the website's one
// tab pill (lib/tabs.ts) in a tray. `label` names the group for screen readers.
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string
  options: {
    id: T
    label: string
    title?: string
    count: number
    tone?: ProductTone
  }[]
  value: T
  onChange: (id: T) => void
  className?: string
}) {
  const tabRow = useTabRow()
  return (
    <div
      role="group"
      aria-label={label}
      ref={tabRow}
      className={cn(tabListClass, className)}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          title={o.title}
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={tabClass(o.id === value, "inline-flex items-center gap-2")}
        >
          {o.tone && <ProductMark tone={o.tone} />}
          {o.label}
          <span className="font-mono text-xs">{o.count}</span>
        </button>
      ))}
    </div>
  )
}
