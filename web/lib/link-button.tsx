import * as React from "react"

import { Button } from "@qdrant/design-system/components/ui/button"

// A button that reaches Qdrant's people or the reader's account (contact, talk to our team, log in, sign up) is
// always the primary button, in the brand's main color, wherever it sits (design lead, 2026-12-04). Told by where it
// goes, not its label, so "Talk to Us", "Contact Sales" and "Start Free" all count: the contact page, and Qdrant
// Cloud's sign-up and log-in.
const brandAction = [
  /(^|qdrant\.tech)\/contact-us\b/,
  /^https:\/\/(login\.)?cloud\.qdrant\.io\/?(signup|login)?\/?([?#].*)?$/,
]

export function isBrandAction(href: string) {
  return brandAction.some((re) => re.test(href))
}

// The design system's Button as a link, for every call to action in a section: the same look, rendered as <a>.
export function LinkButton({
  href,
  variant,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "render" | "nativeButton"> & { href: string }) {
  return <Button nativeButton={false} render={<a href={href} />} variant={isBrandAction(href) ? "default" : variant} {...props} />
}
