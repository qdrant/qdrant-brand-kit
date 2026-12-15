// The Planet ring's dust (planet-ring.tsx), painted the same way by every pattern made of it: the vector flows
// (vector-flow.tsx) and the footer's wordmark (wordmark-dust.tsx), so a change to how the dust looks reaches all of
// them (design lead, 2026-12-12).
//
// A particle has a weight (0 to 1, mostly light) and a core (0 at its shape's edge or far side, 1 at its middle and
// near side). Tiny squares in six strengths and three colors: a deep, darker indigo at the shape's edges and far side,
// for depth (design lead, 2026-12-12); indigo mixed toward the bright tone in between; and the brightest mix for the
// heaviest particles. Only a few of the heaviest glow, a small soft halo under the sharp square, about 7 in 100 at
// the core and 3 at the edges; every other particle is a plain square, as before the glows (after a reference of
// glowing star dust, design lead, 2026-12-12: one in ten near the core glowed earlier that day, too many).
// Two darker shades still on a shape's lower side, a shadow under it, so it reads as a 3D body lit from above
// (design lead, 2026-12-12): shadow 0 on its upper half, rising to 1 at its lower edge, the darker of the two there.

import { rgb } from "../../visuals/scene"

const SHADES = 6
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + ((b[i] ?? v) - v) * k)
const css = (c: number[], o: number) => `rgb(${c.map(Math.round).join(" ")} / ${o})`

// A soft round light, drawn once per color and stamped where a particle glows.
function sprite(color: number[]) {
  const n = 32
  const c = document.createElement("canvas")
  c.width = c.height = n
  const g = c.getContext("2d")
  if (!g) return c
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  grad.addColorStop(0, css(color, 0.9))
  grad.addColorStop(0.25, css(color, 0.35))
  grad.addColorStop(1, css(color, 0))
  g.fillStyle = grad
  g.fillRect(0, 0, n, n)
  return c
}

// How bright a particle is from its weight and core, before a pattern's own fades (ends, depth).
export const dustStrength = (wgt: number, core: number) => Math.min(1, (0.22 + 0.78 * wgt) * (0.4 + 0.75 * core))

// A particle's weight, heavier toward the core: rand^(3 - 1.8 core).
export const dustWeight = (r: number, core: number) => r ** (3 - 1.8 * core)

// How the dust meets the pointer. "part" (every page but Home B): it parts around the pointer, 26px at its center,
// gone by about 90px, and settles back. "vectors" (Home B, design lead, 2026-12-12): a magnet instead, a gentle pull
// toward the pointer, at most about 5px, gone by about 120px (design lead, 2026-12-12: less strong; about 10px before); and every particle is a vector the pointer can pick (see
// DustPainter's focus). A page asks for vectors with data-dust-hover="vectors" on its root; read at most twice a
// second.
export type DustHover = "part" | "vectors"
let hoverMode: DustHover = "part"
let hoverRead = -1e9
export function dustHover(): DustHover {
  if (typeof document === "undefined") return "part"
  const now = performance.now()
  if (now - hoverRead > 500) {
    hoverRead = now
    hoverMode = document.querySelector('[data-dust-hover="vectors"]') ? "vectors" : "part"
  }
  return hoverMode
}

// The pointer's move on a particle dx, dy from it (the particle minus the pointer), at hover 0 to 1.
export function dustMove(dx: number, dy: number, hover: number): [number, number] {
  if (hover < 0.01) return [0, 0]
  const d = Math.hypot(dx, dy)
  if (d === 0) return [0, 0]
  if (dustHover() === "vectors") {
    // A fraction of the way to the pointer, never past it: the most, about 5px, at about 85px.
    const pull = hover * 0.1 * Math.exp(-((d / 120) ** 2))
    return [-dx * pull, -dy * pull]
  }
  const push = hover * 26 * Math.exp(-((d / 90) ** 2))
  return [(dx / d) * push, (dy / d) * push]
}

