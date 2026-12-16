import { Button } from "@qdrant/design-system/components/ui/button"
import { Input } from "@qdrant/design-system/components/ui/input"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ASSETS } from "../lib/assets"
import { Logo } from "../lib/logo"
import { StatusLink } from "../lib/status-link"
import { WordmarkFade } from "../lib/wordmark-fade"
import { MonoImage } from "../lib/mono-image"
import { Plate } from "../lib/plate"
import { SocialIcon } from "../lib/social-icons"
import { PatternLayers } from "../patterns"
import { Section, type SectionProps } from "../lib/section"

// The social marks, as outline icons in Lucide's style (lib/social-icons.tsx). Their links are qdrant.tech's (read
// 2026-12-14): GitHub, LinkedIn, X and Discord from its footer, YouTube from the channel the site lists for Qdrant in
// its page data.
const social: { name: string; file: string; href?: string }[] = [
  { name: "GitHub", file: "github", href: "https://github.com/qdrant/qdrant" },
  { name: "LinkedIn", file: "linkedin", href: "https://qdrant.to/linkedin" },
  { name: "X", file: "x", href: "https://qdrant.to/twitter" },
  { name: "Discord", file: "discord", href: "https://qdrant.to/discord" },
  { name: "YouTube", file: "youtube", href: "https://www.youtube.com/channel/UC6ftm8PwH1RU_LM1jwG0LQA" },
]

// With a wordmark band, the socials are a Follow Us column after Company, their names only (design lead, 2026-12-10).
const followTitle = "Follow Us"

// The certifications, under a heading like the signup's (design lead, 2026-12-10; "Enterprise-grade security and
// compliance" the same day, and a short mono label, Compliance, before), 52px each, 24px apart.
const badgesLabel = "Compliance"
const badgesTitle = "Security and compliance"
const badges = [
  { name: "SOC 2", file: "soc-2" },
  { name: "GDPR", file: "gdpr" },
  { name: "HIPAA", file: "hipaa" },
  // heyData's Seal of Quality, Data Protection (design lead, 2026-12-10), built from gdpr.svg's heyData parts.
  { name: "heyData Seal of Quality, Data Protection", file: "heydata-seal" },
]

export type FooterProps = SectionProps & {
  // full: the home's footer, on every page (design lead, 2026-12-14): the brand and the link columns in one card, the
  // signup and the badges in cards under it, then the legal bar. minimal: the legal bar only, for landing pages.
  variant?: "full" | "minimal"
  // A wordmark band, on the Home drafts in Visuals. none (the default): no band, the legal bar right under the cards,
  // and the brand in the link columns: the logo first, before Product, with the social marks under it (the home, design
  // lead, 2026-12-14). With a band, a Follow Us column of the socials' names takes the brand's place, and the band sits
  // between the cards and the legal bar. dots: the LED wall. dust: the wordmark in the Planet ring's dust, still, parting
  // under the pointer (Home E, design lead, 2026-12-12). fade: the legal bar first, then the logo's wordmark in a faint
  // neutral gradient at the footer's bottom, cut by it (Home C, design lead, 2026-12-11).
  wordmark?: "dots" | "fade" | "dust" | "none"
  columns?: { title: string; links: Link[] }[]
  // The signup: its heading over the email field, no paragraph (design lead, 2026-12-05).
  newsletter?: { title: string }
  // Each link at its page; one without an href (Cookie Consent) is plain text here.
  legal?: { label: string; href?: string }[]
  copyright: string
  // The status page's link, after the copyright: Qdrant's live status beside the website's hexagon in the state's
  // color (lib/status-link.tsx), the hexagon pulsing very lightly every 6 seconds, with no box or line, like the legal
  // links (the homes, design lead, 2026-12-12; in a small box with the cards' line earlier that day).
  status?: { href: string }
}

