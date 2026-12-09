"use client"

import * as React from "react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Input } from "@qdrant/design-system/components/ui/input"
import { cn } from "@qdrant/design-system/lib/utils"

import { Section, type SectionProps } from "../lib/section"
import { heading, type } from "../lib/type"

export type NewsletterProps = SectionProps & {
  title: string
  description?: string
  placeholder?: string
  submit?: string
}

function EmailForm({ placeholder, submit, className }: { placeholder: string; submit: string; className?: string }) {
  const fieldId = React.useId()
  return (
    <form action="#" onSubmit={(e) => e.preventDefault()} className={cn("flex w-full max-w-md flex-col gap-2 sm:flex-row", className)}>
      <label htmlFor={fieldId} className="sr-only">
        Email
      </label>
      <Input id={fieldId} type="email" name="email" required placeholder={placeholder} autoComplete="email" />
      <Button type="submit" variant="secondary" className="h-(--qd-ui-input-height)">
        {submit}
      </Button>
    </form>
  )
}

// A newsletter sign-up (2026-11-21): one email field and one button, with the footer's title and line. Not wired:
// a page connects it.
// The band (design lead, 2026-12-04): the title and line on the left, the line at the reading measure like all running
// text, and the form centered in its cell on the right, between hairlines; stacked under lg. Its cells have 64px above
// and below from lg, 48px under it (design lead, 2026-12-04; 40px before). The card, the same on a plate, was removed
// the same day.
export function Newsletter({ title, description, placeholder = "Enter your email", submit = "Subscribe", theme, surface, pattern, cardPattern, id, className }: NewsletterProps) {
  return (
    <Section theme={theme} surface={surface} pattern={pattern} cardPattern={cardPattern} spacing="compact" id={id} className={className}>
      <div className="web-grid grid-cols-1 lg:grid-cols-2">
        <div className="flex flex-col gap-2 px-(--web-rail-gap) py-12 lg:py-16">
          <h2 className={heading.card}>{title}</h2>
          {description && <p className={cn(type.body, "text-pretty")}>{description}</p>}
        </div>
        <div className="flex items-center px-(--web-rail-gap) py-12 lg:justify-center lg:py-16">
          <EmailForm placeholder={placeholder} submit={submit} />
        </div>
      </div>
    </Section>
  )
}
