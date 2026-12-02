import { cn } from "@qdrant/design-system/lib/utils"

// The Qdrant logo in the products' menus, from brand-assets/logo: the dark-background version on dark and the light
// one on light. Never redraw or recolor it. It always shows, at the product's own size (`height`, 24px in the
// Console's menu), and scales with the app like the rest of the screen, so it keeps its proportion in a window or an
// inset (design lead, 2026-11-30).
export function Logo({
  height,
  className,
}: {
  height: number
  className?: string
}) {
  return (
    <span
      data-product-logo
      className={cn("inline-flex shrink-0", className)}
      style={{ height }}
    >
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