// The site's footer (2026-11-21). It follows the page theme; the link columns stack two by two on phones.
export function Footer({
  variant = "full",
  wordmark = "none",
  columns = [],
  newsletter,
  legal = [],
  copyright,
  status,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: FooterProps) {
  const legalBar = (
    <div
      className={cn(
        "flex flex-col gap-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between",
        // 24px above and under it in the full footer (design lead, 2026-12-10); 32px in the minimal one
        variant === "full" ? "pt-6" : "pt-8"
      )}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p>{copyright}</p>
        {status && <StatusLink href={status.href} />}
      </div>
      <ul
        className={cn(
          "flex flex-wrap gap-y-2",
          variant === "full" ? "gap-x-8" : "gap-x-6"
        )}
      >
        {legal.map((item) => (
          <li key={item.label}>
            {item.href ? (
              <a href={item.href} className="hover:text-foreground">
                {item.label}
              </a>
            ) : (
              <span>{item.label}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )

  if (variant === "minimal") {
    return (
      <Section
        data-web-stars=""
        theme={theme}
        surface={surface}
        pattern={pattern}
        cardPattern={cardPattern}
        spacing="none"
        id={id}
        className={className}
        innerClassName="pb-8"
      >
        {legalBar}
      </Section>
    )
  }

  const brand = wordmark === "none"
  const cells = [
    ...columns.map((col) => ({
      title: col.title,
      items: col.links.map((link) => (
        <li key={link.label}>
          <a href={link.href} className="text-foreground/85 hover:text-foreground">
            {link.label}
          </a>
        </li>
      )),
    })),
    ...(brand
      ? []
      : [
          {
            title: followTitle,
            items: social.map((s) => (
              <li key={s.name}>
                <a href={s.href} className="text-foreground/85 hover:text-foreground">
                  {s.name}
                </a>
              </li>
            )),
          },
        ]),
  ]
  // The link columns' grid from xl. With the brand first, every column hugs its content, the logo's too, and the room
  // left is shared between them, so the columns spread from the card's left edge to its right one, at least 48px apart
  // (design lead, 2026-12-14). With a Follow Us column, four equal columns and a 128px one for it, the last, so a short
  // last column keeps room on its right (design lead, 2026-12-10). The cards under it in five equal columns, or the
  // same grid as the links.
  const linksGrid = brand
    ? "xl:grid-cols-[repeat(5,max-content)] xl:justify-between xl:gap-x-12"
    : "xl:grid-cols-[1fr_1fr_1fr_1fr_8rem] xl:gap-x-0"
  const cardsGrid = brand ? "xl:grid-cols-5" : "xl:grid-cols-[1fr_1fr_1fr_1fr_8rem]"
  // Each card a plate, 40px inside it on every side (design lead, 2026-12-14; 32px above and under, 40px at the sides,
  // on Home E, 2026-12-12).
  // On phones 24px inside, so two link columns keep room for their longest names (responsiveness check).
  const card = "rounded-xl p-6 sm:p-10"
  return (
    <Section
      data-web-stars=""
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="none"
      id={id}
      // A section like the others: its cards 64px under its top, so 128px under the section above. After a call to
      // action with a graphic, whose own 104px under its text holds that room (the home's), right at its top (design
      // lead, 2026-12-12). 24px under the legal bar; the faded wordmark ends the footer, cut by its bottom edge.
      className={cn(
        "web-footer pt-(--qd-layout-section-padding-max)",
        wordmark === "fade" ? "pb-0" : "pb-6",
        className
      )}
      innerClassName="flex flex-col"
    >
      {/* The brand and the link columns in one card across the container (design lead, 2026-12-12). At lg spread
          across the card with equal space between them, each at least 160px wide (wider when its links are); from xl
          the grid above. On phones two by two, the brand across the row. */}
      <Plate
        as="nav"
        aria-label="Footer"
        className={cn(card, "grid grid-cols-2 gap-x-6 gap-y-8 lg:flex lg:justify-between xl:grid", linksGrid)}
      >
        {/* The brand: the logo at the navbar's size, 28px tall (design lead, 2026-12-14), and the social marks 24px
            under it, in the text's muted color, as outline icons in Lucide's style (lib/social-icons.tsx; a trial,
            design lead, 2026-12-14), 20px like the site's Lucide icons, 16px apart. */}
        {brand && (
          <div className="col-span-2 flex flex-col gap-6 lg:min-w-40 xl:col-span-1">
            <Logo className="h-7 self-start" />
            <ul aria-label={followTitle} className="flex items-center gap-4 text-muted-foreground">
              {social.map((s) => (
                <li key={s.name}>
                  <a href={s.href} className="flex hover:text-foreground" aria-label={s.name}>
                    <SocialIcon name={s.file} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {cells.map((col) => (
          <div
            key={col.title}
            className={cn("flex flex-col gap-5 lg:min-w-40", brand ? "xl:min-w-0" : "xl:min-w-48 lg:last:min-w-32")}
          >
            <p className="font-medium text-foreground">{col.title}</p>
            {/* With the brand first, the links 24px apart (the home, design lead, 2026-12-14); 16px with a band. */}
            <ul className={cn("flex flex-col text-sm", brand ? "gap-6" : "gap-4")}>{col.items}</ul>
          </div>
        ))}
      </Plate>

      {/* The signup and the badges, each in its own card, the cards' gap under the links (design lead, 2026-12-12):
          side by side from lg, half the row each; from xl the signup across three of the five columns and the badges
          across two; on phones the badges under the signup. Each heading 20px above what it heads, as in the link
          columns. The badges 52px, as the Compliance tile's (design lead, 2026-12-12), 24px apart. */}
      {/* Side by side from lg: at md a half-width card was too narrow for the four badges (responsiveness check). */}
      <div className={cn("mt-(--web-card-gap) grid gap-(--web-card-gap) lg:grid-cols-2", cardsGrid)}>
        {newsletter && (
          <Plate as="form" className={cn(card, "flex flex-col gap-5 xl:col-span-3")}>
            <p className="font-medium text-foreground">{newsletter.title}</p>
            <div className="flex w-full max-w-md gap-2">
              <Input type="email" placeholder="Enter your email" aria-label="Email" />
              <Button type="submit" className="h-(--qd-ui-input-height)">
                Subscribe
              </Button>
            </div>
          </Plate>
        )}
        <Plate className={cn(card, "flex flex-col gap-5", newsletter ? "xl:col-span-2" : "lg:col-span-full")}>
          <p className="font-medium text-foreground">{badgesTitle}</p>
          {/* Below lg the badges 16px apart, and 44px on phones, so the four fit a half-width card at md and a phone's
              card (responsiveness check); they wrap rather than run past the card's edge. */}
          <ul aria-label={badgesLabel} className="flex flex-wrap items-center gap-3 text-muted-foreground sm:gap-4 lg:gap-6">
            {badges.map((b) => (
              <li key={b.name}>
                <MonoImage src={`${ASSETS}/badges/${b.file}.svg`} label={b.name} className="size-11 sm:size-13" />
              </li>
            ))}
          </ul>
        </Plate>
      </div>

      {/* The wordmark band: the Qdrant wordmark from the logo on a faint wall of square LEDs (dots) or in dust, in a band
          the frame's width, its height following its width (3.7 to 1, at most 320px), so the word keeps the same room
          above and below on every screen (design lead, 2026-12-11); over the legal bar. Faded, the logo's wordmark as
          wide as the frame less 32px on each side, 48px under the legal bar and set low, so the footer's bottom edge
          cuts its bottom 9% (lib/wordmark-fade.tsx; design lead, 2026-12-12). */}
      {wordmark === "fade" ? (
        <>
          <div className="pb-6">{legalBar}</div>
          <div className="pt-12">
            <div className="-mx-(--web-rail-gap) px-8">
              <div role="img" aria-label="Qdrant" className="relative aspect-[211.5/43.6] overflow-hidden">
                <WordmarkFade className="absolute inset-x-0 top-0 w-full" />
              </div>
            </div>
          </div>
        </>
      ) : brand ? (
        legalBar
      ) : (
        <>
          <div className="relative aspect-[37/10] max-h-80">
            <div className="absolute -inset-x-(--web-rail-gap) inset-y-0">
              <PatternLayers ids={wordmark === "dust" ? "wordmark-dust" : "wordmark-dots"} />
            </div>
          </div>
          {legalBar}
        </>
      )}
    </Section>
  )
}
