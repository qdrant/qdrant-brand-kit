import type * as React from "react"
import Image from "next/image"
import {
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  Cloud,
  Database,
  Globe,
  Lock,
  Search,
  Sparkles,
  X,
  Zap,
} from "lucide-react"

import { Button } from "@qdrant/design-system/components/ui/button"
import { Checkbox } from "@qdrant/design-system/components/ui/checkbox"
import { Switch } from "@qdrant/design-system/components/ui/switch"
import { cn } from "@qdrant/design-system/lib/utils"

import { contrast, type Primitives } from "@/lib/color"
import {
  brandRatios,
  feed,
  guideSections,
  productAreas,
  productShares,
  shareLabels,
  websiteShares,
  type BrandRatio,
  type GuideSection,
  type Share,
  type ShareKey,
} from "@/lib/color-guidelines"

import { BrandPattern } from "./brand-pattern"

// The Color page's Guidelines tab: every color guideline in one place, with a visual for each, to review and refine
// (design lead, 2026-11-30). The rules and numbers are in lib/color-guidelines.ts. Every color here is a palette
// variable (--qd-color-*) or a design-system token; the copy is the studio's sample sentence and placeholders.

const SAMPLE = "High-Performance Vector Search at Scale"
const LOGO = "/repo/brand-assets/logo"

type Mode = "dark" | "light"
const modes: Mode[] = ["dark", "light"]

// A palette color by family and step.
const c = (family: string, step: number | string) =>
  `var(--qd-color-${family}-${step})`

export function ColorGuidelines({ primitives }: { primitives: Primitives }) {
  const visuals: Record<string, React.ReactNode> = {
    tiers: <TiersVisual />,
    proportions: <ProportionsVisual />,
    themes: <ThemesVisual />,
    pairings: <PairingsVisual />,
    accessibility: <AccessibilityVisual primitives={primitives} />,
    gradients: <GradientsVisual />,
    "product-areas": <ProductAreasVisual />,
    illustration: <IllustrationVisual />,
    misuse: <MisuseVisual />,
    website: <WebsiteThemeVisual />,
  }

  return (
    <div className="flex flex-col gap-16">
      <nav
        aria-label="Sections"
        className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
      >
        {guideSections.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <span className="font-mono text-xs">
              {String(i + 1).padStart(2, "0")}
            </span>
            {s.title}
            <StatusDot status={s.status} />
          </a>
        ))}
      </nav>

      {guideSections.map((s, i) => (
        <GuideBlock key={s.id} section={s} index={i}>
          {visuals[s.id]}
        </GuideBlock>
      ))}
    </div>
  )
}

const statusLook = {
  decided: {
    label: "Decided",
    dot: "bg-teal-500",
    chip: "bg-(--qd-color-status-success-subtle) text-(--qd-color-status-success-text)",
  },
  review: {
    label: "To review",
    dot: "bg-blue-400",
    chip: "bg-(--qd-color-status-info-subtle) text-(--qd-color-status-info-text)",
  },
  proposed: {
    label: "Proposed",
    dot: "bg-orange-500",
    chip: "bg-(--qd-color-status-warning-subtle) text-(--qd-color-status-warning-text)",
  },
} as const

function StatusDot({ status }: { status: GuideSection["status"] }) {
  return (
    <span
      className={cn("size-1.5 rounded-full", statusLook[status].dot)}
      aria-label={statusLook[status].label}
    />
  )
}

