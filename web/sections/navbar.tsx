"use client"

import * as React from "react"
import { ArrowUpRight, Menu as MenuIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@qdrant/design-system/components/ui/accordion"
import { Badge } from "@qdrant/design-system/components/ui/badge"
import { Button } from "@qdrant/design-system/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@qdrant/design-system/components/ui/navigation-menu"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@qdrant/design-system/components/ui/sheet"
import { cn } from "@qdrant/design-system/lib/utils"

import type { Link, Menu, MenuGroup } from "../content/site"
import { generativePattern } from "../patterns/explorations/generative"
import { HexIcon, type HexStyle } from "../lib/hex-icon"
import { Icon } from "../lib/icon"
import { toneAt } from "../lib/tone"
import { Plate } from "../lib/plate"
import { LinkButton } from "../lib/link-button"
import { Logo } from "../lib/logo"
import { Section, type SectionProps } from "../lib/section"

export type NavbarProps = SectionProps & {
  // full: the menus, Pricing and three actions. minimal: the logo and two actions, for landing pages.
  variant?: "full" | "minimal"
  menus?: Menu[]
  login?: Link
  contact?: Link
  start: Link
  // A card in the first menu's panel, like the latest release.
  featured?: { tag?: string; title: string; link: Link }
  // Stays at the top of the window while the page scrolls.
  sticky?: boolean
  // How the products' marks are drawn in the menu's special section (exploring; matrix, design lead, 2026-11-24).
  markStyle?: HexStyle
  // A menu open from the start, for previews (the studio's canvas and docs).
  openMenu?: string
}

// The site's top menu (2026-11-21). From lg, each menu opens a panel of columns: a mono group label over items
// with an icon and an optional tag (Beta, Waitlist). Every panel opens centered under the whole bar, whichever menu
// opened it (design lead, 2026-11-23, like Cloudflare's). Below lg, the menus fold into a full-screen sheet with one
// accordion per menu (full screen since 2026-12-01). The logo follows the theme.
export function Navbar({
  variant = "full",
  menus: allMenus = [],
  login,
  contact,
  start,
  featured,
  sticky,
  markStyle = "matrix",
  openMenu,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: NavbarProps) {
  const shown = allMenus.filter((menu) => !menu.hidden)
  // The panels are placed against the whole bar, not the menu that opened them, so they're always centered.
  const bar = React.useRef<HTMLElement>(null)
  return (
    <Section
      ref={bar}
      theme={theme}
      surface={surface}
      pattern={pattern}
      cardPattern={cardPattern}
      spacing="none"
      lines={false}
      id={id}
      className={cn(
        "web-navbar overflow-visible border-b border-(--web-line)",
        sticky && "sticky top-0 z-40 bg-background/85 backdrop-blur-md",
        // Below lg the bar always sticks to the top, over the page and blurred, so the menu is always one tap away on
        // a phone (marketing designer, 2026-12-01); an anchor bar sticks under it (--web-nav-offset, web.css).
        "max-lg:sticky max-lg:top-(--web-sticky-top,0px) max-lg:z-40 max-lg:bg-background/85 max-lg:backdrop-blur-md",
        className
      )}
      // From lg the full bar is three columns, the logo's and the actions' always the same width, so the menus sit
      // at the center of the page (design lead, 2026-11-23). Every link and button in the bar is 14px.
      innerClassName={cn(
        "flex h-16 items-center gap-6 lg:h-18",
        variant === "full" &&
          "lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      )}
    >
      <a
        href="/"
        className="flex shrink-0 items-center justify-self-start"
        aria-label="Qdrant home"
      >
        <Logo className="h-7" />
      </a>

      {variant === "full" && (
        <NavigationMenu
          anchor={bar}
          align="center"
          sideOffset={8}
          // The tray's double border (web.css .web-tray): the popup is the outer frame and its 6px band, and the
          // panel inside has its own line (design lead, 2026-11-23).
          popupClassName="rounded-[calc(var(--radius-xl)+6px)] bg-[linear-gradient(var(--web-tray),var(--web-tray))] ring-(--web-line)"
          className="hidden lg:flex"
          defaultValue={openMenu}
        >
          <NavigationMenuList className="gap-1">
            {shown.map((menu, i) =>
              menu.groups ? (
                <NavigationMenuItem key={menu.label} value={menu.label}>
                  <NavigationMenuTrigger className="text-sm">
                    {menu.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="p-1.5">
                    <MegaPanel
                      groups={menu.groups}
                      featured={i === 0 ? featured : undefined}
                      markStyle={markStyle}
                      highlight={menu.highlight}
                    />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={menu.label}>
                  <NavigationMenuLink
                    href={menu.href}
                    className={cn(navigationMenuTriggerStyle(), "text-sm")}
                  >
                    {menu.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )
            )}
          </NavigationMenuList>
        </NavigationMenu>
      )}

      <div className="ml-auto flex items-center gap-2 justify-self-end">
        {login && (
          <LinkButton
            href={login.href}
            variant="ghost"
            size="sm"
            className="hidden text-sm sm:inline-flex"
          >
            {login.label}
          </LinkButton>
        )}
        {variant === "full" && contact && (
          <LinkButton
            href={contact.href}
            variant="secondary"
            size="sm"
            className="hidden text-sm md:inline-flex"
          >
            {contact.label}
          </LinkButton>
        )}
        <LinkButton href={start.href} size="sm" className="text-sm">
          {start.label}
        </LinkButton>
        {variant === "full" && (
          <MobileMenu menus={shown} login={login} contact={contact} markStyle={markStyle} />
        )}
      </div>
    </Section>
  )
}

// A column holds up to five links, as wide as its longest label (labels never wrap). A group with six or more splits into columns of even length, filled top to
// bottom, so a panel grows across rather than down (design lead, 2026-11-23).
const MAX_PER_COLUMN = 5

function columnsOf<T>(items: T[]): T[][] {
  const count = Math.ceil(items.length / MAX_PER_COLUMN)
  const size = Math.ceil(items.length / count)
  return Array.from({ length: count }, (_, i) =>
    items.slice(i * size, (i + 1) * size)
  )
}

// An item of a feature group, the menu's special section (design lead, 2026-11-24, exploring): its icon drawn in
// hexagons on a tile of its color family, a larger label with its tag, and its description under it.
function FeatureItem({
  item,
  index,
  markStyle,
}: {
  item: MenuGroup["items"][number]
  index: number
  markStyle: HexStyle
}) {
  return (
    <NavigationMenuLink
      href={item.href}
      className="group/item w-full items-start gap-4 p-3"
    >
      <span
        className={cn(
          "web-icon-tile grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl",
          `web-tone-${toneAt(index)}`
        )}
      >
        {(item.mark || item.icon) && (
          <HexIcon
            mark={item.mark}
            name={item.icon}
            variant={markStyle}
            className="size-9"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-1 pt-0.5">
        <span className="flex items-center gap-2 text-[15px] leading-snug font-medium text-foreground">
          {item.label}
          {item.tag && (
            <Badge variant="outline">
              {item.tag}
            </Badge>
          )}
        </span>
        {item.description && (
          <span className="text-[13px] leading-snug text-muted-foreground">
            {item.description}
          </span>
        )}
      </span>
    </NavigationMenuLink>
  )
}

// A menu's panel (design lead, 2026-11-23, after Cloudflare's): quiet and easy to read. Each group is a mono label over
// its columns, with a hairline between groups. An item is its icon, bare and neutral (no tile, no color family; it
// turns to the text color on hover), its label and an optional tag. The panel has the tray's inner line.
function MegaPanel({
  groups: allGroups,
  featured,
  markStyle,
  highlight,
}: {
  groups: MenuGroup[]
  featured?: NavbarProps["featured"]
  markStyle: HexStyle
  highlight?: Link
}) {
  // The highlighted item becomes a tile at the top of its group's column, so it leaves the group's list.
  const homeGroup = highlight
    ? allGroups.find((group) =>
        group.items.some((item) => item.href === highlight.href)
      )
    : undefined
  const groups = highlight
    ? allGroups.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.href !== highlight.href),
      }))
    : allGroups
  return (
    <div className="flex h-full gap-2 rounded-xl border border-(--web-line) bg-popover p-2">
      <div className="flex gap-2">
        <div className="flex divide-x divide-(--web-line,var(--border))">
          {groups.map((group, i) => (
            <div
              key={group.title ?? i}
              // The same 12px between a row's hover and the line beside it, inside and at the panel's edges
              // (the panel's own 8px plus 4px; design lead, 2026-11-24).
              className="flex flex-col gap-2 px-3 py-3 first:pl-1 last:pr-1"
            >
              {group.title && (
                <p className="px-3 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  {group.title}
                </p>
              )}
              {highlight && homeGroup?.title === group.title && (
                <HighlightTile item={highlight} />
              )}
              {group.feature ? (
                // One grid, filled column by column, so the rows line up across columns however long a description is.
                <ul
                  className="grid grid-flow-col grid-cols-[repeat(2,22rem)] gap-x-2 gap-y-0.5"
                  style={{
                    gridTemplateRows: `repeat(${Math.ceil(group.items.length / 2)}, auto)`,
                  }}
                >
                  {group.items.map((item, index) => (
                    <li key={item.label} className="flex">
                      <FeatureItem
                        item={item}
                        index={index}
                        markStyle={markStyle}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex gap-2">
                  {columnsOf(group.items).map((column, c) => (
                    <ul key={c} className="flex min-w-56 flex-col gap-0.5">
                      {column.map((item) => (
                        <li key={item.label}>
                          <NavigationMenuLink
                            href={item.href}
                            className="group/item gap-3 p-3 text-sm"
                          >
                            <Icon
                              name={item.icon}
                              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover/item:text-foreground group-focus-visible/item:text-foreground"
                            />
                            <span className="flex-1 whitespace-nowrap">
                              {item.label}
                            </span>
                            {item.tag && (
                              <Badge variant="outline">
                                {item.tag}
                              </Badge>
                            )}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        {featured && (
          <Plate
            as="a"
            href={featured.link.href}
            className="flex w-64 flex-col justify-between gap-6 rounded-lg p-4 text-sm outline-none focus-visible:ring-(length:--qd-ui-focus-width) focus-visible:ring-(--qd-ui-focus-color)"
          >
            {featured.tag && (
              <Badge variant="outline">
                {featured.tag}
              </Badge>
            )}
            <span className="flex flex-col gap-2">
              <span className="font-medium text-foreground">
                {featured.title}
              </span>
              <span className="text-(--web-link)">{featured.link.label}</span>
            </span>
          </Plate>
        )}
      </div>
    </div>
  )
}

function MobileMenu({
  menus,
  login,
  contact,
  markStyle,
}: {
  menus: Menu[]
  login?: Link
  contact?: Link
  markStyle: HexStyle
}) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            aria-label="Open the menu"
          />
        }
      >
        {/* 20px, as heavy as the bar's 14px text and 32px buttons: icon-sm's own 12px read too small (2026-12-01). */}
        <MenuIcon className="size-5" />
      </SheetTrigger>
      {/* The phone menu fills the screen, with no page showing beside it (marketing designer, 2026-12-01; it was a
          sheet three quarters wide). Its close button sits exactly where the menu button was (24px in, like the
          content), its icon 20px like the menu button's; the accordions' arrows end where the close icon ends, so
          the icons share one right edge inside the content's (the dividers and Contact Us). Three parts
          (2026-12-01): the bar's top row again, its logo where the bar has it; the menus, the only part that
          scrolls; and Contact Us and Log in pinned to the bottom, always in reach. */}
      <SheetContent
        side="right"
        className="gap-0 p-0 text-sm data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none [&_[data-slot=sheet-close]]:right-6! [&_[data-slot=sheet-close]_svg]:size-5!"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        {/* The bar's row: 64px tall, the logo 28px tall and 24px in, as in the bar, so it doesn't move when the menu
            opens; the close button sits on the right of the same row. */}
        <div className="flex h-16 shrink-0 items-center px-6">
          <a href="/" className="flex shrink-0 items-center" aria-label="Qdrant home">
            <Logo className="h-7" />
          </a>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
          {/* shrink-0: never squeezed (it clips its own overflow, so an open menu's last items were cut, 2026-12-01);
              the area around it scrolls instead. */}
          <Accordion className="shrink-0 rounded-none border-0">
            {menus.map((menu) =>
              menu.groups ? (
                <AccordionItem key={menu.label} value={menu.label}>
                  {/* Rows 74px tall, labels 28px (2026-12-01: 44px and 16px read cramped, then 18px and 22px still small); the
                      arrow 24px, its right edge still where the close icon's is. */}
                  <AccordionTrigger className="items-center py-5 pr-[4px] text-[28px]/8 hover:no-underline **:data-[slot=accordion-trigger-icon]:size-6">
                    {menu.label}
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-4 pb-2">
                      {menu.groups.map((group, i) => (
                        <div
                          key={group.title ?? i}
                          className="flex flex-col gap-1"
                        >
                          {group.title && (
                            <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                              {group.title}
                            </p>
                          )}
                          {/* The menu's highlight as on desktop (2026-12-01): its tile at the top of its group,
                              out of the group's list (it showed as a plain link with an icon). */}
                          {menu.highlight && group.items.some((item) => item.href === menu.highlight?.href) && (
                            <div className="pt-1 pb-1">
                              <HighlightTile item={menu.highlight} plain />
                            </div>
                          )}
                          {group.items
                            .filter((item) => item.href !== menu.highlight?.href)
                            .map((item, index) =>
                            group.feature ? (
                              // A feature group's item as on desktop (FeatureItem), smaller: its mark drawn in
                              // hexagons on a tile of its color family, its label and its description (2026-12-01:
                              // the phone menu showed the products' plain icons).
                              <a
                                key={item.label}
                                href={item.href}
                                className="flex items-start gap-3 rounded-md py-2.5 no-underline! hover:text-foreground"
                              >
                                <span
                                  className={cn(
                                    "web-icon-tile grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg",
                                    `web-tone-${toneAt(index)}`
                                  )}
                                >
                                  {(item.mark || item.icon) && (
                                    <HexIcon mark={item.mark} name={item.icon} variant={markStyle} className="size-7" />
                                  )}
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                  <span className="flex items-center gap-2 text-base font-medium text-foreground">
                                    {item.label}
                                    {item.tag && <Badge variant="outline">{item.tag}</Badge>}
                                  </span>
                                  {item.description && (
                                    <span className="text-sm leading-snug text-muted-foreground">
                                      {item.description}
                                    </span>
                                  )}
                                </span>
                              </a>
                            ) : (
                              <a
                                key={item.label}
                                href={item.href}
                                className="flex items-center gap-3 rounded-md py-2.5 text-base no-underline! hover:text-foreground"
                              >
                                <Icon
                                  name={item.icon}
                                  className="size-[18px] text-muted-foreground"
                                />
                                <span className="flex-1">{item.label}</span>
                                {item.tag && (
                                  <Badge variant="outline">
                                    {item.tag}
                                  </Badge>
                                )}
                              </a>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ) : (
                // A plain link (Pricing) as a row like the menus: the same size, its label where theirs are (the
                // trigger's 1px edge added to its padding), and the same divider rule, a line under every row but the
                // last (2026-12-01: it drew its own line on top, doubling the one under Resources).
                <a
                  key={menu.label}
                  href={menu.href}
                  className="flex border-(--qd-ui-divider-color) px-[9px] py-[21px] text-[28px]/8 font-medium not-last:border-b"
                >
                  {menu.label}
                </a>
              )
            )}
          </Accordion>
        </div>
        {/* Pinned to the bottom over a hairline, whatever the menus hold, and clear of a phone's home indicator: the two
            side by side, half the width each (2026-12-01), or one across when there's only one; 48px tall with 16px
            labels, a full thumb's reach (2026-12-01). */}
        {(contact || login) && (
          <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-(--web-line) px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] *:only:col-span-2">
            {contact && (
              <LinkButton href={contact.href} variant="secondary" size="lg" className="h-12 text-base">
                {contact.label}
              </LinkButton>
            )}
            {login && (
              <LinkButton href={login.href} variant="ghost" size="lg" className="h-12 text-base">
                {login.label}
              </LinkButton>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

// The tile's pattern: Pixel drift (web/patterns/explorations, the marketing designer's), with its own params and
// smaller hexagons, on a 20-second loop instead of 6 so it drifts more quietly, and without its fade, since the tile masks it to a corner.
const docsDrift = generativePattern({
  id: "docs-pixel-drift",
  name: "Pixel drift (Documentation tile)",
  kind: "surface",
  description:
    "Pixel drift, slower, for the Documentation tile in the Developers menu.",
  loop: 20,
  fade: false,
  params: {
    layout: "grid",
    // Smaller than Pixel drift's 10px cells, for the tile's short height, and spaced out for about a quarter fewer
    // hexagons at the same size (design lead, 2026-11-24).
    cell: 7,
    shape: "gradient",
    rotation: 40,
    size: 1,
    shaping: "fill",
    softness: 1.2,
    noiseAmount: 0.45,
    blend: "add",
    noiseScale: 4,
    octaves: 2,
    warp: 0,
    element: "hexagon",
    orientation: "fixed",
    elementRotation: 30,
    scale: 0.53,
    sizeByValue: false,
    density: "stochastic",
    threshold: 0,
    seed: 7,
  },
})

// A menu's highlight (design lead, 2026-11-24; kept 2026-11-25 over a feature card, a top band and a hub column):
// the item as a compact tile at the top of its group's column, above its other links, only its main link, with
// Pixel drift moving quietly on its right side (after the design lead's reference: dark resource tiles with a pixel
// accent in a corner).
// plain: an ordinary link, for the phone menu, outside the desktop menu's NavigationMenu (2026-12-01).
function HighlightTile({ item, plain = false }: { item: Link; plain?: boolean }) {
  const Drift = docsDrift.Layer
  const TileLink = plain ? "a" : NavigationMenuLink
  return (
    // A simple plate (no inner top light) with a much quieter edge than a card's: the text color at 6%
    // (design lead, 2026-11-24).
    <Plate
      as="div"
      simple
      className="group/tile relative isolate flex h-11 shrink-0 overflow-hidden rounded-lg"
      style={{
        borderColor: "color-mix(in oklab, var(--foreground) 6%, transparent)",
      }}
    >
      {/* The whole tile is the link, with the menu's links' hover; its label and arrow turn indigo on hover, and the arrow is
          as heavy as the label (2.75 on Lucide's grid, Mona Sans Medium's stem, like ArrowLink; design lead, 2026-11-24). The label sits at the top, in line with the column's rows. */}
      <TileLink
        href={item.href}
        className={cn(
          "group/doc z-0 w-full items-center gap-1.5 rounded-lg p-3 text-sm font-medium text-foreground hover:text-(--web-link) focus-visible:text-(--web-link)",
          plain && "flex no-underline!"
        )}
      >
        {item.label}
        <ArrowUpRight
          strokeWidth={2.75}
          className="web-icon-text size-[1em] shrink-0 text-muted-foreground transition-colors group-hover/doc:text-(--web-link) group-focus-visible/doc:text-(--web-link)"
          aria-hidden
        />
      </TileLink>
      {/* The pattern fills the right side, past the label, and fades toward it, above the hover's fill. It's
          mirrored so its dense side (it gathers toward the lower left) sits at the tile's edge, and a little
          stronger than in a card. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[58%] -scale-x-100 [mask-image:linear-gradient(to_left,transparent,black_55%)] [&_.web-generative]:opacity-85"
      >
        <Drift />
      </span>
    </Plate>
  )
}
