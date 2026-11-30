"use client"

import type * as React from "react"
import { ChevronsUpDown, CircleHelp, Menu } from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@qdrant/design-system/components/ui/sidebar"

import { account, consoleNav } from "../content/console"
import { Logo } from "../lib/logo"
import { icons, navButton } from "../lib/parts"
import { type ProductRoute, useProduct } from "../lib/route"

// The Qdrant Cloud Console around its screens, as the live app shows it (cloud.qdrant.io, 2026-11-30): a side menu
// with the logo, the account switcher, the Console's pages in one list, and the user and Get Support at the bottom;
// no bar across the top. The menu moves between the rebuilt screens; its other items are there, as in the Console,
// and stay still. Under 576px wide (a phone) the menu drops out for a bar with the logo, so the screen keeps its
// text size. The create and scale flows have no menu: a bar with the logo and Cancel, as in the live app.

const activeFor = (route: ProductRoute) =>
  route.screen === "hybrid"
    ? "Hybrid Cloud"
    : route.screen === "serverless-spaces" ||
        route.screen === "serverless-space"
      ? "Serverless Spaces"
      : "Clusters"

// The bar a screen has without the side menu: the logo, and Cancel in the create flow.
function TopBar({ onCancel }: { onCancel?: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b px-5">
      <Logo height={24} />
      {onCancel ? (
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      ) : (
        <Menu aria-hidden className="size-5 text-muted-foreground" />
      )}
    </header>
  )
}

export function ConsoleShell({
  menu = true,
  children,
}: {
  // The create and scale flows have no side menu, as in the live app.
  menu?: boolean
  children: React.ReactNode
}) {
  const { route, go } = useProduct()
  const active = activeFor(route)

  return (
    <SidebarProvider
      className="h-full min-h-0"
      style={{ "--sidebar-width": "13.5rem" } as React.CSSProperties}
    >
      {menu && (
        <Sidebar collapsible="none" className="border-r @max-[36rem]:hidden">
          <SidebarHeader className="gap-4 px-3 pt-4">
            <Logo height={24} className="px-1" />
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-between font-normal"
            >
              <span className="truncate">{account.name}</span>
              <ChevronsUpDown aria-hidden />
            </Button>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {consoleNav.map((item) => {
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
          </SidebarContent>
          <SidebarFooter className="gap-2 px-3 pb-3">
            <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
              <div className="flex min-w-0 flex-col text-xs">
                <span className="truncate text-foreground">{account.user}</span>
                <span className="truncate text-muted-foreground">
                  {account.email}
                </span>
              </div>
              <ChevronsUpDown
                aria-hidden
                className="size-3.5 shrink-0 text-muted-foreground"
              />
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton aria-disabled className={navButton}>
                  <CircleHelp />
                  <span>Get Support</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {!menu ? (
          <TopBar
            onCancel={() =>
              go(
                route.screen === "scale-cluster"
                  ? {
                      screen: "cluster",
                      cluster: route.cluster,
                      tab: "overview",
                    }
                  : { screen: "clusters" }
              )
            }
          />
        ) : (
          <div className="hidden @max-[36rem]:contents">
            <TopBar />
          </div>
        )}
        {children}
      </div>
    </SidebarProvider>
  )
}
