// The Qdrant wordmark as a faint fill: the logo file itself (brand-assets/logo/qdrant-logo-white.svg) as a mask, sized
// so the wordmark fills the element and the brandmark falls outside it, never redrawn; inside the letters a very subtle
// neutral, the text color from nothing at the word's top to 8% at its bottom, with no outline (Home C's footer, design
// lead, 2026-12-11; darker on 2026-12-12, 14% before; in indigo, and outlined in the rails' line, earlier that day).
const LOGO = "/repo/brand-assets/logo/qdrant-logo-white.svg"
// The wordmark's box in the logo's 300 by 80: x 88.5 to 300, y 16 to 64.
const BOX = { w: 211.5, h: 48 }
const SIZE = `${(300 / BOX.w) * 100}% ${(80 / BOX.h) * 100}%`

export function WordmarkFade({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        aspectRatio: `${BOX.w} / ${BOX.h}`,
        background:
          "linear-gradient(to bottom, transparent, color-mix(in oklab, var(--foreground) 8%, transparent))",
        maskImage: `url(${LOGO})`,
        WebkitMaskImage: `url(${LOGO})`,
        maskSize: SIZE,
        WebkitMaskSize: SIZE,
        maskPosition: "right center",
        WebkitMaskPosition: "right center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  )
}
