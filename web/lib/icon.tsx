import { iconSet } from "./icon-set"

// Lucide icons by name (PascalCase, as on lucide.dev: "Database", "ShieldCheck"), for content kept as data
// (web/content) and edited in the page builder. Any Lucide icon works; never an icon that isn't Lucide. Only the icons
// the website names ship with it (lib/icon-set.ts, written by `pnpm icons`, 2026-12-15): after naming a new one, run
// `pnpm icons`, or it draws nothing.
export const icons = iconSet

export function Icon({ name, className }: { name?: string; className?: string }) {
  const Component = name ? icons[name] : undefined
  return Component ? <Component className={className} aria-hidden /> : null
}
