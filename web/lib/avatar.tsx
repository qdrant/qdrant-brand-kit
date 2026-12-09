import {
  Avatar as AvatarRoot,
  AvatarFallback,
  AvatarImage,
} from "@qdrant/design-system/components/ui/avatar"
import { cn } from "@qdrant/design-system/lib/utils"

// A person's round picture: their photo when the content gives one (photos of people stay photos, loaded from
// qdrant.tech; design lead, 2026-12-02), or their initials on the muted fill until it does. Built on the design
// system's Avatar, so a photo that fails to load (qdrant.tech down, a file renamed) falls back to the initials. The
// name always sits beside it, so the picture itself is silent to screen readers.
// Never `loading="lazy"` (2026-12-05): the Avatar loads the photo first to know it can show it and hides the initials
// once it has, so a lazy img left blank circles, with neither photo nor initials, until it was scrolled to.
const initials = (name: string) =>
  name
    .replace(/^@/, "")
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()

const sizes = { sm: "size-10 text-xs", lg: "size-16 text-lg" }

export function Avatar({
  name,
  photo,
  size = "sm",
  className,
}: {
  name: string
  photo?: string
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <AvatarRoot
      aria-hidden
      className={cn(
        "border border-(--web-line) after:hidden",
        sizes[size],
        className
      )}
    >
      {photo && (
        <AvatarImage
          src={photo}
          alt=""
          decoding="async"
          className="bg-muted"
        />
      )}
      <AvatarFallback className="bg-muted font-mono text-[length:inherit] text-muted-foreground">
        {initials(name)}
      </AvatarFallback>
    </AvatarRoot>
  )
}
