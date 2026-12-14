import { Button } from "@qdrant/design-system/components/ui/button"
import { Input } from "@qdrant/design-system/components/ui/input"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Link } from "../content/site"
import { ASSETS } from "../lib/assets"
import { Logo } from "../lib/logo"
import { StatusLink } from "../lib/status-link"
import { WordmarkFade } from "../lib/wordmark-fade"
import { MonoImage } from "../lib/mono-image"
import { SocialIcon } from "../lib/social-icons"
import { PatternLayers } from "../patterns"
import { Section, type SectionProps } from "../lib/section"
import { type } from "../lib/type"

// The social marks in web/assets, each in its own proportions, drawn in the text color. Their links are qdrant.tech's
// (read 2026-12-14): GitHub, LinkedIn, X and Discord from its footer, YouTube from the channel the site lists for
// Qdrant in its page data.
const social: {
  name: string
  file: string
  href?: string
  className: string
}[] = [
  {
    name: "GitHub",
    file: "github",
    href: "https://github.com/qdrant/qdrant",
    className: "h-[19.5px] w-5",
  },
  {
    name: "LinkedIn",
    file: "linkedin",
    href: "https://qdrant.to/linkedin",
    className: "size-[18.75px]",
  },
  {
    name: "X",
    file: "x",
    href: "https://qdrant.to/twitter",
    className: "h-[17.5px] w-[19.3px]",
  },
  { name: "Discord", file: "discord", href: "https://qdrant.to/discord", className: "size-5" },
  {
    name: "YouTube",
    file: "youtube",
    href: "https://www.youtube.com/channel/UC6ftm8PwH1RU_LM1jwG0LQA",
    className: "h-[14.2px] w-5",
  },
]

// The ruled footer's socials: a Follow Us column after Company, their names only, no marks (design lead,
// 2026-12-10). Their marks, in a cell after the badges, are hidden for now (the same day).
const followTitle = "Follow Us"
const SHOW_SOCIAL_MARKS: boolean = false
// The ruled footer's vertical lines. Its rails, the outer ones, are on, like every section's (design lead, 2026-12-10;
// off earlier the same day to see the footer with only its horizontal lines). The dividers between the bottom cells
// stay off.
const RULED_RAILS: boolean = true
const RULED_DIVIDERS: boolean = false

// The certifications, under a short mono label (design lead, 2026-12-05). In the ruled footer, under a heading like
// the signup's instead (design lead, 2026-12-10; "Enterprise-grade security and compliance" the same day), 48px each (56px earlier that day), 24px apart.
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
  // full: the brand block, link columns, newsletter, badges and the legal bar. minimal: the legal bar only, for
  // landing pages. ruled: tried on Home A (design lead, 2026-12-10): no brand block; the link columns and a Follow Us
  // column of the social marks with their names, split by vertical lines; QDRANT in code characters in a band under
  // them; then the badges, newsletter and legal bar; every horizontal line across the whole screen.
  variant?: "full" | "minimal" | "ruled"
  // The ruled footer's wordmark band. dots: the LED wall, under the signup row and over the legal bar. fade: the legal
  // bar first, then the logo's wordmark in a faint neutral gradient at the footer's bottom, cut by it (Home C, design
  // lead, 2026-12-11; in frosted glass over the haze, then outlined in the rails' line, earlier that day).
  // dust: the same band with the wordmark in the Planet ring's dust, still, parting under the pointer (Home E, design
  // lead, 2026-12-12). none: no band, the legal bar right under the signup row, and the brand back in the link columns:
  // the logo first, before Product, with the social marks under it, in place of the Follow Us column (the home,
  // design lead, 2026-12-14).
  wordmark?: "dots" | "fade" | "dust" | "none"
  tagline?: string
  columns?: { title: string; links: Link[] }[]
  // The signup: its heading over the email field, no paragraph (design lead, 2026-12-05).
  newsletter?: { title: string }
  legal?: string[]
  copyright: string
  // The status page's link, after the copyright: Qdrant's live status beside the website's hexagon in the state's
  // color (lib/status-link.tsx), the hexagon pulsing very lightly every 6 seconds, with no box or line, like the legal
  // links (the homes, design lead, 2026-12-12; in a small box with the cards' line earlier that day).
  status?: { href: string }
}

