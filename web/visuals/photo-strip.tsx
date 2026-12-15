import { Section } from "../lib/section"

// About's photo strip (design lead, 2026-12-09): the site's 18 team photos between the figures and the leadership, in
// one row that drifts slowly sideways like the logo marquee (web.css .web-marquee), faded at both ends, still on hover
// and for reduced motion. The photos are 900 by 541 on qdrant.tech, here 224px tall with the plates' corners. They
// carry no information of their own (the site's alt text is "Team logo"), so they're decorative: empty alt text, and
// the repeat that closes the loop is hidden from screen readers. Two rows are cropped from each photo's top and bottom:
// many of the files have a light or gray line along an edge (design lead, 2026-12-15).
const CROP = 2
export function PhotoStrip({ photos }: { photos: string[] }) {
  return (
    <Section spacing="compact">
      <div className="web-marquee web-bleed overflow-hidden">
        <ul className="web-marquee-track flex w-max gap-4 pr-4 [animation-duration:240s]">
          {[...photos, ...photos].map((src, i) => (
            <li
              key={`${src}-${i}`}
              aria-hidden={i >= photos.length || undefined}
              className="h-56 shrink-0 overflow-hidden rounded-xl"
              style={{ aspectRatio: `900 / ${541 - 2 * CROP}` }}
            >
              <img
                src={src}
                alt=""
                width={900}
                height={541}
                loading="lazy"
                decoding="async"
                // A vertical margin in % is a share of the width, so the photo moves up by its top rows at any size.
                className="block h-auto w-full max-w-none"
                style={{ marginTop: `${(-CROP / 900) * 100}%` }}
              />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
