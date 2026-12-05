import { cn } from "@qdrant/design-system/lib/utils"

import type { FormSpec } from "../content/conversion"
import { Inline } from "../lib/inline"
import { Section, type SectionProps } from "../lib/section"
import { SectionHeader } from "../lib/section-header"
import type { HeaderProps } from "../lib/section-props"
import { IconTile, toneAt } from "../lib/tone"
import { heading, type } from "../lib/type"
import { SiteForm } from "./contact"

export type SignupFormProps = SectionProps & {
  // application: benefits on hairlines, each with its icon's tile, beside the form (plates until 2026-12-05).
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
      <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--qd-spacing-96)">
        <SectionHeader kicker={header.kicker} title={header.title} description={header.description} className="lg:sticky lg:top-24" />
        <SiteForm form={form} />
      </Section>
    )
  }
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} id={id} className={className} innerClassName="flex flex-col gap-(--qd-layout-heading-to-content-min) lg:gap-(--qd-layout-heading-to-content-max)">
      <SectionHeader kicker={header.kicker} title={header.title} description={header.description} />
      {/* The form 96px from the content beside it (here and without benefits), wider than the website's 64px between blocks side by side, so the form
          stands apart from them (design lead, 2026-12-05). */}
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-(--qd-spacing-96)">
        <div className="flex flex-col gap-6">
          {(benefitsTitle || benefitsDescription) && (
            <div className="flex flex-col gap-2">
              {benefitsTitle && <h3 className={heading.card}>{benefitsTitle}</h3>}
              {benefitsDescription && <p className={type.body}>{benefitsDescription}</p>}
            </div>
          )}
          {layout === "application" ? (
            // The benefits on hairlines, like the waitlist's reasons, each icon's tile where the waitlist has its number,
            // instead of a plate each, so they don't compete with the form's plate (design lead, 2026-12-05; a vertical
            // line earlier that day). The title's first line is level with the tile's middle.
            <ul className="flex flex-col border-t border-(--web-line)">
              {benefits.map((b, i) => (
                <li key={b.title} className="flex gap-5 border-b border-(--web-line) py-6">
                  {b.icon && <IconTile name={b.icon} tone={toneAt(i)} className="shrink-0" />}
                  <div className="flex flex-col gap-1 pt-1">
                    <h4 className={heading.card}>{b.title}</h4>
                    {b.text && (
                      <p className={type.small}>
                        <Inline text={b.text} />
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <ol className="flex flex-col border-t border-(--web-line)">
              {benefits.map((b, i) => (
                <li key={b.title} className="flex gap-5 border-b border-(--web-line) py-6">
                  {/* The number centered on the title's first line: its box takes the title's size, so 1lh is the
                      title's line (design lead, 2026-12-05). */}
                  <span aria-hidden className={cn(heading.card, "flex h-[1lh] shrink-0 items-center")}>
                    <span className="font-mono text-sm leading-none text-(--web-indigo-text) tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  </span>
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
