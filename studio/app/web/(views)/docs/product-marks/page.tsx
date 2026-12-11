import { DocsSidebar } from "@/components/web/docs-sidebar"
import { ProductMarksGrid } from "@/components/web/product-marks"

export const metadata = { title: "Product marks · Web · Qdrant Studio" }

// The product marks of the Products menu in each style they're being explored in (design lead, 2026-11-24): every mark
// large, then at the menu's size. From web/lib/hex-icon.tsx; the menu takes one with the navbar's markStyle.
export default function ProductMarks() {
  return (
    <div className="flex min-h-0 flex-1">
      <DocsSidebar current="product-marks" />

      <div data-web data-context="marketing" className="flex min-w-0 flex-1 flex-col gap-12 bg-background p-8 text-foreground">
        <ProductMarksGrid />
      </div>
    </div>
  )
}
