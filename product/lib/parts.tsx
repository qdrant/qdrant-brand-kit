"use client"

import type * as React from "react"
import {
  BookOpen,
  Box,
  CircleHelp,
  CloudSync,
  CreditCard,
  Database,
  DatabaseBackup,
  DatabaseZap,
  FileArchive,
  FileSpreadsheet,
  HardDriveUpload,
  Info,
  KeyRound,
  LockKeyholeOpen,
  BookText,
  RectangleEllipsis,
  Rocket,
  Server,
  Settings,
  SquareTerminal,
  Users,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@qdrant/design-system/components/ui/badge"
import { FieldLabel } from "@qdrant/design-system/components/ui/field"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@qdrant/design-system/components/ui/tabs"
import { cn } from "@qdrant/design-system/lib/utils"

// The parts every product screen shares: the selected state, status badges, tags, tabs and the stat icons. The
// Console's colors as the nearest palette steps, dark first with their light-theme step:
// - Selected (cards, chips, nav, tabs): the Console's primary #9494FF, indigo-400 on dark and indigo-600 on light,
//   as a border or text over a 16% tint. Colored text on light is 700.
// - Success #26A69A: teal-500 for the dot and the tint; its text takes teal-400 on dark. Light: a 600 dot, 800 text
//   on 50.
// - Secondary #64B5F6 (stat icons, meters, points): blue-400 on dark, blue-600 on light.

// The products' icons by name, so content files can name them. Lucide only; the nearest one where the product's own
// icon isn't Lucide (Hybrid Cloud: CloudSync).
export const icons: Record<string, LucideIcon> = {
  rocket: Rocket,
  box: Box,
  server: Server,
  "cloud-sync": CloudSync,
  database: Database,
  "database-backup": DatabaseBackup,
  "database-zap": DatabaseZap,
  "key-round": KeyRound,
  users: Users,
  "credit-card": CreditCard,
  settings: Settings,
  "circle-help": CircleHelp,
  "lock-keyhole-open": LockKeyholeOpen,
  "file-spreadsheet": FileSpreadsheet,
  "book-text": BookText,
  "square-terminal": SquareTerminal,
  "rectangle-ellipsis": RectangleEllipsis,
  "file-archive": FileArchive,
  "book-open": BookOpen,
  "hard-drive-upload": HardDriveUpload,
}

export const selectedTint =
  "border-(--qd-color-indigo-400) bg-(--qd-color-indigo-400)/16 light:border-(--qd-color-indigo-600) light:bg-(--qd-color-indigo-600)/10"
export const tint =
  "bg-(--qd-color-indigo-400)/16 light:bg-(--qd-color-indigo-600)/10"
export const indigoText =
  "text-(--qd-color-indigo-400) light:text-(--qd-color-indigo-700)"
// An icon on a circle of its own color, as the Console's Access the Cluster and Getting Started rows draw them
// (design lead, 2026-12-03): the color at 16% behind the icon in dark, its 50 step behind its 600 in light.
export const iconTones = {
  teal: "bg-(--qd-color-teal-500)/16 text-(--qd-color-teal-400) light:bg-(--qd-color-teal-50) light:text-(--qd-color-teal-600)",
  blue: "bg-(--qd-color-blue-500)/16 text-(--qd-color-blue-400) light:bg-(--qd-color-blue-50) light:text-(--qd-color-blue-600)",
  indigo:
    "bg-(--qd-color-indigo-400)/16 text-(--qd-color-indigo-400) light:bg-(--qd-color-indigo-50) light:text-(--qd-color-indigo-600)",
  orange:
    "bg-(--qd-color-orange-500)/16 text-(--qd-color-orange-400) light:bg-(--qd-color-orange-50) light:text-(--qd-color-orange-600)",
} as const
export type IconTone = keyof typeof iconTones

export const indigoIcon =
  "text-(--qd-color-indigo-400) light:text-(--qd-color-indigo-600)"
// A pressed toggle (a provider, a region, a vCPU count): the indigo border over the tint.
export const pressed = cn(
  "text-muted-foreground aria-pressed:text-foreground",
  "aria-pressed:border-(--qd-color-indigo-400) aria-pressed:bg-(--qd-color-indigo-400)/16 light:aria-pressed:border-(--qd-color-indigo-600) light:aria-pressed:bg-(--qd-color-indigo-600)/10"
)
export const statIcon =
  "size-4 shrink-0 text-(--qd-color-blue-400) light:text-(--qd-color-blue-600)"
// A side menu item: secondary gray, the active one on the tint with an indigo icon. Items without a rebuilt screen
// stay still: no hover, no pointer.
export const navButton = cn(
  "text-muted-foreground data-active:bg-(--qd-color-indigo-400)/16 data-active:text-foreground light:data-active:bg-(--qd-color-indigo-600)/10 data-active:[&_svg]:text-(--qd-color-indigo-400) light:data-active:[&_svg]:text-(--qd-color-indigo-600)",
  "aria-disabled:pointer-events-auto aria-disabled:cursor-default aria-disabled:opacity-100 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground"
)

// A status: success in teal on its tint, warning in orange, danger (expired) in red, unknown in gray. The label says it too, so color is never the only cue.
// Each pill sits on its own color, very subtle (16% in dark, the 50 step in light), as in the Console (design lead,
// 2026-12-03). The tint is repeated under dark: because the design system's outline badge sets dark:bg-input/30,
// which otherwise paints every pill the same gray in dark.
export function StatusBadge({
  tone = "success",
  children,
}: {
  tone?: "success" | "neutral" | "warning" | "danger"
  children: React.ReactNode
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        tone === "success" &&
          "bg-(--qd-color-teal-500)/16 text-(--qd-color-teal-400) dark:bg-(--qd-color-teal-500)/16 light:bg-(--qd-color-teal-50) light:text-(--qd-color-teal-800)",
        tone === "warning" &&
          "bg-(--qd-color-orange-500)/16 text-(--qd-color-orange-400) dark:bg-(--qd-color-orange-500)/16 light:bg-(--qd-color-orange-50) light:text-(--qd-color-orange-800)",
        tone === "danger" &&
          "bg-(--qd-color-red-500)/16 text-(--qd-color-red-400) dark:bg-(--qd-color-red-500)/16 light:bg-(--qd-color-red-50) light:text-(--qd-color-red-800)",
        tone === "neutral" && "bg-muted text-muted-foreground dark:bg-muted"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          tone === "success" &&
            "bg-(--qd-color-teal-500) light:bg-(--qd-color-teal-600)",
          tone === "warning" &&
            "bg-(--qd-color-orange-500) light:bg-(--qd-color-orange-600)",
          tone === "danger" &&
            "bg-(--qd-color-red-500) light:bg-(--qd-color-red-600)",
          tone === "neutral" && "bg-muted-foreground"
        )}
      />
      {children}
    </Badge>
  )
}

