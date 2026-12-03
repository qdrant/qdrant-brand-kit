"use client"

import { cn } from "@qdrant/design-system/lib/utils"

import type { Tone } from "./tone"
import { tabClass, tabListClass } from "./tabs"
import { useTabRow } from "./use-tab-row"

// A product, as the changelog and the roadmap tell them apart (2026-12-02): its name, a line for the tab's tooltip, and
// the color family of its dot.
export type ProductOption = {
  id: string
  label: string
  title?: string
  tone: Tone
}

// The dot's color, by tone (classes Tailwind can see).
const dots: Record<Tone, string> = {
  indigo: "bg-(--web-tone-indigo-fg)",
  teal: "bg-(--web-tone-teal-fg)",
  blue: "bg-(--web-tone-blue-fg)",
  purple: "bg-(--web-tone-purple-fg)",
  cyan: "bg-(--web-tone-cyan-fg)",
  green: "bg-(--web-tone-green-fg)",
  orange: "bg-(--web-tone-orange-fg)",
  pink: "bg-(--web-tone-pink-fg)",
}

export function ProductDot({
  tone,
  className,
}: {
  tone: Tone
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-full", dots[tone], className)}
    />
  )
}

// A product's tag on an entry or a card: its dot and its name.
export function ProductTag({ product }: { product: ProductOption }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-foreground">
      <ProductDot tone={product.tone} />
      {product.label}
    </span>
  )
}

// A row of filter tabs, one chosen at a time, each with its count in mono and, for products, its dot: the website's one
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
    tone?: Tone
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
          {o.tone && <ProductDot tone={o.tone} />}
          {o.label}
          <span className="font-mono text-xs">{o.count}</span>
        </button>
      ))}
    </div>
  )
}
