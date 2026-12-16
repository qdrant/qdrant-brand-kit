// A team photo from qdrant.tech beside a passage of a story (About), at its own proportions, as wide as the row
// allows. In visuals/ with the website's other pictures, out of the page file (the review, 2026-12-09).
// crop: rows to cut from the photo's top and bottom, in its own pixels: some of qdrant.tech's files have a light line
// along an edge (design lead, 2026-12-15). Two pixels for a one-pixel line, since scaling blends it into the next row.
export function TeamPhoto({
  src,
  alt,
  width,
  height,
  crop = {},
  priority = false,
}: {
  src: string
  alt: string
  width: number
  height: number
  crop?: { top?: number; bottom?: number }
  // The first photo, in the first screen: loaded at once and first, not lazily (2026-12-15).
  priority?: boolean
}) {
  const top = crop.top ?? 0
  const bottom = crop.bottom ?? 0
  return (
    <div className="w-[34rem] max-w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height - top - bottom}` }}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        // A vertical margin in % is a share of the width, so the photo moves up by its top rows at any size.
        className="block h-auto w-full max-w-none"
        style={{ marginTop: `${(-top / width) * 100}%` }}
      />
    </div>
  )
}
