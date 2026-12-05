import type { FormSpec } from "../content/conversion"
import { Inline } from "../lib/inline"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { IconTile, toneAt } from "../lib/tone"
import { heading, type } from "../lib/type"
import { SiteForm } from "./contact"

export type SignupFormProps = SectionProps & {
  // application: benefits down a vertical line, each icon's tile on it, beside the form (plates until 2026-12-05).
  // waitlist: numbered reasons on hairlines beside the form.
  layout?: "application" | "waitlist"
  header: HeaderProps
  benefitsTitle?: string
  benefitsDescription?: string
  // Optional (2026-11-26): without benefits, the heading takes the left column beside the form, as on the Serverless
  // page, where the reasons to join are the section above.
  benefits?: { title: string; text?: string; icon?: string }[]
  // A closing line under the benefits.
  aside?: string
  form: FormSpec
}

// An application or a waitlist (2026-11-21): what joining gets you on the left, the site's form on the right. The
// form isn't wired: a page connects it.
export function SignupForm({ layout = "application", header, benefitsTitle, benefitsDescription, benefits = [], aside, form, theme, surface, pattern, cardPattern, id, className }: SignupFormProps) {
  if (!benefits.length && !benefitsTitle && !benefitsDescription && !aside) {
    return (
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} className="lg:sticky lg:top-24" />
        <SiteForm form={form} />
      </Section>
    )
  }
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      <SectionHeader kicker={header.kicker} title={header.title} description={header.description} />
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--web-split-gap)">
        <div className="flex flex-col gap-6">
          {(benefitsTitle || benefitsDescription) && (
            <div className="flex flex-col gap-2">
              {benefitsTitle && <h3 className={heading.card}>{benefitsTitle}</h3>}
              {benefitsDescription && <p className={type.body}>{benefitsDescription}</p>}
            </div>
          )}
          {layout === "application" ? (
            // The benefits down a vertical line, each icon's tile on it, instead of a plate each, so they don't
            // compete with the form's plate (design lead, 2026-12-05). Drawn like the steps' list: the line half a
            // tile (20px) in, each tile centered on it and 8px clear of it, the text 24px to its right with its first
            // line level with the tile's middle, and 40px from one benefit to the next.
            <ul className="ml-5 flex flex-col border-l border-(--web-line)">
              {benefits.map((b, i) => (
                <li key={b.title} className="relative flex min-h-20 flex-col gap-1 pt-2 pb-10 pl-11 last:min-h-10 last:pb-0">
                  {b.icon && <IconTile name={b.icon} tone={toneAt(i)} className="web-tile-clear absolute top-0 -left-[20.5px]" />}
                  <h4 className={heading.card}>{b.title}</h4>
                  {b.text && (
                    <p className={type.small}>
                      <Inline text={b.text} />
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <ol className="flex flex-col border-t border-(--web-line)">
              {benefits.map((b, i) => (
                <li key={b.title} className="flex gap-5 border-b border-(--web-line) py-6">
                  <span className="font-mono text-sm text-(--web-indigo-text)">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex flex-col gap-1">
                    <h4 className={heading.card}>{b.title}</h4>
                    {b.text && (
                      <p className={type.small}>
                        <Inline text={b.text} />
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
          {aside && <p className={type.small}>{aside}</p>}
        </div>
        <SiteForm form={form} />
      </div>
    </Section>
  )
}
