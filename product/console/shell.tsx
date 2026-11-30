"use client"

import type * as React from "react"
import { ChevronDown, ChevronsUpDown, Users } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
} from "@qdrant/design-system/components/ui/sidebar"
import { cn } from "@qdrant/design-system/lib/utils"

import {
  account,
  accountNav,
  consoleNav,
  serverlessNavItem,
} from "../content/console"
import { Logo } from "../lib/logo"
import { icons, navButton } from "../lib/parts"
import { type ProductRoute, useProduct } from "../lib/route"

// The Qdrant Cloud Console around its screens, as qdrant.tech's screenshots show it: the side menu (the logo, the
// Console's pages, then the account's), and the account bar across the top. The menu moves between the rebuilt
// screens; its other items are there, as in the Console, and stay still. Under 576px wide (a phone) the menu drops
// out, so the screen keeps its text size.

const activeFor = (route: ProductRoute) =>
  route.screen === "hybrid"
    ? "Hybrid Cloud"
    : route.screen === "serverless-space"
      ? "Serverless Spaces"
      : "Clusters"

// The account switcher and the user.
export function AccountBar({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "flex h-14 shrink-0 items-center justify-between gap-3 border-b px-5",
        className
      )}
    >
      <Button variant="outline" size="sm">
        <Users aria-hidden />
        {account.name}
        <ChevronsUpDown aria-hidden />
      </Button>
      <span className="flex items-center gap-1 text-sm text-foreground @max-[36rem]:hidden">
        {account.user}
        <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
      </span>
    </header>
  )
}

export function ConsoleShell({
  menu = true,
  serverless = false,
  children,
}: {
  // The create-cluster flow has no side menu, as in the site's screenshot.
  menu?: boolean
  // The serverless preview adds Serverless Spaces after Clusters, as in the product's Figma.
  serverless?: boolean
  children: React.ReactNode
}) {
  const { route, go } = useProduct()
  const active = activeFor(route)
  const items = serverless
    ? [consoleNav[0], consoleNav[1], serverlessNavItem, ...consoleNav.slice(2)]
    : consoleNav

  return (
    <SidebarProvider
      className="h-full min-h-0"
      style={{ "--sidebar-width": "13.5rem" } as React.CSSProperties}
    >
      {menu && (
        <Sidebar collapsible="none" className="border-r @max-[36rem]:hidden">
          <SidebarHeader className="h-14 justify-center border-b px-4">
            <Logo className="h-6" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {items.map((item) => {
                  const Icon = icons[item.icon]!
                  const screen = "screen" in item ? item.screen : undefined
                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        isActive={item.label === active}
                        aria-disabled={screen ? undefined : true}
                        onClick={() => screen && go({ screen })}
                        className={navButton}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel className="uppercase">
                account
              </SidebarGroupLabel>
              <SidebarMenu>
                {accountNav.map((item) => {
                  const Icon = icons[item.icon]!
                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton aria-disabled className={navButton}>
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <AccountBar />
        {children}
      </div>
    </SidebarProvider>
  )
}