// The pointer's focus on a vector, a spider (Home B, design lead, 2026-12-12, after a reference of a picked point
// coordinates), in the hero chart's material so the two read as one set (design lead, 2026-12-12; amaranth, then the
// highest-contrast tone, earlier that day): the brighter particle nearest the pointer, within 40px, becomes one of the
// chart's points, a 6px indigo square with a faint indigo glow, and three legs, 1px lines in the chart's indigo, reach
// out from it to brighter particles around it, each foot a 6px indigo square too. Its frame is not drawn here: it's
// the page's cursor frame (visuals/dust-cursor.tsx), in the cards' tray material, which also wraps the buttons; it
// shows while dustCursor.spider is recent, and over a button dustCursor.paused lets the spider go. The point follows the
// pointer, gliding from particle to particle as it moves, and stays while the pointer is over the particles. The legs
// skip the 4 nearest, so they reach out to the 5th and on, spread around it at least 70 degrees apart; a leg holds its
// foot until it's stretched past 130px or squeezed under 24px, then lets go and steps to a new one, as a spider walks.
// The page's space background (visuals/dust-stars.tsx) has no spider: its stars only move under the pointer, as every dust pattern's
// (design lead, 2026-12-12; they took one where no other dust layer had a vector under the pointer earlier that day).
// indigo: the chart's indigo (p["series-1"], the same as --web-indigo); ink: the text-like tone the glass is mixed
// from (p.star), near white on dark and dark on light.
export type DustFocus = {
  x: number
  y: number
  inside: boolean
  t: number
  indigo: string
  ink: string
  // field: the layer is a pattern field (.web-field in web.css, the hero's wave). On a vectors page that field is at
  // full opacity, and the particles take its 70% (60% on light) here instead, so the spider is drawn at the chart's
  // full indigo, not dimmed with them.
  field?: boolean
  still?: boolean
  // bare: the pick only, for the page's cursor frame and its vector label, with no spider drawn and nothing pinned
  // (the home hero's vector planet, design lead, 2026-12-15).
  bare?: boolean
}
// A leg: its foot (a particle's id), and how far it has grown out, 0 to 1; out: whether it's growing or letting go.
type Leg = { id: number; grow: number; out: boolean }
// Shared with the page's cursor frame (visuals/dust-cursor.tsx): spider, when any dust layer last had a vector
// pinned under the pointer (performance.now()); paused, set by the frame while the pointer is on a button, so no
// spider shows there; vector, the pinned particle's vector, for the frame's label.
// wake: the cursor frame (visuals/dust-cursor.tsx) sleeps once it has settled; a picked vector wakes it.
export const dustCursor: { spider: number; paused: boolean; vector: string; wake?: () => void } = { spider: -1e9, paused: false, vector: "" }

// A particle's vector, as the docs and the footer CTA's globe write one (visuals/vector-globe.tsx): three values from
// -1 to 1 to one decimal, [-0.5, 0.9, 0.0], the same for a particle every time (from its id).
function vectorOf(id: number) {
  const c = [1, 2, 3].map((k) => {
    const x = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453
    const v = (x - Math.floor(x)) * 2 - 1
    return (Math.abs(v) < 0.05 ? 0 : v).toFixed(1)
  })
  return `[${c.join(", ")}]`
}
// The particles a pointer can pick: the brighter ones, so a picked vector and its links stand out from the flow.
const PICKABLE_WEIGHT = 0.5
const PICKABLE_STRENGTH = 0.2

export class DustPainter {
  private paths: Path2D[] = []
  private glows: number[] = []
  private key = ""
  private colors: string[][] = []
  private sprites: HTMLCanvasElement[] = []
  // This frame's pickable vectors: x, y, id; and the focus: the picked id, its neighbors', how far it's faded in.
  private picks: number[] = []
  private picking = false
  private active = -1
  private pinned = false
  // Where the pointer was when it picked the pinned one.
  private ax = 0
  private ay = 0
  private fx = 0
  private fy = 0
  private legs: Leg[] = []
  private fade = 0
  private last = -1

