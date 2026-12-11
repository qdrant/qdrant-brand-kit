// A team photo from qdrant.tech beside a passage of a story (About), at its own proportions, as wide as the row
// allows. In visuals/ with the website's other pictures, out of the page file (the review, 2026-12-09).
export function TeamPhoto({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className="block h-auto w-[34rem] max-w-full"
    />
  )
}
