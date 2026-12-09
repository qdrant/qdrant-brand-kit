import * as React from "react"

import { Button } from "@qdrant/design-system/components/ui/button"

// A button that reaches the reader's account or Qdrant's people (sign up, contact us or sales, log in) is the primary
// button, in the brand's main color, wherever it sits (design lead, 2026-12-04). Told by where it goes, not its label,
// so "Start Free", "Talk to Us" and "Contact Sales" all count. Ranked, for when two sit side by side and only one may
// be primary (design lead, 2026-12-04): 1 sign up (Qdrant Cloud and its sign-up), 2 contact, 3 log in.
const brandActions: [RegExp, number][] = [
  [/^https:\/\/cloud\.qdrant\.io\/?(signup\/?)?([?#].*)?$/, 1],
  [/(^|qdrant\.tech)\/contact-us\b/, 2],
  [/^https:\/\/(login\.)?cloud\.qdrant\.io\/login\/?([?#].*)?$/, 3],
]

// The rank of a brand action, 1 the highest, or 0 for any other link.
export function brandRank(href: string) {
  return brandActions.find(([re]) => re.test(href))?.[1] ?? 0
}

type LinkButtonProps = Omit<React.ComponentProps<typeof Button>, "render" | "nativeButton"> & {
  href: string
  // The variant is already decided, so the brand rule isn't applied again: by ActionGroup, which picks a group's one
  // primary, and in a row of plans (pricing tiers, a comparison table's columns), where only the highlighted plan's
  // button is primary (design lead, 2026-12-04).
  decided?: boolean
}

// The design system's Button as a link, for every call to action in a section: the same look, rendered as <a>.
export function LinkButton({ href, variant, decided = false, ...props }: LinkButtonProps) {
  return <Button nativeButton={false} render={<a href={href} />} variant={!decided && brandRank(href) ? "default" : variant} {...props} />
}

function flatten(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) =>
    React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment ? flatten(child.props.children) : [child]
  )
}

// Buttons side by side (a heading's actions, a call to action's pair, the navbar's): never two primaries (design
// lead, 2026-12-04). When the group holds a brand action, the highest ranked one is the primary and every other
// primary steps down to secondary; a button set to another look (the navbar's ghost Log in) keeps it. Without a brand
// action, the group keeps the variants it was given.
// The primary always comes first, on the left, and on top when the buttons stack on phones (design lead,
// 2026-12-05), whichever order the page passed them in. The navbar keeps its own order (`primaryFirst={false}`):
// its primary ends the bar.
export function ActionGroup({ children, className, primaryFirst = true }: { children: React.ReactNode; className?: string; primaryFirst?: boolean }) {
  const items = flatten(children)
  const isButton = (c: React.ReactNode): c is React.ReactElement<LinkButtonProps> => React.isValidElement(c) && c.type === LinkButton
  const ranked = items.filter(isButton).filter((b) => brandRank(b.props.href) > 0)
  const lead = ranked.length ? ranked.reduce((best, b) => (brandRank(b.props.href) < brandRank(best.props.href) ? b : best)) : undefined
  const resolved = items.map((c) => {
    if (!isButton(c) || !lead) return c
    const own = c.props.variant ?? "default"
    const variant = c === lead ? "default" : own === "default" ? "secondary" : own
    return React.cloneElement(c, { variant, decided: true })
  })
  const isPrimary = (c: React.ReactNode) => isButton(c) && (c.props.variant ?? "default") === "default"
  const ordered = primaryFirst ? [...resolved.filter(isPrimary), ...resolved.filter((c) => !isPrimary(c))] : resolved
  return <div className={className}>{ordered}</div>
}