  begin() {
    this.paths = Array.from({ length: SHADES * 5 }, () => new Path2D())
    this.glows = []
    this.picks = []
    this.picking = dustHover() === "vectors"
  }

  // scale: the pattern's size factor for this particle (depth, the shape's own size); shadow: 0 to 1, how far into
  // the shape's lower, shadowed side it is; id: the particle's own number in its pattern, the same from frame to frame,
  // so the pointer's focus can follow it.
  add(x: number, y: number, wgt: number, core: number, strength: number, scale = 1, shadow = 0, id = -1) {
    if (strength < 0.04) return
    if (this.picking && id >= 0 && wgt > PICKABLE_WEIGHT && strength > PICKABLE_STRENGTH) this.picks.push(x, y, id)
    // In shadow, a little stronger, so the darker shades still show as a body and not as a gap.
    const shade = Math.min(SHADES - 1, Math.floor(strength * (1 + 0.35 * shadow) * SHADES))
    // 0 deep, 1 between, 2 bright; 3 and 4 the two shadow shades, the glowing particles left lit.
    const lit = wgt > 0.5 && core > 0.25 ? 2 : core < 0.45 ? 0 : 1
    const tier = wgt > 0.92 || shadow < 0.3 ? lit : shadow < 0.65 ? 3 : 4
    const sz = ((1.3 + 1.6 * wgt) / 2) * scale
    this.paths[tier * SHADES + shade]?.rect(x - sz / 2, y - sz / 2, sz, sz)
    if (wgt > 0.92) this.glows.push(x, y, (2.5 + 3.5 * wgt) * scale, strength * (0.18 + 0.32 * core), tier)
  }

  // glow and bright: the palette's tones (p.glow, p.bright); focus: the pointer, for the vectors' focus (Home B).
  end(ctx: CanvasRenderingContext2D, glow: string, bright: string, focus?: DustFocus) {
    const key = `${glow}|${bright}`
    if (key !== this.key) {
      this.key = key
      const main = rgb(glow)
      const hot = rgb(bright)
      // The deep shade: the indigo at half its lightness, darker in both themes.
      // The two shadow shades: the indigo mixed toward a deep indigo (indigo 950), halfway and most of the way, so the
      // shadow stays a color in both themes, never grey (toward black at first, design lead, 2026-12-12).
      const deep = [30, 27, 75]
      const tiers = [
        main.map((v) => v * 0.5),
        mix(main, hot, 0.35),
        mix(main, hot, 0.8),
        mix(main, deep, 0.45),
        mix(main, deep, 0.7),
      ]
      this.colors = tiers.map((c) => Array.from({ length: SHADES }, (_, s) => css(c, (s + 0.5) / SHADES)))
      this.sprites = tiers.map(sprite)
    }
    // A field's dimming, on a vectors page (see DustFocus.field): light theme when the ink is dark.
    const ink = focus ? rgb(focus.ink) : [255, 255, 255]
    const dim = focus?.field && this.picking ? (ink[0]! + ink[1]! + ink[2]! < 384 ? 0.6 : 0.7) : 1
    // The glows first, under the particles' sharp squares.
    for (let i = 0; i < this.glows.length; i += 5) {
      const r = this.glows[i + 2] ?? 0
      const img = this.sprites[this.glows[i + 4] ?? 1]
      if (!img) continue
      ctx.globalAlpha = (this.glows[i + 3] ?? 0) * dim
      ctx.drawImage(img, (this.glows[i] ?? 0) - r, (this.glows[i + 1] ?? 0) - r, r * 2, r * 2)
    }
    ctx.globalAlpha = dim
    this.paths.forEach((path, i) => {
      ctx.fillStyle = this.colors[Math.floor(i / SHADES)]?.[i % SHADES] ?? "transparent"
      ctx.fill(path)
    })
    ctx.globalAlpha = 1
    if (focus && (this.picking || this.fade > 0)) this.focus(ctx, focus)
  }