function GuideBlock({
  section,
  index,
  children,
}: {
  section: GuideSection
  index: number
  children: React.ReactNode
}) {
  const kindMark = { must: "Must", never: "Never", suggest: "Suggest" } as const
  return (
    <section
      id={section.id}
      className="flex scroll-mt-20 flex-col gap-6 border-t pt-10"
    >
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase",
              statusLook[section.status].chip
            )}
          >
            {statusLook[section.status].label}
          </span>
          {section.decided && (
            <span className="text-xs text-muted-foreground">
              {section.decided}
            </span>
          )}
        </div>
        <p className="max-w-3xl text-sm text-muted-foreground">
          {section.summary}
        </p>
        {section.review && (
          <p className="w-fit rounded-md border border-dashed px-3 py-1.5 text-xs text-muted-foreground">
            Needs review: {section.review}
          </p>
        )}
      </header>

      {section.rules.length > 0 && (
        <ul className="grid gap-x-8 gap-y-3 text-sm md:grid-cols-2">
          {section.rules.map((r) => (
            <li key={r.lead} className="flex gap-3">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-indigo-400 light:bg-indigo-600" />
              <span>
                {r.kind && (
                  <span className="mr-1.5 font-mono text-[11px] text-muted-foreground uppercase">
                    {kindMark[r.kind]}
                  </span>
                )}
                <span className="font-semibold">{r.lead}</span>{" "}
                <span className="text-muted-foreground">{r.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {children}
    </section>
  )
}

// A visual shown in dark and light, side by side.
function Both({
  children,
  className,
}: {
  children: (mode: Mode) => React.ReactNode
  className?: string
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {modes.map((mode) => (
        <figure key={mode} className="flex min-w-0 flex-col gap-2">
          <figcaption className="font-mono text-xs text-muted-foreground uppercase">
            {mode}
          </figcaption>
          <div
            data-theme={mode}
            className={cn(
              "overflow-hidden rounded-lg border bg-background text-foreground",
              className
            )}
          >
            {children(mode)}
          </div>
        </figure>
      ))}
    </div>
  )
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-mono text-xs text-muted-foreground uppercase">
      {children}
    </h3>
  )
}

function Logo({
  variant,
  className,
}: {
  variant: "dark" | "light" | "white"
  className?: string
}) {
  return (
    <Image
      src={`${LOGO}/qdrant-logo-${variant}.svg`}
      alt="Qdrant"
      width={96}
      height={28}
      className={cn("h-auto w-auto self-start", className)}
    />
  )
}

// ---- 01 Philosophy and tiers -----------------------------------------------------------------------------------------

function Swatches({
  colors,
  className,
}: {
  colors: string[]
  className?: string
}) {
  return (
    <div
      className={cn("flex h-12 overflow-hidden rounded-md border", className)}
    >
      {colors.map((color, i) => (
        <span key={i} className="flex-1" style={{ background: color }} />
      ))}
    </div>
  )
}

// A family and its main step, the one the primitives name as its main color.
type Ramp = [family: string, main: number]
const RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

// Each family's ramp from 50 to 950, one row each, its main step marked. A lone ramp is
// the card's own family, drawn as tall as the neutrals' swatches and without a label.
function Ramps({ ramps }: { ramps: Ramp[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {ramps.map(([family, main]) => (
        <div key={family} className="flex items-center gap-3">
          {/* One ramp is the card's own family: its name is the card's title. */}
          {ramps.length > 1 && (
            <span className="w-12 shrink-0 text-xs text-muted-foreground capitalize">
              {family}
            </span>
          )}
          <div
            className={cn(
              "flex flex-1 overflow-hidden border",
              ramps.length > 1 ? "h-6 rounded-sm" : "h-12 rounded-md"
            )}
          >
            {RAMP_STEPS.map((step) => (
              <span
                key={step}
                title={`${family}-${step}${step === main ? ", main" : ""}`}
                className="flex flex-1 items-center justify-center"
                style={{ background: c(family, step) }}
              >
                {step === main && (
                  <span className="size-1.5 rounded-full bg-neutral-0 ring-1 ring-neutral-1000/40" />
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function TiersVisual() {
  const tiers: {
    name: string
    role: string
    colors?: string[]
    ramps?: Ramp[]
    span?: string
  }[] = [
    {
      name: "Neutrals",
      role: "The canvas: backgrounds, surfaces, text and borders",
      colors: [975, 950, 925, 850, 700, 500, 300, 100, 25, 0].map((s) =>
        c("neutral", s)
      ),
      span: "md:col-span-2",
    },
    {
      name: "Amaranth",
      role: "The brand color: brandmark and primary call to action",
      ramps: [["amaranth", 600]],
    },
    {
      name: "Indigo",
      role: "The secondary color, and the product's accent",
      ramps: [["indigo", 600]],
    },
    {
      name: "Supporting colors",
      role: "Illustration, icons, diagrams, data viz, code, product areas",
      ramps: [
        ["teal", 600],
        ["blue", 400],
        ["cyan", 500],
        ["purple", 700],
        ["green", 600],
        ["orange", 500],
        ["pink", 600],
      ],
    },
    {
      name: "Status",
      role: "Only to say how something went",
      ramps: [
        ["red", 500],
        ["orange", 500],
        ["blue", 400],
        ["teal", 600],
      ],
    },
  ]
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((t) => (
          <div key={t.name} className={cn("flex flex-col gap-2", t.span)}>
            {t.ramps ? (
              <Ramps ramps={t.ramps} />
            ) : (
              <Swatches
                colors={t.colors ?? []}
                className={t.span ? "h-20" : undefined}
              />
            )}
            <span className="text-sm font-semibold">{t.name}</span>
            <span className="text-xs text-muted-foreground">{t.role}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <Caption>The accent follows the context</Caption>
        <div className="grid gap-4 lg:grid-cols-2">
          {(
            [
              {
                context: "marketing",
                name: "Brand and marketing",
                note: "Amaranth is the accent. Indigo is the secondary color: links, nodes, checks and focus.",
              },
              {
                context: "product",
                name: "Product",
                note: "Indigo is the accent. Amaranth only in the logo, so nothing reads as a warning.",
              },
            ] as const
          ).map((p) => (
            <div
              key={p.context}
              data-context={p.context}
              className="flex flex-col gap-4 rounded-lg border bg-card p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-semibold">{p.name}</span>
                <Image
                  src={`${LOGO}/qdrant-brandmark-primary.svg`}
                  alt=""
                  width={20}
                  height={22}
                  className="h-5 w-auto"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Button>Button</Button>
                <Button variant="secondary">Button</Button>
                <span className="inline-flex items-center gap-1 text-sm text-indigo-400 light:text-indigo-700">
                  Link <ChevronRight className="size-4" />
                </span>
                <Checkbox defaultChecked aria-label="Checked" />
                <Switch defaultChecked aria-label="On" />
              </div>
              <p className="text-xs text-muted-foreground">{p.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- 02 Proportions --------------------------------------------------------------------------------------------------

const shareStyle: Record<ShareKey, React.CSSProperties> = {
  neutral: { background: c("neutral", 800) },
  text: { background: c("neutral", 50) },
  indigo: { background: c("indigo", 600) },
  amaranth: { background: c("amaranth", 600) },
  imagery: {
    background: `linear-gradient(90deg, ${c("blue", 900)}, ${c("blue", 600)})`,
  },
  card: { background: c("neutral", 0) },
  supporting: {
    background: `linear-gradient(90deg, ${c("teal", 600)} 0 16.67%, ${c("blue", 400)} 16.67% 33.33%, ${c("purple", 700)} 33.33% 50%, ${c("orange", 500)} 50% 66.67%, ${c("cyan", 500)} 66.67% 83.33%, ${c("pink", 500)} 83.33%)`,
  },
  status: {
    background: `linear-gradient(90deg, ${c("teal", 600)} 0 25%, ${c("orange", 500)} 25% 50%, ${c("red", 500)} 50% 75%, ${c("blue", 400)} 75%)`,
  },
}
const darkLabel: ShareKey[] = ["text", "card"]

function RatioBar({
  shares,
  className,
}: {
  shares: Share[]
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex h-9 gap-px overflow-hidden rounded-md border">
        {shares.map((s) => (
          <span
            key={s.key}
            title={`${shareLabels[s.key]} ${s.value}%`}
            className={cn(
              "flex min-w-1 items-center justify-start overflow-hidden px-2 font-mono text-[11px]",
              darkLabel.includes(s.key) ? "text-neutral-900" : "text-neutral-0"
            )}
            style={{
              ...shareStyle[s.key],
              flexBasis: `${s.value}%`,
              flexGrow: 0,
              flexShrink: 0,
            }}
          >
            {s.value >= 6 ? s.value : ""}
          </span>
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {shares.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-sm border"
              style={shareStyle[s.key]}
            />
            <span className="font-medium">
              {shareLabels[s.key]} {s.value}%
            </span>
            {s.note && <span className="text-muted-foreground">{s.note}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProportionsVisual() {
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-4">
        <Caption>Brand, by colorway</Caption>
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-2">
          {brandRatios.map((r) => (
            <div key={r.id} className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{r.name}</span>
                <span className="text-xs text-muted-foreground">
                  {r.when}. Measured on: {r.measured}.
                </span>
              </div>
              {r.pattern ? (
                <CreativeMock ratio={r} />
              ) : (
                <div className="grid h-24 place-items-center rounded-md border border-dashed text-xs text-muted-foreground">
                  A space image is generated new for each creative
                </div>
              )}
              <RatioBar shares={r.shares} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Caption>
          Brand, across creatives: how often each colorway is used
        </Caption>
        <div className="grid grid-cols-5 gap-2 md:grid-cols-10">
          {feed.map((f, i) => (
            <div
              key={i}
              className="relative aspect-square overflow-hidden rounded-md"
            >
              <BrandPattern preset={f.preset} colorway={f.colorway} />
              <Image
                src={`${LOGO}/qdrant-brandmark-${f.family === "amaranth" ? "white" : "primary"}.svg`}
                alt=""
                width={16}
                height={18}
                className="absolute top-[10%] left-[10%] h-[12%] w-auto"
              />
              <span
                className={cn(
                  "absolute h-[9%] w-[34%] rounded-[3px] bg-amaranth-600",
                  // On an amaranth pattern the button sits top-right, on the pattern's dark part.
                  f.family === "amaranth"
                    ? "top-[10%] right-[10%] ring-1 ring-neutral-0/20"
                    : "bottom-[10%] left-[10%]"
                )}
              />
            </div>
          ))}
        </div>
        <RatioBar
          shares={[
            { key: "indigo", value: 70, note: "7 in 10" },
            { key: "neutral", value: 20, note: "2 in 10" },
            { key: "amaranth", value: 10, note: "1 in 10, with a yes" },
          ]}
          className="max-w-3xl"
        />
      </div>

      <div className="flex flex-col gap-4">
        <Caption>Website, one page</Caption>
        <RatioBar shares={websiteShares} className="max-w-3xl" />
        <Both>{(mode) => <WebsiteMock mode={mode} />}</Both>
      </div>

      <div className="flex flex-col gap-4">
        <Caption>Product, one screen</Caption>
        <RatioBar shares={productShares} className="max-w-3xl" />
        <Both>{(mode) => <ProductMock mode={mode} />}</Both>
      </div>
    </div>
  )
}

// A 1200 by 627 creative, sized in container units: the real pattern, the logo, the sample title and the button.
function CreativeMock({ ratio }: { ratio: BrandRatio }) {
  if (!ratio.pattern) return null
  const amaranth = ratio.id === "amaranth"
  return (
    <div className="@container">
      <div className="color-asset relative aspect-[1200/627] overflow-hidden rounded-md text-neutral-0">
        <BrandPattern
          preset={ratio.pattern.preset}
          colorway={ratio.pattern.colorway}
        />
        {ratio.example === "card" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[2.4cqw]">
            <div className="flex w-[56%] flex-col gap-[1.8cqw] rounded-[0.8cqw] bg-neutral-0 p-[3cqw] text-neutral-900">
              <Logo variant="light" className="h-[2.6cqw]" />
              <h3 className="text-[3.6cqw] leading-[1.1]">{SAMPLE}</h3>
              <span className="h-px bg-neutral-200" />
              <span className="text-[1.6cqw] text-neutral-800">
                Supporting text, one or two lines under the title.
              </span>
            </div>
            <span className="rounded-[0.6cqw] bg-amaranth-600 px-[2.2cqw] py-[1cqw] text-[1.5cqw] font-semibold">
              Button
            </span>
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col gap-[2.4cqw] p-[4.5cqw]">
            <div className="flex items-start justify-between">
              <Logo
                variant={amaranth ? "white" : "dark"}
                className="h-[3.4cqw]"
              />
              {amaranth && (
                <span className="rounded-[0.6cqw] bg-amaranth-600 px-[2cqw] py-[0.9cqw] text-[1.4cqw] font-semibold ring-1 ring-neutral-0/20">
                  Button
                </span>
              )}
            </div>
            <h3 className="mt-[2cqw] max-w-[58%] text-[4.6cqw] leading-[1.06]">
              {SAMPLE}
            </h3>
            <span className="max-w-[55%] text-[1.6cqw] text-neutral-100">
              Supporting text, one or two lines under the title.
            </span>
            {!amaranth && (
              <span className="mt-auto w-fit rounded-[0.6cqw] bg-amaranth-600 px-[2cqw] py-[0.9cqw] text-[1.4cqw] font-semibold">
                Button
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// A text placeholder: a rounded bar in the muted color.
function Bar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "block h-1.5 rounded-full bg-muted-foreground/25",
        className
      )}
    />
  )
}

function Hex({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 10 11.5"
      className={cn("size-2.5", className)}
      style={style}
      aria-hidden
    >
      <path d="M5 0 10 2.9v5.7L5 11.5 0 8.6V2.9z" fill="currentColor" />
    </svg>
  )
}

function IconTile({
  family,
  mode,
  icon: Icon,
  className,
}: {
  family: string
  mode: Mode
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  className?: string
}) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-md border",
        className
      )}
      style={{
        background: c(family, mode === "dark" ? 950 : 100),
        borderColor: c(family, mode === "dark" ? 900 : 200),
        color: c(family, mode === "dark" ? 400 : 600),
      }}
    >
      <Icon className="size-4" strokeWidth={1.75} />
    </span>
  )
}

// A website page in miniature, in the website's proportions: neutral surfaces, indigo marks and links, amaranth only
// on the primary buttons and the brandmark, and supporting colors in icon tiles and a diagram.
function WebsiteMock({ mode }: { mode: Mode }) {
  const link = mode === "dark" ? c("indigo", 400) : c("indigo", 700)
  return (
    <div data-context="marketing" className="color-asset flex flex-col text-sm">
      <div className="flex items-center gap-6 border-b px-6 py-3">
        <Logo variant={mode === "dark" ? "dark" : "light"} className="h-5" />
        <div className="flex flex-1 gap-4">
          <Bar className="w-12" />
          <Bar className="w-10" />
          <Bar className="w-14" />
        </div>
        <Button size="sm">Button</Button>
      </div>

      <div className="relative grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-center gap-6 overflow-hidden px-6 py-10">
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 w-1/2"
          style={{
            background: `radial-gradient(60% 70% at 70% 50%, color-mix(in oklab, ${c("indigo", 600)} ${mode === "dark" ? 35 : 18}%, transparent), transparent)`,
          }}
        />
        <div className="relative flex flex-col gap-4">
          <span
            className="flex items-center gap-2 font-mono text-[11px] uppercase"
            style={{ color: link }}
          >
            <Hex /> Kicker
          </span>
          <h3 className="text-2xl leading-tight">{SAMPLE}</h3>
          <div className="flex flex-col gap-2">
            <Bar className="w-11/12" />
            <Bar className="w-2/3" />
          </div>
          <div className="flex gap-2">
            <Button size="sm">Button</Button>
            <Button size="sm" variant="secondary">
              Button
            </Button>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-3/4">
          <span
            className="absolute inset-[18%] rounded-full"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${c("indigo", 500)}, ${c("indigo", 900)} 70%)`,
            }}
          />
          <span
            className="absolute inset-[2%] rotate-[-17deg] rounded-[50%] border"
            style={{
              borderColor: c("indigo", 400),
              transform: "rotate(-17deg) scaleY(0.32)",
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 border-t px-6 py-6">
        {(
          [
            ["teal", Database],
            ["blue", Globe],
            ["purple", Sparkles],
          ] as const
        ).map(([family, icon]) => (
          <div
            key={family}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4"
          >
            <IconTile family={family} mode={mode} icon={icon} />
            <Bar className="w-2/3 bg-foreground/40" />
            <Bar className="w-full" />
            <span
              className="inline-flex items-center gap-1 text-xs"
              style={{ color: link }}
            >
              Link <ChevronRight className="size-3" />
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 border-t px-6 py-6">
        {["teal", "blue", "indigo", "purple"].map((family, i, all) => (
          <span key={family} className="flex items-center gap-4">
            <span
              className="grid size-9 place-items-center rounded-md border"
              style={{
                borderColor: c(family, mode === "dark" ? 700 : 300),
                background: c(family, mode === "dark" ? 975 : 50),
              }}
            >
              <Hex
                className="size-3"
                style={{ color: c(family, mode === "dark" ? 400 : 600) }}
              />
            </span>
            {i < all.length - 1 && <span className="h-px w-8 bg-border" />}
          </span>
        ))}
      </div>
    </div>
  )
}

// A product screen in miniature: the indigo accent, neutral surfaces, status colors and a chart, and amaranth only in
// the logo.
function ProductMock({ mode }: { mode: Mode }) {
  const statuses = [
    "success",
    "success",
    "warning",
    "success",
    "error",
  ] as const
  return (
    <div
      data-context="product"
      className="grid grid-cols-[148px_minmax(0,1fr)] text-sm"
    >
      <aside className="flex flex-col gap-1 border-r bg-card p-3">
        <Logo
          variant={mode === "dark" ? "dark" : "light"}
          className="mb-3 h-5"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5",
              i === 1 && "bg-muted"
            )}
            style={
              i === 1
                ? { color: c("indigo", mode === "dark" ? 400 : 700) }
                : undefined
            }
          >
            <span className="size-3 rounded-sm bg-current opacity-40" />
            <Bar className={cn("w-16", i === 1 && "bg-current opacity-60")} />
          </span>
        ))}
      </aside>
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold">Section title</span>
          <div className="flex items-center gap-3">
            <Switch defaultChecked aria-label="On" />
            <Button size="sm">Button</Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border bg-card">
          {statuses.map((s, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b px-4 py-2.5 last:border-b-0"
            >
              <Checkbox defaultChecked={i === 1} aria-label="Select" />
              <Bar className="w-24 bg-foreground/40" />
              <Bar className="w-16" />
              <span
                className="ml-auto inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] capitalize"
                style={{
                  background: `var(--qd-color-status-${s}-subtle)`,
                  color: `var(--qd-color-status-${s}-text)`,
                }}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {s}
              </span>
            </div>
          ))}
        </div>
        <div className="flex h-20 items-end gap-2 rounded-lg border bg-card px-4 pt-3 pb-2">
          {[40, 65, 50, 80, 55, 70, 90, 60, 75, 45, 85, 68].map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-t-sm"
              style={{
                height: `${h}%`,
                background: `var(--chart-${(i % 3) + 1})`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- 03 Dark and light -----------------------------------------------------------------------------------------------

function ThemesVisual() {
  const about = {
    dark: {
      feel: "Space, depth, technical confidence",
      where: "The default: creatives, the website and slides",
    },
    light: {
      feel: "Calm, open, made for reading",
      where:
        "The reader's choice on the website, the product by system setting, documents",
    },
  }
  return (
    <Both>
      {(mode) => (
        <div
          data-context="marketing"
          className="color-asset flex flex-col gap-5 p-6"
        >
          <div className="flex items-center justify-between">
            <Logo
              variant={mode === "dark" ? "dark" : "light"}
              className="h-5"
            />
            <span className="font-mono text-[11px] text-muted-foreground uppercase">
              {about[mode].where}
            </span>
          </div>
          <h3 className="text-2xl leading-tight">{about[mode].feel}</h3>
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            {[
              ["Page", "bg-background"],
              ["Card", "bg-card"],
              ["Popover", "bg-popover"],
            ].map(([label, bg]) => (
              <span
                key={label}
                className={cn(
                  "flex h-16 items-end rounded-md border p-2 text-muted-foreground",
                  bg
                )}
              >
                {label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Button size="sm">Button</Button>
            <span
              className="text-sm"
              style={{ color: c("indigo", mode === "dark" ? 400 : 700) }}
            >
              Link
            </span>
            <span className="text-sm text-muted-foreground">
              Supporting text
            </span>
          </div>
        </div>
      )}
    </Both>
  )
}

// ---- 04 Approved pairings --------------------------------------------------------------------------------------------

// A surface in the matrix. Tints differ by theme, so their cells show dark (950) and light (100) side by side.
type Surface = {
  id: string
  name: string
  note?: string
  style?: React.CSSProperties
  tint?: string
  card?: boolean
}
const patternStyle = (family: string) => ({
  background: `linear-gradient(160deg, ${c(family, 975)}, ${c(family, 800)})`,
})
const surfaces: Surface[] = [
  {
    id: "dark",
    name: "Neutral, dark",
    style: { background: c("neutral", 975) },
  },
  {
    id: "light",
    name: "Neutral, light",
    style: { background: c("neutral", 0) },
  },
  {
    id: "indigo-tint",
    name: "Indigo tint",
    note: "950 dark, 100 light",
    tint: "indigo",
  },
  {
    id: "amaranth-tint",
    name: "Amaranth tint",
    note: "950 dark, 100 light",
    tint: "amaranth",
  },
  { id: "indigo", name: "Indigo pattern", style: patternStyle("indigo") },
  { id: "amaranth", name: "Amaranth pattern", style: patternStyle("amaranth") },
  {
    id: "card",
    name: "Light card on a pattern",
    style: patternStyle("indigo"),
    card: true,
  },
]

// A cell: approved or never, an optional note, and what it shows (by theme for a tint).
type Cell = {
  ok: boolean
  note?: string
  render: (mode: Mode) => React.ReactNode
}
const on = (render: (mode: Mode) => React.ReactNode, note?: string): Cell => ({
  ok: true,
  render,
  note,
})
const never = (
  render: (mode: Mode) => React.ReactNode,
  note?: string
): Cell => ({ ok: false, render, note })

const textStep = (family: string, mode: Mode) =>
  c(family, mode === "dark" ? 400 : family === "amaranth" ? 800 : 700)

function PairingsVisual() {
  const title = (color: string) => () => (
    <span className="text-lg font-medium" style={{ color }}>
      Aa
    </span>
  )
  const kicker = (color: (m: Mode) => string) => (m: Mode) => (
    <span
      className="font-mono text-[11px] uppercase"
      style={{ color: color(m) }}
    >
      Kicker
    </span>
  )
  const white = c("neutral", 0)
  const rows: { name: string; cells: Record<string, Cell | undefined> }[] = [
    {
      name: "Titles and body text",
      cells: {
        dark: on(title(c("neutral", 50))),
        light: on(title(c("neutral", 900))),
        "indigo-tint": never(
          (m) => title(textStep("indigo", m))(),
          "Small text only"
        ),
        "amaranth-tint": never(
          (m) => title(textStep("amaranth", m))(),
          "Small text only"
        ),
        indigo: on(title(white)),
        amaranth: on(title(white)),
        card: on(title(c("neutral", 900))),
      },
    },
    {
      name: "Kicker, chip or tag",
      cells: {
        dark: on(kicker(() => c("indigo", 400))),
        light: on(kicker(() => c("indigo", 700))),
        "indigo-tint": on(
          kicker((m) => textStep("indigo", m)),
          "In its family's text color"
        ),
        "amaranth-tint": on(
          kicker((m) => textStep("amaranth", m)),
          "In its family's text color"
        ),
        indigo: on(kicker(() => white)),
        amaranth: on(kicker(() => white)),
        card: on(kicker(() => c("indigo", 700))),
      },
    },
    {
      name: "Button",
      cells: {
        dark: on(() => <PairButton />),
        light: on(() => <PairButton />),
        indigo: on(() => <PairButton />),
        amaranth: never(
          () => <PairButton />,
          "Only on the pattern's dark part"
        ),
        card: on(() => <PairButton />),
      },
    },
    {
      name: "Logo",
      cells: {
        dark: on(() => <Logo variant="dark" className="h-4 self-center" />),
        light: on(() => <Logo variant="light" className="h-4 self-center" />),
        indigo: on(() => <Logo variant="dark" className="h-4 self-center" />),
        amaranth: never(
          () => <Logo variant="dark" className="h-4 self-center" />,
          "The White logo instead"
        ),
        card: on(() => <Logo variant="light" className="h-4 self-center" />),
      },
    },
    {
      name: "Indigo link or mark",
      cells: {
        dark: on(() => <PairLink step={400} />),
        light: on(() => <PairLink step={700} />),
        "indigo-tint": on((m) => <PairLink step={m === "dark" ? 400 : 700} />),
        "amaranth-tint": never((m) => (
          <PairLink step={m === "dark" ? 400 : 700} />
        )),
        indigo: never(() => <PairLink step={400} />, "White instead"),
        amaranth: never(() => <PairLink step={400} />, "White instead"),
        card: on(() => <PairLink step={700} />),
      },
    },
    {
      name: "Icon in a supporting color",
      cells: {
        dark: on(() => <IconTile family="teal" mode="dark" icon={Database} />),
        light: on(() => (
          <IconTile family="teal" mode="light" icon={Database} />
        )),
        "indigo-tint": never(
          (m) => (
            <Database
              className="size-4"
              style={{ color: c("teal", m === "dark" ? 400 : 600) }}
            />
          ),
          "An icon takes its tile's family"
        ),
        "amaranth-tint": never(
          (m) => (
            <Database
              className="size-4"
              style={{ color: c("teal", m === "dark" ? 400 : 600) }}
            />
          ),
          "Never an amaranth tile"
        ),
        indigo: never(
          () => <IconTile family="teal" mode="dark" icon={Database} />,
          "White icons on a pattern"
        ),
        amaranth: never(
          () => <IconTile family="teal" mode="dark" icon={Database} />,
          "White icons on a pattern"
        ),
        card: on(() => <IconTile family="teal" mode="light" icon={Database} />),
      },
    },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-separate border-spacing-2 text-left text-sm">
        <thead>
          <tr>
            <th className="w-36" />
            {surfaces.map((s) => (
              <th key={s.id} className="px-1 align-bottom font-normal">
                <span className="flex flex-col">
                  <span className="font-mono text-[11px] text-muted-foreground uppercase">
                    {s.name}
                  </span>
                  {s.note && (
                    <span className="text-[11px] text-muted-foreground">
                      {s.note}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th className="pr-2 align-middle text-sm font-medium">
                {row.name}
              </th>
              {surfaces.map((s) => {
                const cell = row.cells[s.id]
                return (
                  <td key={s.id} className="align-top">
                    {cell ? (
                      <div className="flex flex-col gap-1.5">
                        <PairCell surface={s} cell={cell} />
                        {cell.note && (
                          <span className="text-[11px] text-muted-foreground">
                            {cell.note}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="grid h-20 place-items-center rounded-md border border-dashed text-[11px] text-muted-foreground">
                        Not used
                      </div>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PairCell({ surface, cell }: { surface: Surface; cell: Cell }) {
  if (surface.tint) {
    const family = surface.tint
    return (
      <div className="relative grid h-20 grid-cols-2 overflow-hidden rounded-md border">
        {modes.map((m) => (
          <span
            key={m}
            className="grid place-items-center"
            style={{ background: c(family, m === "dark" ? 950 : 100) }}
          >
            {cell.render(m)}
          </span>
        ))}
        <Verdict ok={cell.ok} />
      </div>
    )
  }
  return (
    <div
      className="relative grid h-20 place-items-center rounded-md border"
      style={surface.style}
    >
      {surface.card ? (
        <span className="grid h-[70%] w-[80%] place-items-center rounded-sm bg-neutral-0">
          {cell.render("light")}
        </span>
      ) : (
        cell.render(surface.id === "light" ? "light" : "dark")
      )}
      <Verdict ok={cell.ok} />
    </div>
  )
}

function Verdict({ ok }: { ok: boolean }) {
  return (
    <span
      className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full"
      style={{
        background: ok ? c("teal", 600) : c("red", 600),
        color: c("neutral", 0),
      }}
      aria-label={ok ? "Approved" : "Never"}
    >
      {ok ? (
        <Check className="size-3" strokeWidth={3} />
      ) : (
        <X className="size-3" strokeWidth={3} />
      )}
    </span>
  )
}

function PairButton() {
  return (
    <span className="rounded-md bg-amaranth-600 px-3 py-1.5 text-xs font-semibold text-neutral-0">
      Button
    </span>
  )
}

function PairLink({ step }: { step: number }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-sm"
      style={{ color: c("indigo", step) }}
    >
      Link <ChevronRight className="size-4" />
    </span>
  )
}

// ---- 05 Accessibility ------------------------------------------------------------------------------------------------

type Pair = {
  name: string
  fg: [string, string]
  on?: [string, string]
  // adjacent: a link against the text around it, which needs 3:1 or an underline (WCAG 1.4.1).
  kind: "text" | "ui" | "adjacent"
}

const pairs: Pair[] = [
  { name: "Text, primary", fg: ["neutral-50", "neutral-900"], kind: "text" },
  { name: "Text, secondary", fg: ["neutral-500", "neutral-600"], kind: "text" },
  { name: "Link", fg: ["indigo-400", "indigo-700"], kind: "text" },
  { name: "Link, hover", fg: ["indigo-300", "indigo-600"], kind: "text" },
  {
    name: "Link against body text",
    fg: ["indigo-400", "indigo-700"],
    on: ["neutral-50", "neutral-900"],
    kind: "adjacent",
  },
  { name: "Amaranth text", fg: ["amaranth-400", "amaranth-800"], kind: "text" },
  {
    name: "Button label, marketing",
    fg: ["neutral-0", "neutral-0"],
    on: ["amaranth-600", "amaranth-600"],
    kind: "text",
  },
  {
    name: "Button label, product",
    fg: ["neutral-0", "neutral-0"],
    on: ["indigo-600", "indigo-600"],
    kind: "text",
  },
  {
    name: "Primary button on the page",
    fg: ["amaranth-600", "amaranth-600"],
    kind: "ui",
  },
  { name: "Icon, supporting color", fg: ["teal-400", "teal-600"], kind: "ui" },
  { name: "Field border", fg: ["neutral-600", "neutral-500"], kind: "ui" },
]

function AccessibilityVisual({ primitives }: { primitives: Primitives }) {
  const backgrounds: Record<Mode, [string, string][]> = {
    dark: [
      ["Page", "neutral-975"],
      ["Card", "neutral-950"],
    ],
    light: [
      ["Page", "neutral-0"],
      ["Card", "neutral-25"],
    ],
  }
  return (
    <Both>
      {(mode) => {
        const i = mode === "dark" ? 0 : 1
        return (
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 font-mono text-[11px] text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2 font-normal">Pair</th>
                {backgrounds[mode].map(([label, token]) => (
                  <th key={token} className="px-3 py-2 font-normal">
                    On {label.toLowerCase()}{" "}
                    <span className="normal-case">({token})</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {pairs.map((p) => {
                const fg = p.fg[i]!
                const on = p.on?.[i]
                return (
                  <tr key={p.name}>
                    <td className="px-4 py-2">
                      <span className="flex flex-col">
                        <span>{p.name}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {fg}
                          {on ? ` on ${on}` : ""}
                        </span>
                      </span>
                    </td>
                    {backgrounds[mode].map(([, bg]) => {
                      const against = on ?? bg
                      const ratio = contrast(
                        primitives[fg] ?? "#000000",
                        primitives[against] ?? "#000000"
                      )
                      const need = p.kind === "text" ? 4.5 : 3
                      const pass = ratio >= need
                      const large = p.kind === "text" && !pass && ratio >= 3
                      const verdict = pass
                        ? p.kind === "text"
                          ? "AA"
                          : "3:1"
                        : large
                          ? "Large only"
                          : p.kind === "adjacent"
                            ? "Underline"
                            : "Fail"
                      const tone = pass
                        ? "success"
                        : large || p.kind === "adjacent"
                          ? "warning"
                          : "error"
                      return (
                        <td key={bg} className="px-3 py-2">
                          <span className="flex items-center gap-2">
                            <span
                              className="grid h-7 min-w-10 place-items-center rounded border px-1 text-xs font-semibold"
                              style={{
                                background: c(
                                  ...split(p.kind === "adjacent" ? bg : against)
                                ),
                                color: c(...split(fg)),
                              }}
                            >
                              {p.kind === "text" ? (
                                "Aa"
                              ) : p.kind === "adjacent" ? (
                                <span>
                                  <span style={{ color: c(...split(against)) }}>
                                    Aa
                                  </span>{" "}
                                  Aa
                                </span>
                              ) : (
                                <span className="size-3 rounded-sm bg-current" />
                              )}
                            </span>
                            <span className="font-mono text-xs">
                              {ratio.toFixed(1)}
                            </span>
                            <span
                              className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase"
                              style={{
                                background: `var(--qd-color-status-${tone}-subtle)`,
                                color: `var(--qd-color-status-${tone}-text)`,
                              }}
                            >
                              {verdict}
                            </span>
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        )
      }}
    </Both>
  )
}

const split = (token: string) => {
  const at = token.lastIndexOf("-")
  return [token.slice(0, at), token.slice(at + 1)] as [string, string]
}

// ---- 06 Gradients and textures ---------------------------------------------------------------------------------------

function GradientsVisual() {
  const gradients = [
    {
      name: "Indigo depth",
      note: "Indigo 975 to 800, the indigo patterns",
      from: c("indigo", 975),
      to: c("indigo", 800),
      state: "In use",
    },
    {
      name: "Amaranth depth",
      note: "Amaranth 975 to 800, with a yes",
      from: c("amaranth", 975),
      to: c("amaranth", 800),
      state: "In use",
    },
    {
      name: "Night",
      note: "Neutral 1000 to 800, the dark neutral patterns",
      from: c("neutral", 1000),
      to: c("neutral", 800),
      state: "In use",
    },
    {
      name: "Headshot, indigo",
      note: "975 to 700, the pattern's family",
      from: c("indigo", 975),
      to: c("indigo", 700),
      state: "In use",
    },
    {
      name: "Headshot, amaranth",
      note: "975 to 700, the pattern's family",
      from: c("amaranth", 975),
      to: c("amaranth", 700),
      state: "In use",
    },
  ]
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {gradients.map((g) => (
          <GradientCard
            key={g.name}
            name={g.name}
            note={g.note}
            state={g.state}
            background={`linear-gradient(160deg, ${g.from}, ${g.to})`}
          />
        ))}
        <GradientCard
          name="gradient.headshot"
          note="Indigo 900 to 400 at 70%, the token"
          state="Token"
          background="var(--qd-gradient-headshot)"
        />
        <GradientCard
          name="gradient.brand"
          note="Amaranth to indigo. Unused, and it mixes the two accents"
          state="Draft: drop"
          background="var(--qd-gradient-brand)"
          flag
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="relative h-32 overflow-hidden rounded-lg border bg-neutral-975">
          <span
            aria-hidden
            className="absolute inset-0"
            style={{
              background: `radial-gradient(50% 80% at 70% 100%, color-mix(in oklab, ${c("indigo", 600)} 45%, transparent), transparent)`,
            }}
          />
          <span className="absolute bottom-3 left-4 text-xs text-neutral-300">
            A glow in a section, behind the content
          </span>
        </div>
        <div className="relative h-32 overflow-hidden rounded-lg border bg-neutral-975">
          <BrandPattern preset="generative-dash-pattern" colorway={0} />
          <span className="absolute bottom-3 left-4 text-xs text-neutral-100">
            A brand pattern, full bleed
          </span>
        </div>
      </div>
    </div>
  )
}

function GradientCard({
  name,
  note,
  state,
  background,
  flag,
}: {
  name: string
  note: string
  state: string
  background: string
  flag?: boolean
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="h-24 rounded-lg border" style={{ background }} />
      <span className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold">{name}</span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 font-mono text-[10px] uppercase",
            flag
              ? "bg-(--qd-color-status-warning-subtle) text-(--qd-color-status-warning-text)"
              : "bg-muted text-muted-foreground"
          )}
        >
          {state}
        </span>
      </span>
      <span className="text-xs text-muted-foreground">{note}</span>
    </div>
  )
}

// ---- 07 Product areas ------------------------------------------------------------------------------------------------

const productIcons = {
  search: Search,
  cloud: Cloud,
  globe: Globe,
  lock: Lock,
  bot: Bot,
  zap: Zap,
}

function ProductAreasVisual() {
  return (
    <Both>
      {(mode) => (
        <div
          data-context="marketing"
          className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3"
        >
          {productAreas.map((p) => (
            <div key={p.name} className="flex flex-col gap-4 bg-background p-5">
              <div className="flex items-center gap-3">
                <IconTile
                  family={p.family}
                  mode={mode}
                  icon={productIcons[p.icon]}
                  className="size-10"
                />
                <span className="flex flex-col">
                  <span className="text-sm font-semibold">{p.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground uppercase">
                    {p.family}
                  </span>
                </span>
              </div>
              <div className="flex h-3 overflow-hidden rounded-full">
                {(mode === "dark"
                  ? [975, 950, 900, 800, 700, 600, 500, 400, 300]
                  : [50, 100, 200, 300, 400, 500, 600, 700, 800]
                ).map((s) => (
                  <span
                    key={s}
                    className="flex-1"
                    style={{ background: c(p.family, s) }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="flex items-center gap-2">
                    <Hex
                      className="size-3"
                      style={{
                        color: c(p.family, mode === "dark" ? 400 : 600),
                      }}
                    />
                    {i < 2 && (
                      <span
                        className="h-px w-6"
                        style={{
                          background: c(p.family, mode === "dark" ? 800 : 300),
                        }}
                      />
                    )}
                  </span>
                ))}
                <span className="ml-auto flex items-center gap-2">
                  <Button size="sm">Button</Button>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Both>
  )
}

// ---- 08 Illustration, icons and data viz -----------------------------------------------------------------------------

const syntax = [
  ["keyword", "purple"],
  ["function", "blue"],
  ["Type", "teal"],
  ['"string"', "orange"],
  ["42", "green"],
  ["None", "indigo"],
  ["property", "cyan"],
] as const

function IllustrationVisual() {
  const tones = [
    ["indigo", Search],
    ["teal", Database],
    ["blue", Globe],
    ["purple", Sparkles],
    ["cyan", Bot],
    ["green", Zap],
    ["orange", Cloud],
  ] as const
  const heights = [72, 54, 88, 40, 64, 80, 48, 60]
  const charts = [
    {
      name: "Creatives today: dataviz 1 to 8",
      bars: [
        "amaranth",
        "indigo",
        "teal",
        "blue",
        "orange",
        "purple",
        "green",
        "cyan",
      ].map((f) => c(f, 600)),
    },
    {
      name: "Product today: chart 1 to 5",
      bars: [
        c("teal", 600),
        c("blue", 400),
        c("orange", 500),
        c("purple", 700),
        c("green", 600),
      ],
    },
    {
      name: "Draft: one order for both",
      bars: ["teal", "blue", "orange", "purple", "green", "cyan"].map((f) =>
        c(f, 600)
      ),
    },
    {
      name: "Draft: a comparison, Qdrant in indigo",
      bars: [
        c("indigo", 600),
        c("neutral", 600),
        c("neutral", 600),
        c("neutral", 600),
      ],
    },
  ]
  return (
    <div className="flex flex-col gap-8">
      <Both>
        {(mode) => (
          <div className="flex flex-col gap-6 p-6">
            <div className="flex flex-wrap gap-3">
              {tones.map(([family, icon]) => (
                <IconTile
                  key={family}
                  family={family}
                  mode={mode}
                  icon={icon}
                  className="size-10"
                />
              ))}
            </div>
            <DiagramSketch mode={mode} />
            <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-md border bg-card px-4 py-3 font-mono text-xs">
              {syntax.map(([word, family]) => (
                <span
                  key={word}
                  style={{ color: c(family, mode === "dark" ? 300 : 700) }}
                >
                  {word}
                </span>
              ))}
              <span className="text-muted-foreground"># comment</span>
            </div>
          </div>
        )}
      </Both>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {charts.map((set) => (
          <div key={set.name} className="flex flex-col gap-3">
            <Caption>{set.name}</Caption>
            <div className="flex h-32 items-end gap-2 rounded-lg border bg-card px-4 pt-4 pb-2">
              {set.bars.map((color, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-sm"
                  style={{
                    height: `${set.name.includes("comparison") ? [90, 55, 48, 38][i] : (heights[i] ?? 50)}%`,
                    background: color,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// A diagram in the website's way: depth in indigo, lines and labels in neutrals, and one amaranth mark on the result
// that matters.
function DiagramSketch({ mode }: { mode: Mode }) {
  const dark = mode === "dark"
  const nodes = [
    { x: 8, y: 50 },
    { x: 30, y: 22 },
    { x: 30, y: 78 },
    { x: 54, y: 36 },
    { x: 54, y: 66 },
    { x: 78, y: 50, top: true },
  ]
  const links = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [1, 4],
  ]
  return (
    <div
      className="relative h-32 overflow-hidden rounded-md border"
      style={{
        background: `radial-gradient(70% 90% at 60% 50%, ${c("indigo", dark ? 950 : 50)}, transparent)`,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        {links.map(([a, b], i) => {
          const p = nodes[a!]!
          const q = nodes[b!]!
          return (
            <line
              key={i}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke={c("neutral", dark ? 700 : 300)}
              strokeWidth={0.6}
              vectorEffect="non-scaling-stroke"
            />
          )
        })}
      </svg>
      {nodes.map((n, i) => (
        <span
          key={i}
          className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{
            left: `${n.x}%`,
            top: `${n.y}%`,
            background: n.top
              ? c("amaranth", dark ? 500 : 600)
              : c(
                  "indigo",
                  dark
                    ? [800, 600, 600, 400, 400][i]!
                    : [200, 400, 400, 600, 600][i]!
                ),
            borderColor: n.top
              ? c("amaranth", dark ? 300 : 700)
              : c("indigo", dark ? 400 : 600),
          }}
        />
      ))}
      <span className="absolute right-[6%] bottom-2 font-mono text-[10px] text-muted-foreground uppercase">
        Top result
      </span>
    </div>
  )
}

// ---- 09 Misuse -------------------------------------------------------------------------------------------------------

function MisuseVisual() {
  const items: { title: string; text: string; render: React.ReactNode }[] = [
    {
      title: "Text on a flat amaranth fill",
      text: "Amaranth is an accent. Text sits on neutrals or a dark pattern.",
      render: (
        <div className="flex h-full flex-col justify-center gap-1 bg-amaranth-600 px-4 text-neutral-0">
          <span className="text-base leading-tight font-medium">{SAMPLE}</span>
        </div>
      ),
    },
    {
      title: "A gradient on text",
      text: "Titles and labels are flat.",
      render: (
        <div className="grid h-full place-items-center bg-neutral-975 px-4">
          <span
            className="bg-clip-text text-lg leading-tight font-semibold text-transparent"
            style={{ backgroundImage: "var(--qd-gradient-brand)" }}
          >
            {SAMPLE}
          </span>
        </div>
      ),
    },
    {
      title: "Amaranth on amaranth",
      text: "On an amaranth pattern, the White logo, never the red brandmark.",
      render: (
        <div
          className="grid h-full place-items-center"
          style={{
            background: `linear-gradient(160deg, ${c("amaranth", 900)}, ${c("amaranth", 700)})`,
          }}
        >
          <Image
            src={`${LOGO}/qdrant-logo-dark.svg`}
            alt=""
            width={96}
            height={28}
            className="h-7 w-auto"
          />
        </div>
      ),
    },
    {
      title: "Amaranth icons",
      text: "Icons take indigo or a supporting color, never amaranth. Same for code and charts.",
      render: (
        <div className="grid h-full place-items-center bg-neutral-975">
          <IconTile
            family="amaranth"
            mode="dark"
            icon={Sparkles}
            className="size-12 [&_svg]:size-6"
          />
        </div>
      ),
    },
    {
      title: "Red for emphasis",
      text: "Red says something went wrong. A highlight takes the accent.",
      render: (
        <div className="flex h-full flex-col justify-center gap-2 bg-neutral-975 px-4">
          <span
            className="w-fit rounded-full px-2 py-0.5 font-mono text-[11px] uppercase"
            style={{ background: c("red", 950), color: c("red", 200) }}
          >
            New
          </span>
          <Bar className="w-3/4 bg-neutral-0/40" />
        </div>
      ),
    },
    {
      title: "A brand color faded with opacity",
      text: "For a softer tint, use a step of the ramp: amaranth-950 on dark, 100 on light.",
      render: (
        <div className="grid h-full place-items-center bg-neutral-975">
          <span
            className="h-16 w-2/3 rounded-md"
            style={{ background: c("amaranth", 600), opacity: 0.35 }}
          />
        </div>
      ),
    },
    {
      title: "Two accents side by side",
      text: "One accent per context: amaranth in marketing, indigo in product.",
      render: (
        <div className="flex h-full items-center justify-center gap-2 bg-neutral-975">
          <span className="rounded-md bg-amaranth-600 px-3 py-1.5 text-xs font-semibold text-neutral-0">
            Button
          </span>
          <span className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-neutral-0">
            Button
          </span>
        </div>
      ),
    },
    {
      title: "Indigo marks on indigo",
      text: "On an indigo pattern, links, marks and icons are white.",
      render: (
        <div
          className="flex h-full items-center justify-center gap-3"
          style={{
            background: `linear-gradient(160deg, ${c("indigo", 975)}, ${c("indigo", 800)})`,
          }}
        >
          <span
            className="inline-flex items-center gap-1 text-sm"
            style={{ color: c("indigo", 400) }}
          >
            Link <ArrowRight className="size-4" />
          </span>
        </div>
      ),
    },
    {
      title: "A link told only by its color",
      text: "In running text a link is underlined: indigo alone is under 3:1 against the text around it.",
      render: (
        <div className="flex h-full items-center bg-neutral-0 px-5 text-sm leading-relaxed text-neutral-900">
          <span>
            Body text with a{" "}
            <span style={{ color: c("indigo", 700) }}>link inside it</span> and
            more text after it.
          </span>
        </div>
      ),
    },
    {
      title: "A color outside the palette",
      text: "No hex values, and no color that isn't in primitives/colors. Tailwind's default palette is off.",
      render: (
        <div className="grid h-full place-items-center bg-neutral-975 font-mono text-sm text-neutral-400 line-through">
          color: #FF5733
        </div>
      ),
    },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((m) => (
        <div key={m.title} className="flex flex-col gap-2">
          <div className="relative h-32 overflow-hidden rounded-lg border">
            {m.render}
            <Verdict ok={false} />
          </div>
          <span className="text-sm font-semibold">{m.title}</span>
          <span className="text-xs text-muted-foreground">{m.text}</span>
        </div>
      ))}
    </div>
  )
}

// ---- 10 The website's color theme ------------------------------------------------------------------------------------

// A qdrant.tech page from top to bottom, with where color appears in each band: color peaks at the hero and the
// closing call to action, and stays in icon tiles, diagrams and code in between.
function WebsiteThemeVisual() {
  return (
    <Both>
      {(mode) => {
        const dark = mode === "dark"
        const link = c("indigo", dark ? 400 : 700)
        const bands: {
          name: string
          colors: string
          body: React.ReactNode
          raised?: boolean
        }[] = [
          {
            name: "Navbar",
            colors: "Neutral, the amaranth button",
            body: (
              <div className="flex items-center gap-4">
                <Logo
                  variant={dark ? "dark" : "light"}
                  className="h-4 self-center"
                />
                <Bar className="w-10" />
                <Bar className="w-8" />
                <span className="ml-auto">
                  <Button size="sm">Button</Button>
                </span>
              </div>
            ),
          },
          {
            name: "Hero",
            colors:
              "The Space pattern's indigo light, an amaranth primary button",
            body: (
              <div className="relative flex items-center gap-4 py-3">
                <span
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(40% 90% at 80% 60%, color-mix(in oklab, ${c("indigo", 600)} ${dark ? 40 : 20}%, transparent), transparent)`,
                  }}
                />
                <div className="relative flex flex-1 flex-col gap-2">
                  <span
                    className="flex items-center gap-1.5 font-mono text-[10px] uppercase"
                    style={{ color: link }}
                  >
                    <Hex className="size-2" /> Kicker
                  </span>
                  <Bar className="h-2.5 w-3/4 bg-foreground/50" />
                  <div className="flex gap-2 pt-1">
                    <Button size="sm">Button</Button>
                    <Button size="sm" variant="secondary">
                      Button
                    </Button>
                  </div>
                </div>
              </div>
            ),
          },
          {
            name: "Proof",
            colors: "Neutral: logos in one color",
            body: (
              <div className="flex justify-between gap-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Bar key={i} className="h-2 w-12" />
                ))}
              </div>
            ),
          },
          {
            name: "Features",
            colors:
              "Neutral cards, icon tiles in the page's family, indigo links",
            body: (
              <div className="grid grid-cols-3 gap-2">
                {["teal", "teal", "teal"].map((family, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-md border bg-card p-2"
                  >
                    <IconTile
                      family={family}
                      mode={mode}
                      icon={Cloud}
                      className="size-6 [&_svg]:size-3"
                    />
                    <span className="text-[10px]" style={{ color: link }}>
                      Link
                    </span>
                  </div>
                ))}
              </div>
            ),
          },
          {
            name: "Diagram",
            colors: "Indigo depth, the page's family second, one amaranth mark",
            body: (
              <div className="flex items-center justify-center gap-3">
                {[
                  c("indigo", dark ? 600 : 400),
                  c("teal", dark ? 500 : 600),
                  c("indigo", dark ? 400 : 600),
                  c("amaranth", dark ? 500 : 600),
                ].map((color, i, all) => (
                  <span key={i} className="flex items-center gap-3">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: color }}
                    />
                    {i < all.length - 1 && (
                      <span className="h-px w-8 bg-border" />
                    )}
                  </span>
                ))}
              </div>
            ),
          },
          {
            name: "Code",
            colors: "Syntax colors on a neutral panel",
            body: (
              <div className="flex gap-2 rounded-md border bg-card px-3 py-1.5 font-mono text-[10px]">
                {syntax.slice(0, 5).map(([word, family]) => (
                  <span
                    key={word}
                    style={{ color: c(family, dark ? 300 : 700) }}
                  >
                    {word}
                  </span>
                ))}
              </div>
            ),
          },
          {
            name: "Closing call to action",
            colors: "The last peak: a raised band, an amaranth button",
            raised: true,
            body: (
              <div className="flex items-center justify-between gap-4 py-1">
                <Bar className="h-2.5 w-1/2 bg-foreground/50" />
                <Button size="sm">Button</Button>
              </div>
            ),
          },
          {
            name: "Footer",
            colors: "Neutral",
            body: (
              <div className="flex gap-6">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col gap-1.5">
                    <Bar className="w-10" />
                    <Bar className="w-8" />
                  </div>
                ))}
              </div>
            ),
          },
        ]
        return (
          <div data-context="marketing" className="flex flex-col text-sm">
            {bands.map((b) => (
              <div
                key={b.name}
                className={cn(
                  "grid grid-cols-[132px_minmax(0,1fr)] items-center gap-4 border-b px-5 py-3 last:border-b-0",
                  b.raised && "bg-card"
                )}
              >
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold">{b.name}</span>
                  <span className="text-[10px] leading-snug text-muted-foreground">
                    {b.colors}
                  </span>
                </span>
                {b.body}
              </div>
            ))}
          </div>
        )
      }}
    </Both>
  )
}
