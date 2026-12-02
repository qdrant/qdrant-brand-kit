import { brands, type BrandName } from "./kit/brands"

// A brandmark in HTML, for diagrams drawn in HTML and for pages that list the collection: the same exact paths as the
// canvas, one color (currentColor; Qdrant's is amaranth through --qd-diagram-accent or the page's own accent variable,
// set with className). See kit/brands.ts for the collection's rules.
export function BrandMark({
  name,
  size = 14,
  className,
  title,
}: {
  name: BrandName
  size?: number
  className?: string
  // A name for screen readers; without it the mark is decorative (the label next to it says what it is).
  title?: string
}) {
  const b = brands[name]
  const k = size / Math.max(b.box[0], b.box[1])
  return (
    <svg
      viewBox={`${b.origin?.[0] ?? 0} ${b.origin?.[1] ?? 0} ${b.box[0]} ${b.box[1]}`}
      width={b.box[0] * k}
      height={b.box[1] * k}
      fill="currentColor"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {b.paths.map((path, i) => (
        <path key={i} d={path.d} fillRule={path.rule} />
      ))}
    </svg>
  )
}
