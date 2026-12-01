"use client"

import * as React from "react"

import { cn } from "@qdrant/design-system/lib/utils"

// An approved brand pattern, drawn by the brand's own pattern engine (brand-assets/patterns) at the box's size, once
// per size and only once it's near the screen, since the engine is slow. Loaded at run time from the studio's /repo
// route as plain ES modules, so the bundler never touches them (as web/patterns/explorations/signature.tsx does).

const PATTERNS = "/repo/brand-assets/patterns"

type Preset = { name: string }
type EngineModule = {
  loadTokens: (url: string) => Promise<unknown>
  loadPreset: (id: string, base: string) => Promise<Preset>
  loadPatternFonts?: (patterns: Preset[]) => Promise<void>
  renderPattern: (
    canvas: HTMLCanvasElement,
    tokens: unknown,
    preset: Preset,
    options: { width: number; height: number; colorway?: number }
  ) => unknown
}

const importAtRuntime = new Function("url", "return import(url)") as (
  url: string
) => Promise<EngineModule>
let engine: Promise<{ mod: EngineModule; tokens: unknown }> | null = null
function loadEngine() {
  engine ??= importAtRuntime(`${PATTERNS}/patterns/index.js`).then(
    async (mod) => ({
      mod,
      tokens: await mod.loadTokens(
        `${PATTERNS}/tokens/placeholder.tokens.json`
      ),
    })
  )
  return engine
}

// One render at a time, so a page of thumbnails doesn't freeze the tab.
let queue: Promise<unknown> = Promise.resolve()

export function BrandPattern({
  preset,
  colorway = 0,
  className,
}: {
  preset: string
  colorway?: number
  className?: string
}) {
  const host = React.useRef<HTMLDivElement>(null)
  const art = React.useRef<HTMLCanvasElement>(null)

  React.useEffect(() => {
    const el = host.current
    const canvas = art.current
    if (!el || !canvas) return
    let alive = true
    let size = ""
    let seen = false

    const render = () => {
      const r = el.getBoundingClientRect()
      // Drawn at up to twice the box for a sharp result, capped so a large box stays quick.
      const scale = Math.min(2, 1200 / Math.max(1, r.width))
      const width = Math.round(r.width * scale)
      const height = Math.round(r.height * scale)
      const key = `${width}x${height}`
      if (width < 2 || height < 2 || key === size) return
      size = key
      queue = queue.then(async () => {
        try {
          const { mod, tokens } = await loadEngine()
          const p = await mod.loadPreset(preset, `${PATTERNS}/presets`)
          await mod.loadPatternFonts?.([p])
          if (!alive) return
          mod.renderPattern(canvas, tokens, p, { width, height, colorway })
          canvas.style.opacity = "1"
        } catch (err) {
          console.warn("Brand pattern", preset, err)
        }
      })
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          seen = true
          render()
        }
      },
      { rootMargin: "400px" }
    )
    io.observe(el)
    let timer = 0
    const ro = new ResizeObserver(() => {
      if (!seen) return
      window.clearTimeout(timer)
      timer = window.setTimeout(render, 200)
    })
    ro.observe(el)
    return () => {
      alive = false
      io.disconnect()
      ro.disconnect()
      window.clearTimeout(timer)
    }
  }, [preset, colorway])

  return (
    <div
      ref={host}
      aria-hidden
      className={cn(
        "absolute inset-0 overflow-hidden bg-neutral-975",
        className
      )}
    >
      <canvas
        ref={art}
        className="size-full opacity-0 transition-opacity duration-500"
      />
    </div>
  )
}
