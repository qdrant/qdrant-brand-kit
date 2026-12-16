"use client"

import * as React from "react"
import { Menu as MenuIcon } from "lucide-react"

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
import { Icon } from "../lib/icon"
import { Plate } from "../lib/plate"
import { ActionGroup, LinkButton } from "../lib/link-button"
import { Logo } from "../lib/logo"
import { useSiteHome } from "../lib/site-home"
import { Section, type SectionProps } from "../lib/section"

export type NavbarProps = SectionProps & {
  menus?: Menu[]
  login?: Link
  contact?: Link
  start: Link
  // A card in the first menu's panel, like the latest release.
  featured?: { tag?: string; title: string; link: Link }
  // Stays at the top of the window while the page scrolls.
  sticky?: boolean
  // A menu open from the start, for previews (the studio's canvas and docs).
  openMenu?: string
}

// The site's top menu (2026-11-21). From lg, each menu opens a panel of columns: a mono group label over items
// with an icon and an optional tag (Beta, Waitlist). Every panel opens centered under the whole bar, whichever menu
// opened it (design lead, 2026-11-23, like Cloudflare's). Below lg, the menus fold into a full-screen sheet with one
// accordion per menu (full screen since 2026-12-01). The logo follows the theme.
export function Navbar({
  menus: allMenus = [],
  login,
  contact,
  start,
  featured,
  sticky,
  openMenu,
  theme,
  surface,
  pattern,
  cardPattern,
  id,
  className,
}: NavbarProps) {
  const shown = allMenus.filter((menu) => !menu.hidden)
  const home = useSiteHome()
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
     
      id={id}
      className={cn(
        "web-navbar overflow-visible border-b border-(--web-line)",
        sticky && "sticky top-0 z-40 bg-background/85 backdrop-blur-md",
        // Below lg the bar always sticks to the top, over the page and blurred, so the menu is always one tap away on
        // a phone (marketing designer, 2026-12-01); an anchor bar sticks under it (--web-nav-offset, web.css).
        "max-lg:sticky max-lg:top-(--web-sticky-top,0px) max-lg:z-40 max-lg:bg-background/85 max-lg:backdrop-blur-md",
        className
      )}
      // From lg the bar is three columns, the logo's and the actions' always the same width, so the menus sit at
      // the center of the page (design lead, 2026-11-23). Every link and button in the bar is 14px.
      // Under 360px the logo a step smaller and the gap 12px, so a long call to action ("Download the Guide") still
      // fits beside it (responsiveness check: the guide page scrolled sideways at 320px).
      innerClassName="flex h-16 items-center gap-6 max-[359px]:gap-3 lg:h-18 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
    >
      <a
        href={home}
        className="flex shrink-0 items-center justify-self-start"
        aria-label="Qdrant home"
      >
        <Logo className="h-7 max-[359px]:h-6" />
      </a>

      <NavigationMenu
        anchor={bar}
        align="center"
        sideOffset={8}
        // The tray's double border (web.css .web-tray), in exactly the tray's material: the popup is the outer frame,
        // its line the tray's (--web-tray-edge) and its 4px band the tray's (--web-tray) over the page's color, as a
        // tray sits on the page; the panel inside is a card (design lead, 2026-11-23; the tray's own line and band
        // since 2026-12-15, the page's line over the menu's color before).
        popupClassName="rounded-[calc(var(--radius-xl)+4px)] bg-background bg-[linear-gradient(var(--web-tray),var(--web-tray))] ring-(--web-tray-edge)"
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
                <NavigationMenuContent className="p-1">
                  <MegaPanel
                    groups={menu.groups}
                    featured={i === 0 ? featured : undefined}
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

      <div className="ml-auto flex items-center gap-2 justify-self-end max-[359px]:gap-1">
        <ActionGroup className="contents" primaryFirst={false}>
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
        {contact && (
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
        </ActionGroup>
        <MobileMenu menus={shown} login={login} contact={contact} />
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

// A menu's panel (design lead, 2026-11-23, after Cloudflare's): quiet and easy to read. Each group is a mono label over
// its columns, with a hairline between groups. An item is its icon, bare and neutral (no tile, no color family; it
// turns to the text color on hover), its label and an optional tag. The panel has the tray's inner line.
function MegaPanel({
  groups,
  featured,
}: {
  groups: MenuGroup[]
  featured?: NavbarProps["featured"]
}) {
  return (
    // data-web-menu: the panel opens in a portal on <body>, outside the page; the studio finds its links by it.
    <div data-web-menu="" className="flex h-full gap-2 rounded-xl border border-(--web-line) bg-card p-2">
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
              {/* Every group, Products too, is a list of plain links: a bare, neutral Lucide icon, the label and an
                  optional tag, no description (design lead, 2026-12-15; Products had larger marks on color tiles
                  with descriptions until then). */}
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
}: {
  menus: Menu[]
  login?: Link
  contact?: Link
}) {
  const home = useSiteHome()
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
          <a href={home} className="flex shrink-0 items-center" aria-label="Qdrant home">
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
                          {group.items.map((item) => (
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
                            ))}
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
          <ActionGroup className="grid shrink-0 grid-cols-2 gap-2 border-t border-(--web-line) px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] *:only:col-span-2">
            {contact && (
              <LinkButton href={contact.href} size="lg" className="h-12 text-base">
                {contact.label}
              </LinkButton>
            )}
            {login && (
              <LinkButton href={login.href} variant="ghost" size="lg" className="h-12 text-base">
                {login.label}
              </LinkButton>
            )}
          </ActionGroup>
        )}
      </SheetContent>
    </Sheet>
  )
}
