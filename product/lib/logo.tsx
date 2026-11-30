import { cn } from "@qdrant/design-system/lib/utils"

// The Qdrant logo in the products' side menus, from brand-assets/logo: the dark-background version on dark and the
// light one on light. Never redraw or recolor it, and never show it under 24px tall (brand-assets/logo).
export function Logo({ className }: { className?: string }) {
  return (
    <span data-product-logo className={cn("inline-flex", className)}>
      <img
        src="/repo/brand-assets/logo/qdrant-logo-dark.svg"
        alt="Qdrant"
        width={135}
        height={36}
        className="h-full w-auto light:hidden"
      />
      <img
        src="/repo/brand-assets/logo/qdrant-logo-light.svg"
        alt="Qdrant"
        width={135}
        height={36}
        className="hidden h-full w-auto light:block"
      />
    </span>
  )
}