  // For a layer that paints its own particles (the home hero's vector planet, its ring; design lead, 2026-12-15): it
  // offers a particle as a vector the pointer can pick, after begin(), and draws only the spider with spider(), or
  // nothing with focus.bare (the pick for the cursor frame alone).
  pick(x: number, y: number, id: number) {
    if (this.picking) this.picks.push(x, y, id)
  }

  spider(ctx: CanvasRenderingContext2D, focus: DustFocus) {
    if (this.picking || this.fade > 0) this.focus(ctx, focus)
  }

  // Where a pattern draws a particle while the pointer has it pinned (Home B): the pointer's place, or null for any
  // other particle. A pattern holds that particle there (its offset set to reach it, so it eases back into its flow
  // when let go) and stops moving it along its flow.
  pin(id: number): [number, number] | null {
    return this.pinned && id === this.active ? [this.fx, this.fy] : null
  }

  private find(id: number) {
    for (let i = 0; i < this.picks.length; i += 3) if (this.picks[i + 2] === id) return i
    return -1
  }

  private focus(ctx: CanvasRenderingContext2D, f: DustFocus) {
    const dt = this.last < 0 ? 0 : Math.min(0.1, Math.max(0, f.t - this.last))
    this.last = f.t
    const P = this.picks
    // The particle under the pointer: the nearest within 40px. Once picked it's pinned (design lead, 2026-12-12): it
    // leaves its flow, comes to the pointer in about a tenth of a second and stays there, following it, until the
    // pointer has moved 32px from where it picked it; then it's let go, easing back into its flow, and the next nearest
    // is picked.
    let best = -1
    if (f.inside && !dustCursor.paused) {
      if (this.pinned && this.find(this.active) >= 0 && Math.hypot(f.x - this.ax, f.y - this.ay) < 32) best = this.active
      else {
        let bestD = 40
        for (let i = 0; i < P.length; i += 3) {
          const d = Math.hypot(P[i]! - f.x, P[i + 1]! - f.y)
          if (d < bestD && P[i + 2] !== this.active) {
            bestD = d
            best = P[i + 2]!
          }
        }
        if (best < 0 && this.find(this.active) >= 0) best = this.active
        if (best >= 0) {
          this.ax = f.x
          this.ay = f.y
          if (best !== this.active || this.fade === 0) {
            const j = this.find(best)
            this.fx = P[j]!
            this.fy = P[j + 1]!
          }
        }
      }
    }
    if (best >= 0) {
      dustCursor.spider = performance.now()
      dustCursor.vector = vectorOf(best)
      dustCursor.wake?.()
    }
    if (best >= 0) {
      // Pinned: it eases onto the pointer and follows it.
      const k = f.still ? 1 : Math.min(1, dt * 16)
      this.fx += (f.x - this.fx) * k
      this.fy += (f.y - this.fy) * k
      this.active = best
      this.pinned = true
      this.fade = f.still ? 1 : Math.min(1, this.fade + dt / 0.2)
    } else {
      this.pinned = false
      this.fade = f.still ? 0 : Math.max(0, this.fade - dt / 0.3)
      if (this.fade === 0) {
        this.active = -1
        this.legs = []
        return
      }
    }
    if (f.bare) {
      this.pinned = false
      this.fade = 0
      return
    }
    const on = best >= 0
    const x = this.fx
    const y = this.fy
    this.step(x, y, on, dt, f.still)
    const a = this.fade
    const indigo = rgb(f.indigo)
    const ease = (v: number) => 1 - (1 - v) ** 3
    const sq = (px: number, py: number, size: number) =>
      ctx.fillRect(Math.round(px) - size / 2, Math.round(py) - size / 2, size, size)
    ctx.save()
    // The legs, in the chart's indigo, 1px (design lead, 2026-12-12: thinner than the chart's 1.5px line), each foot one
    // of its 6px points once the leg reaches it.
    ctx.lineWidth = 1
    ctx.lineJoin = "round"
    ctx.strokeStyle = css(indigo, a)
    for (const leg of this.legs) {
      const j = this.find(leg.id)
      if (j < 0) continue
      const g = ease(leg.grow)
      if (g <= 0) continue
      const nx = P[j]!
      const ny = P[j + 1]!
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (nx - x) * g, y + (ny - y) * g)
      ctx.stroke()
      if (leg.grow > 0.9) {
        ctx.fillStyle = css(indigo, a * Math.min(1, (leg.grow - 0.9) * 10))
        sq(nx, ny, 6)
      }
    }
    // The point: a faint indigo glow under a 6px indigo square.
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 9)
    glow.addColorStop(0, css(indigo, 0.45 * a))
    glow.addColorStop(1, css(indigo, 0))
    ctx.fillStyle = glow
    ctx.fillRect(x - 9, y - 9, 18, 18)
    ctx.fillStyle = css(indigo, a)
    sq(x, y, 6)
    ctx.restore()
  }

  // The legs' walk: a leg whose foot is gone, stretched past 130px or squeezed under 24px lets go (draws back in
  // 0.1s); a free leg steps to a new foot and grows out to it in 0.15s, a short beat after the one before (design
  // lead, 2026-12-12: faster; 0.35s and 0.2s before).
  private step(x: number, y: number, on: boolean, dt: number, still?: boolean) {
    const P = this.picks
    for (const leg of this.legs) {
      const j = this.find(leg.id)
      const d = j < 0 ? 0 : Math.hypot(P[j]! - x, P[j + 1]! - y)
      const ang = j < 0 ? 0 : Math.atan2(P[j + 1]! - y, P[j]! - x)
      if (j < 0 || d > 130 || d < 24 || !on || Math.abs(ang) < (30 * Math.PI) / 180) leg.out = false
      leg.grow = still ? (leg.out ? 1 : 0) : Math.min(1, Math.max(0, leg.grow + (leg.out ? dt / 0.15 : -dt / 0.1)))
    }
    this.legs = this.legs.filter((l) => l.out || l.grow > 0)
    if (!on || this.legs.length >= 3) return
    // A beat between steps: a new leg only once the last one is a fifth of the way out.
    if (!still && this.legs.some((l) => l.out && l.grow < 0.2)) return
    const angles = this.legs.map((l) => {
      const j = this.find(l.id)
      return Math.atan2(P[j + 1]! - y, P[j]! - x)
    })
    const ds: [number, number, number][] = []
    for (let i = 0; i < P.length; i += 3) {
      const d = Math.hypot(P[i]! - x, P[i + 1]! - y)
      if (d >= 24 && d <= 120 && P[i + 2] !== this.active) ds.push([d, P[i + 2]!, Math.atan2(P[i + 1]! - y, P[i]! - x)])
    }
    ds.sort((a, b) => a[0] - b[0])
    // Skip the 4 nearest, then the first that's 70 degrees or more from every other leg, and not within 30 degrees of
    // straight right, where the picked vector's label is (visuals/dust-cursor.tsx).
    for (const [, id, ang] of ds.slice(4)) {
      if (this.legs.some((l) => l.id === id)) continue
      if (Math.abs(ang) < (30 * Math.PI) / 180) continue
      if (angles.some((b) => Math.abs(Math.atan2(Math.sin(ang - b), Math.cos(ang - b))) < (70 * Math.PI) / 180)) continue
      this.legs.push({ id, grow: still ? 1 : 0, out: true })
      if (!still) return
      angles.push(ang)
      if (this.legs.length >= 3) return
    }
  }
}
