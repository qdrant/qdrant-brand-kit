import { Section } from "../lib/section"

// About's photo strip (design lead, 2026-12-09): the site's 18 team photos between the figures and the leadership, in
// one row that drifts slowly sideways like the logo marquee (web.css .web-marquee), faded at both ends, still on hover
// and for reduced motion. The photos are 900 by 541 on qdrant.tech, here 224px tall with the plates' corners. They
// carry no information of their own (the site's alt text is "Team logo"), so they're decorative: empty alt text, and
// the repeat that closes the loop is hidden from screen readers.
export function PhotoStrip({ photos }: { photos: string[] }) {
  return (
    <Section spacing="compact">
      <div className="web-marquee web-bleed overflow-hidden">
        <ul className="web-marquee-track flex w-max gap-4 pr-4 [animation-duration:240s]">
          {[...photos, ...photos].map((src, i) => (
            <li key={`${src}-${i}`} aria-hidden={i >= photos.length || undefined} className="shrink-0">
              <img
                src={src}
                alt=""
                width={900}
                height={541}
                loading="lazy"
                decoding="async"
                className="block h-56 w-auto rounded-xl object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
