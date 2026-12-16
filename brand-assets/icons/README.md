# Icons

Qdrant uses one icon set: **[Lucide](https://lucide.dev/icons/)** (open source, ISC license). Icons help say an action, a feature or an idea quickly. From Brand Guide 2.0, slides 38–39 (Figma `djCexPSttVyDjQXDo9Rka4`, nodes [1:9637](https://www.figma.com/design/djCexPSttVyDjQXDo9Rka4/?node-id=1-9637) and [1:10073](https://www.figma.com/design/djCexPSttVyDjQXDo9Rka4/?node-id=1-10073)). Rules decided by the visual designer on 2026-11-11.

| File | What it is |
| --- | --- |
| `icons.css` | `.qd-icon`: sizes the icon to the text beside it, scales the stroke, and sets an allowed color for the background |

**No icon files live here.** Get the icon from Lucide when you need it: the SVG from [lucide.dev/icons](https://lucide.dev/icons/) (copy SVG), inline in the page. Never draw or edit an icon yourself.

## Style

- **Lucide only.** Never another set, never mixed styles, never a redrawn or edited icon.
- **Outline, one color.** Lucide's own drawing: 24×24 grid, round caps and joins, no fill.
- **Clean backgrounds only.** A plain area, a calm, masked part of a pattern, or a calm pattern that isn't masked, like text.

## Sizes

**In UI** (web, product, slides), from the Brand Guide:

| Size | Use | Stroke |
| --- | --- | --- |
| 16px | Dense or compact UI | 1px |
| 20px | A middle step for alignment or spacing | 1.5px |
| 24px | The base size for most icons | 2px |
| 48px / 64px | Larger elements: cards, banners, empty states | 2px |

**In creatives** (posts, ads, banners):

- **The icon is the same height as the text beside it:** the supporting size at the reference canvas: 48 on square, portrait and story, 56 on wide and ultrawide, or the stepped-up size (2026-12-10; 40 until then, 36 on square and portrait until 2026-11-18), scaled with the canvas. `.qd-icon` does this.
- **The stroke scales with the icon.** Keep Lucide's `stroke-width="2"` on the 24 grid and let the SVG scale: 2px at 24 becomes about 3.3px at 40. Never fix the stroke in px (no `vector-effect: non-scaling-stroke`). This is slide 39's "scale the stroke as well".
- **Gap to its text:** the shape's `tight` gap, in a `.qd-stack--row.qd-stack--tight`.

## Colors

- **On a pattern, masked at 40% or not** (violet or red mid-tones, where a 400 disappears): **white**, the same color as the text beside it, with `.qd-icon--on-pattern` (decided 2026-11-11; on the 40% mask too since 2026-11-16).
- **On dark backgrounds, a 400 color. On light backgrounds, a 600 color.** The light card counts as a light background, even in a dark creative. It must keep **3:1** contrast with what's behind it, so it's easy to scan. (Steps updated 2026-11-12 for the Figma ramps, where the brand colors sit at 600; before, it was a 500 on light.)
- Measured on the backgrounds in [`colors/`](../../primitives/colors/):

  | Background | Allowed | Not allowed |
  | --- | --- | --- |
  | Dark (`background.default`) | `neutral-400`, `amaranth-400`, `indigo-400` | Any other step |
  | Light (white, `neutral-25`, the light card) | `neutral-600`, `amaranth-600`, `indigo-600`, `blue-600`, `purple-600`, `red-600`, `teal-600` | `orange`, `green` (about 3:1 on white and under it on `neutral-50`), `pink` (never for brand marks) |

- This lets icons use the extended palette on light backgrounds, an exception to the "charts only" rule in `colors/`.
- In code, pick the color with a modifier. The theme decides the 400 or the 600:

  | Class | Dark | Light |
  | --- | --- | --- |
  | `.qd-icon` (default) | `neutral-400` | `neutral-600` |
  | `.qd-icon--amaranth` | `amaranth-400` | `amaranth-600` |
  | `.qd-icon--indigo` | `indigo-400` | `indigo-600` |
  | `.qd-icon--on-pattern` | white (`text.primary`), on a pattern, masked at 40% or not | not used |
  | `.qd-icon--blue`, `--purple`, `--red`, `--teal` | not allowed | the 600 |

  Renamed 2026-11-12 with the Figma color names: `--primary` is now `--amaranth`, `--secondary` is now `--indigo`, and the old `--indigo` (a Material blue) is now `--blue`.

## In creatives

- **Where:** next to supporting text, mostly the date / time / place row ([`guidelines/`](../../guidelines/) section 11, rule 12). One icon per line, before the text.
- **In a card** (visual designer, 2026-12-11): one icon per card, on its own line above the card heading, at the heading's height (the supporting size), indigo or amaranth on dark. Never bigger than the heading. Or on a tile ([Icon tiles](#icon-tiles-icons-in-a-container), visual designer, 2026-12-16).
- **Never in a creative's button.** It's text only ([`brand-components/button/`](../../brand-components/button/)). Web and product buttons, from the design system, may have one Lucide icon ([`design-system/AGENTS.md`](../../design-system/AGENTS.md), 2026-11-18).
- **Icons aren't a text size.** They don't count toward the two text sizes.
- **Two ways to show an icon:** bare, as above, or on a tile (a container), as on the website. Both are approved; the next section says which one to use (visual designer, 2026-12-16).

```html
<link rel="stylesheet" href="brand-assets/icons/icons.css">

<div class="qd-stack qd-stack--row qd-stack--tight qd-icon-row">
  <svg class="qd-icon qd-icon--indigo" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- Lucide "calendar", pasted from lucide.dev -->
  </svg>
  <p class="qd-supporting">Thursday, 4 December 2026</p>
</div>
```

## Icon tiles (icons in a container)

The website's `IconTile` ([`web/lib/tone.tsx`](../../web/lib/tone.tsx)), brought to creatives (visual designer, 2026-12-16). Tested on the agentic product search posts: tiles on cards and without cards, in indigo and with the families cycled.

### With a tile or without: which one

| Use | When |
| --- | --- |
| **A tile** | The icon **leads an item**: a feature or benefit with its own heading, in a set of 2 to 4 equal items, on cards (`.qd-box--card`) or straight on the canvas. The default for feature and benefit sets on a pattern-only creative, where the features carry the piece. |
| **No tile (bare)** | The icon **labels a detail**: the date, time, place and address lines, the info list on the light card, any single detail line. Always bare, on every creative (visual designer, 2026-12-16). **When there's no room for tiles**: on small display ads (ultrawide, 300×250, 336×280, 300×600), and on any size where the tiles would push text, the logo or the button out of the margins, or force the text below its sizes: use the bare icons there instead (visual designer, 2026-12-16). Also feature cards when the creative already has a hero (Qbot, a product screen, a generated image), so the tiles don't compete with it. |

- **One set, one way.** Every item in a set uses tiles, or none does. Detail lines (date, time, place, address) stay bare even when the features above them have tiles. When one size of a set has no room for tiles, only that size goes bare.
- **The person can ask for the other one.** Then make it, no off-brand label: both are approved.

### How a tile looks

The same material as the website's icon tiles, scaled to the canvas:

| | Dark | Light (a light creative, `data-theme="light"`) |
| --- | --- | --- |
| Fill | The family's 975 at 70% over what's behind (the card, or neutral 950 on the canvas) | The family's 50 |
| Edge | A hairline in the family's 950 at 70% | A hairline in the family's 100 |
| Light | From the bottom: clear at the top, the family's 400 at 10% at the bottom | The family's 600 at 10% |
| Icon | The family's 400 | The family's 600 |

- **Size:** the tile is **1.75 ×** the card heading's size (the supporting size: 84 px on square, 98 on wide at the reference canvas); the icon is **half the tile**, its stroke scaling with it. Corners 0.2 × the tile, the hairline 1/40 of the tile.
- **Where:** in a card, the tile sits **above the card heading**, a `group` gap away; when the cards are stacked in one column (wide), it sits **beside** the heading and its body, centered, a `group` gap away. Without cards, the same, with the tile's left edge on the text's left edge.
- **Colors** (visual designer, 2026-12-16):
  - **Dark creatives: indigo by default**, every tile in the set.
  - **Light creatives: colored by default**, one family per item in this order: **indigo, teal, blue, purple**. Orange and green stay out on light: their icons fall under 3:1.
  - **The person can ask for the other one.** Colored on dark cycles **indigo, teal, blue, purple, green, orange**; indigo on light is every tile indigo.
  - The order is fixed: the first item is always indigo. Never pick a family by meaning, and never amaranth, pink or red (red is the error color).
- **Only on a calm background:** on a card, the masked part of a pattern, or a plain background. Never on a busy part of a pattern.
- **Never** a tile in a button, a tile around the logo, or a tile with a number or a letter in a creative (the website's number tiles are web only).

```html
<div class="qd-box--card qd-stack qd-stack--group">
  <span class="qd-icon-tile qd-icon-tile--indigo">
    <svg class="qd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <!-- Lucide "layers", pasted from lucide.dev -->
    </svg>
  </span>
  <p class="qd-supporting qd-card-heading">Hybrid retrieval</p>
  <p class="qd-supporting qd-card-body">Dense, sparse and fusion in one query</p>
</div>
```

`.qd-icon-tile` is in [`icons.css`](icons.css), with `--indigo`, `--teal`, `--blue`, `--purple`, `--green` and `--orange`. `review/check.py` checks the tile's size, the icon at half of it, the color and 3:1.

## Do and don't (slide 39)

- **Do** scale the icon with its stroke (K in Figma), and use it on clean backgrounds.
- **Don't** distort or stretch it, forget to scale the stroke, add shadows, gradients or other effects, rotate it, fill it with a color, or outline it.

The checks are in [`guidelines/layout/checks.md`](../../guidelines/layout/checks.md) (row "Icons") and in [`review/`](../../review/).
