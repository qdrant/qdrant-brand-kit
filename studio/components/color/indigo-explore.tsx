"use client"

import { Switch } from "@qdrant/design-system/components/ui/switch"

import { hsbHue, indigoSteps } from "@/lib/indigo-explore"
import { setPrototype, useActivePrototypes } from "@/lib/prototypes"

// A bluer indigo beside today's (design lead, 2026-12-03, exploring): both ramps with each step's HSB hue, as Figma
// shows it, and the switch that puts the bluer one across the studio, the website previews and the product screens.
export function IndigoExplore() {
  const on = useActivePrototypes().includes("bluer-indigo")
  const rows = [
    { name: "Today", key: "today" as const, note: "indigo-600 at HSB hue 248°" },
    { name: "Bluer (A)", key: "bluer" as const, note: "indigo-600 at HSB hue 241°, every step 5° toward blue in OKLCH" },
  ]
  return (
    <section className="flex flex-col gap-4 rounded-lg border p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-1">
          <span className="font-mono text-xs text-muted-foreground uppercase">Exploring</span>
          <span className="text-sm font-semibold">A bluer indigo</span>
          <span className="text-sm text-muted-foreground">
            Same lightness and chroma per step, the hue turned toward blue. The switch puts it on every page of the
            studio (components, the website, the product); brand patterns keep today&apos;s indigo.
          </span>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={on} onCheckedChange={(v) => setPrototype("bluer-indigo", v)} />
          Use the bluer indigo
        </label>
      </div>

      {rows.map((row) => (
        <div key={row.key} className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold">{row.name}</span>
            <span className="text-xs text-muted-foreground">{row.note}</span>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {indigoSteps.map((s) => {
              const hex = s[row.key]
              return (
                <div key={s.step} className="flex flex-col gap-1">
                  <span
                    className="h-12 rounded-sm border"
                    style={{ background: hex, outline: s.step === 600 ? "2px solid var(--foreground)" : undefined }}
                    title={`indigo-${s.step} ${hex}`}
                  />
                  <span className="font-mono text-[11px] text-muted-foreground">{s.step}</span>
                  <span className="font-mono text-[11px]">{hsbHue(hex)}°</span>
                  <span className="hidden font-mono text-[10px] text-muted-foreground xl:block">{hex}</span>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-3">
        {rows.map((row) => {
          const s600 = indigoSteps.find((s) => s.step === 600)!
          const s400 = indigoSteps.find((s) => s.step === 400)!
          const s950 = indigoSteps.find((s) => s.step === 950)!
          return (
            <div
              key={row.key}
              className="flex items-center gap-3 rounded-md border px-4 py-3"
              style={{ background: s950[row.key] }}
            >
              <span className="font-mono text-[11px] text-neutral-400 uppercase">{row.name}</span>
              <span
                className="rounded-md px-3 py-1.5 text-sm font-medium text-neutral-0"
                style={{ background: s600[row.key] }}
              >
                Button
              </span>
              <span className="text-sm" style={{ color: s400[row.key] }}>
                Link
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
