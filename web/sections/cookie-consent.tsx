"use client"

import * as React from "react"
import { Minus, Plus, X } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@qdrant/design-system/components/ui/collapsible"
import { Dialog, DialogContent, DialogTitle } from "@qdrant/design-system/components/ui/dialog"
import { Switch } from "@qdrant/design-system/components/ui/switch"
import { cn } from "@qdrant/design-system/lib/utils"

import { Section, type SectionProps } from "../lib/section"
import { type } from "../lib/type"
import type { Link } from "../content/site"

export type CookieCategory = { name: string; description: string; alwaysActive?: boolean }

export type CookiePreferences = {
  title: string
  intro: string[]
  more: Link
  allowAll: string
  heading: string
  alwaysActive: string
  categories: CookieCategory[]
  reject: string
  confirm: string
}

export type CookieConsentProps = SectionProps & {
  // banner: the bar along the bottom edge, its Cookies Settings button opening the preference center as a dialog.
  // preferences: the preference center on its own, as the dialog shows it.
  layout?: "banner" | "preferences"
  // Where the banner sits: fixed to the bottom of the window (the site), or in the flow (the studio's frames).
  inline?: boolean
  title: string
  text: string
  policy: Link
  accept: string
  reject: string
  settings: string
  preferences: CookiePreferences
}

// The cookie consent banner and its preference center (2026-12-16): the kit's design for the consent qdrant.tech asks
// for, which OneTrust shows there with its own markup, restyled to this (the web repo's components/cookie-consent.css).
// The banner is the popover surface along the bottom edge, a line on top, its content in the 1200px container: the
// title and the text on the left, the buttons on the right from lg (stacked under them before). On phones it stays
// short so the page shows: the title is read by screen readers only, the text is 12px, and the small buttons share a
// row. Accept is the primary button, Reject All the secondary and Cookies Settings the outline one. The preference
// center is a dialog on the same surface: the intro, Allow All, then each category with its description folded under
// a plus, a switch (the accent when on) or Always Active, and Reject All and Confirm My Choices at the foot. There's
// no close X on the banner: it closes through a choice.
export function CookieConsent({ layout = "banner", ...props }: CookieConsentProps) {
  return layout === "preferences" ? (
    <Section spacing="none" theme={props.theme} surface={props.surface} id={props.id} className={props.className} innerClassName="flex justify-center py-12">
      <PreferencePanel {...props.preferences} />
    </Section>
  ) : (
    <Banner {...props} />
  )
}

function Banner({ inline, title, text, policy, accept, reject, settings, preferences, theme, surface, id, className }: CookieConsentProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Section
        theme={theme}
        surface={surface}
        spacing="none"
        id={id}
        aria-label={title}
        className={cn("border-t border-border bg-popover text-popover-foreground", inline ? "relative" : "fixed inset-x-0 bottom-0 z-50", className)}
        innerClassName="flex flex-col gap-3 py-3 sm:gap-4 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8"
      >
        <div className="min-w-0 flex-1">
          <h2 className="sr-only font-display text-(length:--qd-font-size-16) leading-(--qd-line-height-150) font-[var(--web-heading-weight,600)] text-foreground sm:not-sr-only sm:mb-1">
            {title}
          </h2>
          <p className="max-w-[72ch] text-(length:--qd-font-size-12) leading-(--qd-line-height-150) text-muted-foreground sm:text-(length:--qd-font-size-14)">
            {text}{" "}
            <a href={policy.href} className="web-link font-medium underline underline-offset-4">
              {policy.label}
            </a>
          </p>
        </div>
        <div className="flex shrink-0 gap-2 max-sm:[&>*]:flex-1">
          <BannerButton variant="outline" onClick={() => setOpen(true)}>
            {settings}
          </BannerButton>
          <BannerButton variant="secondary">{reject}</BannerButton>
          <BannerButton variant="default">{accept}</BannerButton>
        </div>
      </Section>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-h-[min(720px,calc(100dvh-2rem))] w-full gap-0 p-0 sm:max-w-[640px]">
          <PreferencePanel {...preferences} onClose={() => setOpen(false)} inDialog />
        </DialogContent>
      </Dialog>
    </>
  )
}

// The banner's buttons: the Button's sm size on phones, its default from sm.
function BannerButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      className={cn(
        "max-sm:h-[calc(var(--qd-ui-button-height)-var(--spacing))] max-sm:px-[calc(var(--qd-ui-button-padding-x)-var(--spacing))] max-sm:text-xs",
        className
      )}
      {...props}
    />
  )
}

function PreferencePanel({
  title,
  intro,
  more,
  allowAll,
  heading,
  alwaysActive,
  categories,
  reject,
  confirm,
  onClose,
  inDialog,
}: CookiePreferences & { onClose?: () => void; inDialog?: boolean }) {
  const [allowed, setAllowed] = React.useState<Record<string, boolean>>({})
  const Title = inDialog ? DialogTitle : "h2"
  return (
    <div
      className={cn(
        "flex max-h-[inherit] w-full flex-col text-popover-foreground",
        !inDialog && "max-w-[640px] rounded-(--qd-ui-dialog-radius) bg-popover ring-1 ring-foreground/10 inset-shadow-(--qd-ui-dialog-highlight)"
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <Title className="font-display text-(length:--qd-font-size-20) leading-(--qd-line-height-130) font-[var(--web-heading-weight,600)] text-foreground">
          {title}
        </Title>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
          <X />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
        {intro.map((p) => (
          <p key={p} className={type.small}>
            {p}
          </p>
        ))}
        <a href={more.href} className="web-link self-start text-(length:--qd-font-size-14) font-medium underline underline-offset-4">
          {more.label}
        </a>
        <Button className="self-start">{allowAll}</Button>
        <h3 className="mt-2 font-display text-(length:--qd-font-size-16) leading-(--qd-line-height-150) font-[var(--web-heading-weight,600)] text-foreground">
          {heading}
        </h3>
        <ul className="flex flex-col border-y border-border">
          {categories.map((c) => (
            <li key={c.name} className="not-last:border-b not-last:border-border">
              <Collapsible>
                <div className="flex items-center gap-4 py-3">
                  <CollapsibleTrigger className="group flex flex-1 items-center gap-2 text-left text-(length:--qd-font-size-14) font-medium text-foreground outline-none focus-visible:underline">
                    <Plus aria-hidden className="size-4 shrink-0 text-muted-foreground group-data-[panel-open]:hidden" />
                    <Minus aria-hidden className="hidden size-4 shrink-0 text-muted-foreground group-data-[panel-open]:block" />
                    {c.name}
                  </CollapsibleTrigger>
                  {c.alwaysActive ? (
                    <span className="text-(length:--qd-font-size-12) font-medium text-(--web-link)">{alwaysActive}</span>
                  ) : (
                    <Switch
                      aria-label={c.name}
                      checked={!!allowed[c.name]}
                      onCheckedChange={(on) => setAllowed((a) => ({ ...a, [c.name]: on }))}
                    />
                  )}
                </div>
                <CollapsibleContent>
                  <p className={cn(type.xsmall, "pb-3 pl-6")}>{c.description}</p>
                </CollapsibleContent>
              </Collapsible>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-border px-6 py-4">
        <Button variant="secondary">{reject}</Button>
        <Button variant="secondary">{confirm}</Button>
      </div>
    </div>
  )
}
