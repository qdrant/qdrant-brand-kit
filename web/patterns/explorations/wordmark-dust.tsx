"use client"

import { SceneCanvas, type CanvasScene } from "../../visuals/scene"
import { definePattern } from "../types"
import { DustPainter, dustMove, dustStrength, dustWeight } from "./dust"
import { logoMask, sampleMask, type Mask } from "./engine"

// The Qdrant wordmark in the Planet ring's dust (design lead, 2026-12-12, Home E's footer, with the vector flows in
// the Planet ring's dust in its hero and call to action): the letters filled with tiny squares, most of them faint and
// a few heavier and brighter, in indigo mixed toward the bright tone as in planet-ring.tsx, with a few more scattered
// just outside the letters' edges. It holds still, with no constant motion, so the word's shape stays readable
// (design lead, 2026-12-12); under the pointer the particles part around it, as the vector flows' do, and settle
// back once it moves on. The wordmark is the logo's own (brand-assets/logo/qdrant-logo-white.svg without the
// brandmark), not Mona Sans, at the size and place of the footer's LED wordmark (wordmark-dots.tsx). Reduced motion:
// still, and the pointer doesn't move them. The band fades from its top down, fully gone at 85% of its height, so the
// word blends into the background under it (design lead, 2026-12-12: stronger; from 30% to the bottom edge before).
// Painted like the vector flows (dust.ts, design lead, 2026-12-12: every dust pattern alike): denser and brighter
// toward the middle of each stroke, a deeper, darker indigo at the strokes' edges, and a few soft glows.

const LOGO = "/repo/brand-assets/logo/qdrant-logo-white.svg"
const FROM = 0.27
// The wordmark's width: 32px clear of the band's sides, as the LED wordmark's.
const MARGIN = 32
// Particles per px² at a stroke's middle, and the share of them scattered just outside (design lead, 2026-12-12: a bit
// sparser; 0.09 before). The strokes filled evenly to their edges and a hair past them (THICKEN), so the word has the
// logo wordmark's weight (design lead, 2026-12-12: a bit thicker, like the logo; thinned to 60% at the edges before).
// As sparse as the CTA's dust planet, about one particle per 26 px² of its face (visuals/dust-planet.tsx), so the two
// look alike (design lead, 2026-12-12; 0.06 before).
const DENSITY = 0.038
const HALO = 0.12
// A stroke's core: from its edge (0) to this far inside it, in mask units (a third of the word's width), where it's 1.
const CORE = 0.045
// How far past the letters' edges the strokes are filled, in mask units: about 1.5% of the word's height each side.
const THICKEN = 0.012

let mask: Mask | null = null
if (typeof window !== "undefined") void logoMask(LOGO, FROM).then((m) => (mask = m))

// x, y: a particle's place; ox, oy: how far the pointer has pushed it; wgt: its weight, 0 to 1, mostly light.
// core: 0 at a stroke's edge or outside it, 1 at its middle; shadow: 0 to 1, how far into a stroke's lower side.
type Dust = { x: number; y: number; ox: number; oy: number; wgt: number; core: number; shadow: number }
type Word = { painter: DustPainter; glow: string; bright: string; star: string; indigo: string; key: string; dust: Dust[]; last: number; hover: number }

// The same random numbers on every layout, so the word looks the same at every visit.
function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function layout(s: Word, width: number, height: number) {
  const key = `${width}x${height}|${mask ? "in" : "out"}`
  if (s.key === key) return
  s.key = key
  s.dust = []
  if (!mask) return
  const rand = mulberry(7)
  // The mask is 3 units wide for the word; a unit is a third of the word's width.
  const unit = (width - MARGIN * 2) / 3
  // Try points across the word's box, about a third of which land inside the letters.
  const tries = Math.round(((width - MARGIN * 2) * unit * 0.7 * DENSITY) / 0.38)
  for (let i = 0; i < Math.min(tries, 60000); i += 1) {
    const x = MARGIN + rand() * (width - MARGIN * 2)
    const y = height / 2 + (rand() - 0.5) * unit * 0.7
    const d = sampleMask(mask, (x - width / 2) / unit, (y - height / 2) / unit)
    // Inside the letters, denser toward a stroke's middle, or a few just outside them, fewer the farther out.
    const e = d - THICKEN
    const core = e < 0 ? Math.min(1, -e / CORE) : 0
    const keep = e < 0 ? 0.9 + 0.1 * core : e < 0.05 ? HALO * (1 - e / 0.05) : 0
    if (rand() >= keep) continue
    // A stroke's lower side in shadow (dust.ts): where the edge lies below, the mask rising downward, the more the
    // nearer the edge.
    const down = sampleMask(mask, (x - width / 2) / unit, (y + 2 - height / 2) / unit) - d
    const shadow = Math.min(1, Math.max(0, (down / (2 / unit)) * 1.4) * (1 - core * 0.6))
    s.dust.push({ x, y, ox: 0, oy: 0, wgt: dustWeight(rand(), core), core, shadow })
  }
}


const scene: CanvasScene<Word> = {
  setup: (_size, p) => ({ painter: new DustPainter(), glow: p.glow, bright: p.bright, star: p.star, indigo: p["series-1"], key: "", dust: [], last: -1, hover: 0 }),
  draw(ctx, s, t, pointer, { width, height }) {
    layout(s, width, height)
    ctx.clearRect(0, 0, width, height)
    // Time since the last frame: none on a still frame (reduced motion), so nothing moves.
    const dt = s.last < 0 ? 0 : Math.min(Math.max(t - s.last, 0), 0.1)
    s.last = t
    s.hover += ((pointer.inside ? 1 : 0) - s.hover) * (1 - Math.exp(-dt * 4))
    const ease = Math.min(1, dt * 6)
    s.painter.begin()
    s.dust.forEach((q, id) => {
      // The pointer parts them; they settle back as it leaves.
      const [tx, ty] = dustMove(q.x - pointer.x, q.y - pointer.y, s.hover)
      q.ox += (tx - q.ox) * ease
      q.oy += (ty - q.oy) * ease
      // Pinned by the pointer (Home B, dust.ts): held at the pointer.
      const pin = s.painter.pin(id)
      if (pin) {
        q.ox = pin[0] - q.x
        q.oy = pin[1] - q.y
      }
      s.painter.add(q.x + q.ox, q.y + q.oy, q.wgt, q.core, dustStrength(q.wgt, q.core), 1, q.shadow, id)
    })
    s.painter.end(ctx, s.glow, s.bright, { x: pointer.x, y: pointer.y, inside: pointer.inside, t, ink: s.star, indigo: s.indigo })
  },
  animate: true,
}

export const wordmarkDust = definePattern({
  id: "wordmark-dust",
  name: "Wordmark in dust, band",
  kind: "background",
  status: "exploring",
  description:
    "The Qdrant wordmark filled with the Planet ring's dust, still, most particles faint and a few brighter; under the pointer they part around it and settle back.",
  notes: [
    {
      rule: "Never redraw the logo",
      source: "AGENTS.md, Never",
      text: "The wordmark's shape comes from the logo file itself, unchanged, but here it's filled with particles at section size, a texture of the logo rather than the logo. Whether the logo can be used this way is for the design lead to decide.",
    },
  ],
  // The layer takes the pointer (the pattern layers around it don't), so the particles part under it.
  Layer: () => (
    <div className="pointer-events-auto absolute inset-0 [mask-image:linear-gradient(to_bottom,black_5%,transparent_85%)]">
      <SceneCanvas scene={scene} />
    </div>
  ),
})
