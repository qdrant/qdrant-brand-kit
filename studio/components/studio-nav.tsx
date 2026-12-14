"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { cn } from "@qdrant/design-system/lib/utils"

const nav = [
  // The Design System first, opening on its Overview tab (design lead, 2026-12-01; Overview was its own page).
  { href: "/design-system", label: "Design System" },
  { href: "/color", label: "Color" },
  { href: "/typography", label: "Typography" },
  { href: "/diagrams", label: "Diagrams" },
  { href: "/web", label: "Web" },
  // The website's pages, out of Web so their list gets the bar under the menu (design lead, 2026-12-02).
  { href: "/pages", label: "Pages" },
  { href: "/app", label: "App" },
  // Visuals: the space theme's options and the page drafts that try them (design lead, 2026-12-10; "Space" until then).
  { href: "/visuals", label: "Visuals" },
]

// The top menu: the pages, and the theme on the right.
export function StudioNav() {
  const pathname = usePathname()
  const { setTheme } = useTheme()

  // The Web page's frames render sections alone, without the studio's menu.
  if (pathname.startsWith("/web/frame")) return null

  return (
    <header className="sticky top-0 z-40 flex h-12 shrink-0 items-center gap-6 overflow-x-auto overflow-y-hidden border-b bg-card px-4 text-card-foreground">
      {/* "Studio" set like the logo's wordmark (design lead, 2026-12-01): Mona Sans Display SemiBold in the primary text
          color, 16px so its capitals match the wordmark's at the logo's 20px height, on the wordmark's baseline, a
          word space after it. */}
      <Link href="/design-system" className="flex shrink-0 items-center gap-1">
        <Image
          src="/repo/brand-assets/logo/qdrant-logo-dark.svg"
          alt="Qdrant"
          width={96}
          height={28}
          loading="eager"
          className="h-5 w-auto light:hidden"
        />
        <Image
          src="/repo/brand-assets/logo/qdrant-logo-light.svg"
          alt="Qdrant"
          width={96}
          height={28}
          loading="eager"
          className="hidden h-5 w-auto light:block"
        />
        <span className="font-display text-base leading-none font-semibold text-foreground">
          Studio
        </span>
      </Link>

      <nav className="flex items-center gap-1">
        {nav.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm whitespace-nowrap hover:bg-muted",
                active
                  ? "bg-muted font-semibold text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* The active theme is marked with CSS (dark:/light:), not from JS, so server and browser render the same. */}
      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Dark theme"
          title="Dark theme"
          className="dark:bg-secondary dark:text-secondary-foreground"
          onClick={() => setTheme("dark")}
        >
          <Moon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Light theme"
          title="Light theme"
          className="light:bg-secondary light:text-secondary-foreground"
          onClick={() => setTheme("light")}
        >
          <Sun />
        </Button>
      </div>
    </header>
  )
}