// The site's footer (2026-11-21). It follows the page theme; the link columns stack two by two on phones.
export function Footer({
  variant = "full",
  wordmark = "dots",
  tagline,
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
        // 24px above in the ruled footer, and 24px under it (design lead, 2026-12-10); 32px in the others
        variant === "ruled" ? "pt-6" : "pt-8"
      )}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p>{copyright}</p>
        {status && <StatusLink href={status.href} />}
      </div>
      <ul
        className={cn(
          "flex flex-wrap gap-y-2",
          variant === "ruled" ? "gap-x-8" : "gap-x-6"
        )}
      >
        {legal.map((item) => (
          <li key={item}>
            <a className="hover:text-foreground">{item}</a>
          </li>
        ))}
      </ul>
    </div>
  )

  // A horizontal line across the whole screen, at the top of its (relative) parent.
  const fullRule = (className?: string) => (
    <div
      aria-hidden
      className={cn(
        "web-footer-rule pointer-events-none absolute top-0 left-1/2 h-px w-screen -translate-x-1/2 bg-(--web-line)",
        className
      )}
    />
  )

  if (variant === "ruled") {
    const brand = wordmark === "none"
    const cells = [
      ...columns.map((col) => ({
        title: col.title,
        items: col.links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className="text-foreground/85 hover:text-foreground"
            >
              {link.label}
            </a>
          </li>
        )),
      })),
      ...(brand ? [] : [{
        title: followTitle,
        items: social.map((s) => (
          <li key={s.name}>
            <a
              href={s.href}
              className="text-foreground/85 hover:text-foreground"
            >
              {s.name}
            </a>
          </li>
        )),
      }]),
    ]
    // The grid the link columns and the signup row share from xl: four equal columns and a 128px one for Follow Us.
    // With the brand first, every column hugs its content, the logo's too, and the room left is shared between them, so
    // the columns spread from the left edge to the right one, at least 48px apart (about 95px in the 1200px container;
    // design lead, 2026-12-14: the logo's column taking the rest, with the links 80px apart, and five equal columns,
    // with empty room right of Company, before that day); the signup row under it in five equal columns.
    const linksGrid = brand ? "xl:grid-cols-[repeat(5,max-content)] xl:justify-between xl:gap-x-12" : "xl:grid-cols-[1fr_1fr_1fr_1fr_8rem] xl:gap-x-0"
    const xlGrid = brand ? "xl:grid-cols-5" : "xl:grid-cols-[1fr_1fr_1fr_1fr_8rem]"
    return (
      <Section
        theme={theme}
        surface={surface}
        pattern={pattern}
        cardPattern={cardPattern}
        spacing="none"
        id={id}
        // With its rails off, the footer keeps the line at its top, the section seam across the screen, without the
        // nodes (design lead, 2026-12-10).
        // The faded wordmark ends the footer, cut by its bottom edge.
        className={cn(wordmark === "fade" ? "pb-0" : "pb-6", !RULED_RAILS && "web-seam", className)}
        innerClassName="flex flex-col"
        lines={RULED_RAILS}
      >
        {/* The columns with no lines between them (design lead, 2026-12-10; a vertical line between each two before
            it, the same day). At lg spread across the container with equal space between them, each at least 160px
            wide (wider when its links are). From xl a grid of four equal columns and a 128px one for Follow Us, the
            last, so it sits closer to the edge and a short last column keeps room on its right; the signup row under
            it shares the grid (design lead, 2026-12-10). 80px above and 56px under (56px above and 48px before that, the
            same day). On phones two by two. */}
        <nav
          aria-label="Footer"
          className={cn("web-footer-links grid grid-cols-2 gap-x-6 gap-y-8 pt-20 pb-14 lg:flex lg:justify-between xl:grid", linksGrid)}
        >
          {/* The brand (wordmark "none"): the logo at the navbar's size, 28px tall (design lead, 2026-12-14; 32px, the
              full footer's, before), and the social marks 24px under it, in the text's muted color, the whole row on
              phones. The social marks as outline icons in Lucide's style (lib/social-icons.tsx; a trial, design lead,
              2026-12-14), 20px like the site's Lucide icons, 16px apart. */}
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
              {/* With the brand first, the links 24px apart (the home, design lead, 2026-12-14; 16px before, as the
                  other footers keep). */}
              <ul className={cn("flex flex-col text-sm", brand ? "gap-6" : "gap-4")}>{col.items}</ul>
            </div>
          ))}
        </nav>

        {/* The signup first, then the badges under their heading, with no other labels (design lead, 2026-12-10).
            From xl (1280px) the row has the link columns' grid: four equal columns and a 128px one, the signup across
            the first three and the badges from the fourth, so they start where Company does (design lead,
            2026-12-10; at the container's right edge, where the legal links start, and with equal space between three
            groups, before that day). From md (768px) to xl, the signup and the badges side by side, half the row each; on phones the badges under the
            signup, with a line between them across the screen (design lead, 2026-12-11; below xl the badges went under the
            signup, their line stopping three quarters across, before). The badges 52px, as the Compliance tile's
            (design lead, 2026-12-12; 48px, then 56px, before), 24px apart. Each heading 20px above what it heads, as in the link columns. 56px above and under, like the link columns (40px before; design lead, 2026-12-10). */}
        <div>
          <div className={cn("web-footer-signup relative -mx-(--web-rail-gap) grid md:grid-cols-2 xl:mx-0", xlGrid)}>
            {fullRule()}
            {newsletter && (
              <form className="web-footer-cell relative flex flex-col gap-5 px-(--web-rail-gap) py-14 xl:col-span-3 xl:px-0">
                <p className="font-medium text-foreground">
                  {newsletter.title}
                </p>
                <div className="flex w-full max-w-md gap-2">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    aria-label="Email"
                  />
                  {/* In the accent, amaranth (design lead, 2026-12-10; secondary before). */}
                  <Button type="submit" className="h-(--qd-ui-input-height)">
                    Subscribe
                  </Button>
                </div>
              </form>
            )}
            <div
              className={cn(
                "web-footer-cell relative flex flex-col gap-5 border-(--web-line) px-(--web-rail-gap) py-14 xl:col-span-2 xl:px-0",
                RULED_DIVIDERS && "xl:border-l"
              )}
            >
              {fullRule("md:hidden")}
              <p className="font-medium text-foreground">{badgesTitle}</p>
              <ul
                aria-label={badgesLabel}
                className="flex items-center gap-6 text-muted-foreground"
              >
                {badges.map((b) => (
                  <li key={b.name}>
                    <MonoImage
                      src={`${ASSETS}/badges/${b.file}.svg`}
                      label={b.name}
                      className="size-13"
                    />
                  </li>
                ))}
              </ul>
            </div>
            {SHOW_SOCIAL_MARKS && (
              <div
                className={cn(
                  "relative flex items-end border-(--web-line) px-(--web-rail-gap) py-14 xl:justify-self-end xl:px-0",
                  RULED_DIVIDERS && "md:border-l"
                )}
              >
                {fullRule("md:hidden")}
                <ul
                  aria-label={followTitle}
                  className="flex h-(--qd-ui-input-height) items-center gap-6 text-muted-foreground"
                >
                  {social.map((s) => (
                    <li key={s.name}>
                      <a
                        href={s.href}
                        className="flex size-5 items-center justify-center hover:text-foreground"
                        aria-label={s.name}
                      >
                        <MonoImage
                          src={`${ASSETS}/social/${s.file}.svg`}
                          label={s.name}
                          className={s.className}
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {/* The Qdrant wordmark from the logo on a faint wall of square LEDs, dimly lit in larger ones, a few blinking,
              with a wave every 8 seconds, and the pointer, lighting it white and leaving an indigo trace (other LED walls, a dot grid, Wordmark letters, Hex word and Terminal, code
              before it, 2026-12-10), in a band between the rails, not past them, its height following its width (3.7 to 1, at most 320px), so the
              word, which scales with the width, keeps the same room above and below on every screen (design lead,
              2026-12-11; 320px at every width before, mostly empty on phones); under the signup row and over the legal bar
              (design lead, 2026-12-10; between the links and the signup row before). */}
          {wordmark === "fade" ? (
            <>
              <div className="relative pb-6">
                {fullRule()}
                {legalBar}
              </div>
              {/* The logo's wordmark, as wide as the LED wall's (32px clear of the rails' outer edge), 48px under
                  the legal bar's line and set low, so the footer's bottom edge cuts its bottom 9%, the footer as tall
                  as before (design lead, 2026-12-12: 16px higher; 64px under the line and 15% cut before): a very subtle
                  neutral gradient inside the letters, 0% at the top to 8% at the bottom, with no outline and no haze (lib/wordmark-fade.tsx,
                  from the logo file; Home C, design lead, 2026-12-11; in frosted glass over the haze, centered in the
                  band, then outlined in the rails' line, earlier that day). */}
              <div className="relative pt-12">
                {fullRule()}
                <div className="-mx-(--web-rail-gap) px-8">
                  <div
                    role="img"
                    aria-label="Qdrant"
                    className="relative aspect-[211.5/43.6] overflow-hidden"
                  >
                    <WordmarkFade className="absolute inset-x-0 top-0 w-full" />
                  </div>
                </div>
              </div>
            </>
          ) : brand ? (
            <div className="relative">
              {fullRule()}
              {legalBar}
            </div>
          ) : (
            <>
              <div className="relative aspect-[37/10] max-h-80">
                {fullRule()}
                <div className="absolute -inset-x-(--web-rail-gap) inset-y-0">
                  <PatternLayers ids={wordmark === "dust" ? "wordmark-dust" : "wordmark-dots"} />
                </div>
              </div>
              <div className="relative">
                {fullRule()}
                {legalBar}
              </div>
            </>
          )}
        </div>
      </Section>
    )
  }

  if (variant === "minimal") {
    return (
      <Section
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

  return (
    <Section
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="compact"
      id={id}
      className={cn("pb-8 lg:pb-8", className)}
      innerClassName="flex flex-col gap-12"
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-6">
          <Logo className="h-8" />
          {tagline && <p className={type.body}>{tagline}</p>}
          <ul className="flex items-center gap-4 text-muted-foreground">
            {social.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  className="flex hover:text-foreground"
                  aria-label={s.name}
                >
                  <MonoImage
                    src={`${ASSETS}/social/${s.file}.svg`}
                    label={s.name}
                    className={s.className}
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-8 md:grid-cols-4"
        >
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                {col.title}
              </p>
              <ul className="flex flex-col gap-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-foreground/85 hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* The badges and the newsletter, minimal (design lead, 2026-12-05): no card, two halves split by a hairline at
          the container's very center that runs from the line above to the legal bar's; the badges on the left, the
          newsletter on the right. */}
      <div>
        <div className="web-rule web-bleed grid lg:grid-cols-2">
          <div className="flex flex-col gap-4 py-10 lg:pr-(--web-rail-gap)">
            <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
              {badgesLabel}
            </p>
            <ul className="flex items-center gap-6 text-muted-foreground">
              {badges.map((b) => (
                <li key={b.name}>
                  <MonoImage
                    src={`${ASSETS}/badges/${b.file}.svg`}
                    label={b.name}
                    className="size-13"
                  />
                </li>
              ))}
            </ul>
          </div>
          {newsletter && (
            <form className="-mx-(--web-rail-gap) flex flex-col gap-4 border-t border-(--web-line) px-(--web-rail-gap) py-10 lg:mx-0 lg:border-t-0 lg:border-l lg:pr-0">
              <p className="font-medium text-foreground">{newsletter.title}</p>
              <div className="flex max-w-md gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  aria-label="Email"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  className="h-(--qd-ui-input-height)"
                >
                  Subscribe
                </Button>
              </div>
            </form>
          )}
        </div>
        <div className="web-rule web-bleed">{legalBar}</div>
      </div>
    </Section>
  )
}
