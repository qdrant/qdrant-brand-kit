import type { Link } from "../content/site"

// The heading block most sections open with, passed straight to SectionHeader.
export type HeaderProps = {
  kicker?: string
  title: string
  description?: string
  action?: Link
  // proposal (PMM, Meina, 2026-12-10): "split" puts the text beside the title from lg. Read by FeatureTabs' top layout.
  layout?: "stacked" | "split" | "split-top" | "action" | "action-top"  // "action": title and text left, the action pinned right (Meina, 2026-12-10: research section)
}
