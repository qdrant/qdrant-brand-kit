"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import { Icon } from "./icon"
import type { Tone } from "./tone"
import { tabClass, tabListClass } from "./tabs"
import { useTabRow } from "./use-tab-row"

// A product, as the changelog and the roadmap tell them apart (2026-12-02): its name, a line for the tab's tooltip, its
// Lucide icon and its color (design lead, 2026-12-05; a colored dot until then): Qdrant in amaranth, the brand's own
// product, Qdrant Cloud in indigo, Qdrant Private Cloud in purple.
export type ProductTone = Tone | "amaranth"

export type ProductOption = {
  id: string
  label: string
  title?: string
  icon: string
  tone: ProductTone
}

// A product's color as a CSS value, for its icon and its changelog nodes (styles/web.css: the tones, and
// --web-product-amaranth for Qdrant).
export const productColor = (tone: ProductTone) => (tone === "amaranth" ? "var(--web-product-amaranth)" : `var(--web-tone-${tone}-fg)`)

// A product's icon in its color.
export function ProductIcon({ product, className }: { product: Pick<ProductOption, "icon" | "tone">; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex shrink-0", className)} style={{ color: productColor(product.tone) }}>
      <Icon name={product.icon} className="size-4" />
    </span>
  )
}

// A product's tag on an entry or a card: its icon and its name.
export function ProductTag({ product }: { product: ProductOption }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-foreground">
      <ProductIcon product={product} />
      {product.label}
    </span>
  )
}

// A row of filter tabs, one chosen at a time, each with its count in mono and, for products, its icon: the website's one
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
    icon?: string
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
          {o.icon && o.tone && <ProductIcon product={{ icon: o.icon, tone: o.tone }} />}
          {o.label}
          <span className="font-mono text-xs">{o.count}</span>
        </button>
      ))}
    </div>
  )
}
