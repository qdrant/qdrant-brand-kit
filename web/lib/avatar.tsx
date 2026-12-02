import { cn } from "@qdrant/design-system/lib/utils"

// A person's round picture: their photo when the content gives one (photos of people stay photos, loaded from
// qdrant.tech; design lead, 2026-12-02), or their initials on the muted fill until it does.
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
  const box = cn(
    "shrink-0 rounded-full border border-(--web-line)",
    sizes[size],
    className
  )
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- a remote photo at a fixed size, outside Next's image loader
    return (
      <img
        src={photo}
        alt={`Photo of ${name}`}
        loading="lazy"
        decoding="async"
        className={cn(box, "bg-muted object-cover")}
      />
    )
  }
  return (
    <span
      role="img"
      aria-label={`Photo of ${name}`}
      className={cn(
        box,
        "grid place-items-center bg-muted font-mono text-muted-foreground"
      )}
    >
      {initials(name)}
    </span>
  )
}