// A tag: a small pill on the indigo tint (HYBRID) or gray (a plan).
export function Tag({
  tone = "neutral",
  dot,
  children,
}: {
  tone?: "indigo" | "neutral"
  dot?: boolean
  children: React.ReactNode
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        // The tint again under dark:, past the outline badge's dark:bg-input/30 (see StatusBadge).
        tone === "indigo"
          ? cn(tint, "dark:bg-(--qd-color-indigo-400)/16", indigoText)
          : "bg-muted text-muted-foreground dark:bg-muted"
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </Badge>
  )
}

// A page's tabs: a line under the row, the active tab in indigo. Tabs without a rebuilt view are shown, still. On a
// narrow screen the row wraps rather than scrolling sideways.
export function ProductTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  enabled,
  className,
}: {
  tabs: readonly { value: string; label: string }[]
  value: T
  onValueChange?: (value: T) => void
  enabled?: readonly string[]
  className?: string
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(v) => {
        if (!enabled || enabled.includes(v as string)) onValueChange?.(v as T)
      }}
    >
      <TabsList
        variant="line"
        className={cn(
          "h-auto w-full min-w-0 flex-wrap justify-start border-b",
          className
        )}
      >
        {tabs.map((tab) => {
          const live = !enabled || enabled.includes(tab.value)
          return (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              aria-disabled={live ? undefined : true}
              className={cn(
                "flex-none after:bg-(--qd-color-indigo-400) data-active:text-(--qd-color-indigo-400) light:after:bg-(--qd-color-indigo-600) light:data-active:text-(--qd-color-indigo-700)",
                !live &&
                  "cursor-default hover:text-muted-foreground aria-disabled:pointer-events-auto aria-disabled:opacity-100"
              )}
            >
              {tab.label}
            </TabsTrigger>
          )
        })}
      </TabsList>
    </Tabs>
  )
}

// A field's label with the Console's info mark.
export function InfoLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string
  children: React.ReactNode
}) {
  return (
    <FieldLabel htmlFor={htmlFor}>
      {children}
      <Info aria-hidden className="size-3.5 text-muted-foreground" />
    </FieldLabel>
  )
}

// A label over a value, in a <dl>.
export function Stat({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="font-medium text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2">{children}</dd>
    </div>
  )
}
