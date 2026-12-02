# Hero Space backgrounds

> **This copy has performance changes (2026-11-27)** that the lab doesn't have yet. Carry them into the lab before
> exporting again, or the export will undo them. Measured on an Apple M4, hero at 1440 × 620, GPU time per frame:
> Vector galaxy 10.9 → 1.8 ms at 2x, Deep field 5.9 → 1.0 ms at 1.5x (Galaxy zoom was already 1.2 ms).
>
> - **Slow fields cached** (`milkyway-glsl.js`, `vector-galaxy.js`, `deep-field-data.js`): the Milky Way's band,
>   clouds and dust, and Deep field's nebula, are drawn at half the CSS resolution into one of two textures every
>   0.5 s, one step ahead, and each frame blends the two. The stars, the star powder, the lens, the waves and the
>   grain stay live at full resolution. `milkyWay()` is split into `milkyWayField()` (slow) and `milkyWayLight()`
>   (fast); `milkyWay()` still does both.
> - **An `if` instead of `?:`** in Vector galaxy's background: GPUs often work out both sides of a `?:`, so the
>   Milky Way cost its full price even at `milkyWay: 0`.
> - **No `powerPreference: "high-performance"`** (`kit.js`): it wakes a laptop's second, power-hungry GPU.
> - **Labels written only when they change** (`vector-kit.js`, the Galaxy zoom and Deep field readouts), not on
>   every frame.
> - **The canvas fades in** (`hero-space.css`) once three.js and the fonts are in, instead of appearing at once.
> - **A light version** (`kit.js`, all three concepts, `vector-kit.js`, `hero-space.css`): a light `background`
>   switches every concept to ink. Where the dark version adds light, the light one takes it away from the
>   background in the same hue, darker (`hsInk()` and `hsSurface()` in the kit's GLSL, with `blend()` subtracting
>   instead of adding), so what glows in the dark is what's darkest in the light: indigo points and stars, a
>   lavender wash for the Milky Way and the nebula. Galaxy zoom's dense core keeps the darkest point
>   (`hsInkOver()`, `blend(material, "min")`) so it stops at indigo instead of going black. The labels get light
>   chips and indigo-600 (`.hs-light`). Same cost as dark.
> - **Vector galaxy reacts only around the planet** (`vector-galaxy.js`, the marketing designer, 2026-11-27): the
>   cursor is the query, leans the planet and sends a click wave only inside an ellipse around the planet and its
>   ring (2.6 × 1.5 radii). Anywhere else the query rests on the ring (see below). Neighbours farther than 0.9 radii from the query are never linked, so no
>   line reaches across the hero. The record tag follows the nearest record, with its leader line, only while the
>   cursor is around the planet; otherwise it rests beside the query and never drifts on its own. The
>   "KNN 5 · 4,500 POINTS" badge is gone.
> - **Vector galaxy's space thinned out by 30%** (`vector-galaxy.js`, `milkyway-glsl.js`, the marketing designer,
>   2026-11-27): a `space` option (0.7 by default) keeps that share of the stars and the star powder, the same ones in
>   the same places, and the Milky Way's glow at that strength. `milkyWayLight()` takes it as a last argument.
> - **The query and its tag stay together** (`vector-galaxy.js`, the marketing designer, 2026-11-27): when the cursor
>   leaves the planet, the query (the red crosshair) and the record tag glide back together over 1.1 s, easing in and
>   out, to one rest spot on the front of the ring, right of the planet, and wait there. The query no longer rides the
>   ring on its own; the planet keeps turning under it, so the records it finds keep changing.
> - **Galaxy zoom's numbers read** (`galaxy-zoom.js`, the marketing designer, 2026-11-27): under the glass, at most
>   `numbers` points (5) become values, picked in JavaScript so each fits inside the glass and clear of the others,
>   nearest the center first; each fades in and out. They're drawn at about 12px from a sharper atlas (44px text in
>   256 × 64 cells), in white (neutral-50; neutral-900 in light, 2026-11-27), and the glass and the dots under it are a little
>   darker. Before, a third of the magnified points became numbers, about 8px tall, and piled up on each other.
> - **A tone** (all three concepts, `kit.js`, `hero-space.css`, the marketing designer, 2026-11-27): `tone: "primary"`
>   makes the data amaranth (900, 800, 600, at 0.8, so it stays subtle) and the space neutral grays (800, 600, 500), in
>   dark and light. The data: Vector galaxy's planet, ring, atmosphere and kNN lines; Galaxy zoom's galaxy, its core's
>   glow, the loupe and its numbers; Deep field's nebula (2026-11-27), data stars, their values, the Einstein ring and the
>   waves' light. The space: the stars and the Milky Way. The kit's GLSL has the space's colors as `C_*` and the data's as `D_*`
>   with `D_GAIN` (`DATA_GLSL` alone for point shaders), from `TONES` in `kit.js`; the default, secondary, is the lab's
>   indigo for both. The kit adds `.hs-primary`, which turns the readouts' values amaranth.
> - **`neutralSpace: true`** (`kit.js`, the marketing designer, 2026-11-29): the space in the neutral grays whatever the
>   tone, so only the data carries the color. The website's Vector galaxy (EX-01) uses it: a gray space under an indigo
>   planet in Secondary, as under the amaranth one in Primary.
> - **A Real tone** (`kit.js`, `galaxy-zoom.js`, `vector-galaxy.js`, `hero-space.css`, the marketing designer,
>   2026-11-29): `tone: "real"` with a concept's own `colors` (`space`, `data`, `gain`, `lines`, `core`, `cross`) draws
>   it in the colors of a real photograph instead of the brand's. The website passes a rust and brown planet over a
>   warm Milky Way, its stars in real stars' colors (`starColors`: each star and the star powder take a spectral
>   class's color, blue to red-orange, by their hash; `starTint()` and `starColor()` in the kit's GLSL), a spiral galaxy with blue arms and a warm bulge (`core`, which also warms the bulge's points), and an
>   emission nebula in brown dust, dusty rose and teal (`hero-space.tsx`, `REAL`). The crosshair takes `cross`, and
>   `.hs-real` turns the readouts' values a warm starlight.
> - **A 50/50 hero** (`hero-space.tsx`, `deep-field-data.js`, the marketing designer, 2026-11-30): in the website's
>   split hero the layer takes the section's right half, down to the bottom of the columns, its left and bottom edges
>   fading, with the planet, the galaxy or the nebula in its middle and no quiet zone (no text over it). Deep field's
>   readout flips to the lens's left where it wouldn't fit before the right edge.
> - **Vector galaxy's night side in light** (`vector-galaxy.js`, the marketing designer, 2026-11-30): in ink, the
>   night side's dim points vanished into the paper and the body was a shade of the paper, so it read as an empty hole.
>   It now keeps its points as a finer, lighter stipple (a floor on their size and ink), and the body takes a soft
>   wash of the data's ink that deepens toward the night side. Dark is unchanged.

Three animated backgrounds from the Qdrant hero lab, packaged as background layers only. They don't touch your
title, text, buttons or stats. You place them behind your content and set their position, responsive behaviour and
interactions through options.

| Concept | Module | From the lab |
| --- | --- | --- |
| Vector Galaxy | `concepts/vector-galaxy.js` | 21 · a ringed planet of vectors with a kNN cursor, over a subtle Milky Way |
| Galaxy Zoom | `concepts/galaxy-zoom.js` | 22 · a spiral galaxy of points; the cursor is a magnifier that shows values |
| Deep Field, Data | `concepts/deep-field-data.js` | 23 · nebula and stars; the cursor bends space and nearby stars show values |

Plain JavaScript on [three.js](https://threejs.org) (tested with `three@0.160.0`). Nothing else is required.

## Install

Copy the `hero-space` folder into your project, then:

```bash
npm install three@0.160.0
```

## Use

The background needs one empty element that fills your hero, behind the content:

```html
<section class="hero" style="position: relative">
  <div class="hero-bg" style="position: absolute; inset: 0; z-index: 0" aria-hidden="true"></div>
  <div style="position: relative; z-index: 1">…your hero content…</div>
</section>
```

```js
import { mount } from "./hero-space/concepts/deep-field-data.js";

const bg = mount(document.querySelector(".hero-bg"), { /* options */ });
bg.setBoost(1); // intensify, e.g. while your main button is hovered (0..1)
bg.destroy(); // removes everything it added
```

Include `hero-space.css` once. The cursor is tracked on the window, so the layer can sit behind your content and still
react. `demo.html` shows the whole setup; serve the folder over http to open it.

### React / Next.js

```tsx
import { HeroSpaceBackground } from "./hero-space/HeroSpace";

<section className="hero" style={{ position: "relative" }}>
  <HeroSpaceBackground concept="galaxy-zoom" boost={ctaHovered ? 1 : 0} options={{ galaxy: { y: 0.85 } }} />
  <div style={{ position: "relative", zIndex: 1 }}>…</div>
</section>
```

`HeroSpaceBackground` is a client component that renders the empty layer itself (absolute, `inset: 0`, `z-index: 0`).

## Options

All positions are fractions of the background layer's own size: `x` 0 = left, 1 = right; `y` 0 = top, 1 = bottom.

### Position

| Concept | Option | Default | Meaning |
| --- | --- | --- | --- |
| Vector Galaxy | `planet: { x, y, size }` | `{ x: 0.5, y: 0.68, size: 0.17 }` | Planet centre; `size` is its radius as a share of the height. The ring is always kept inside the width. |
| Galaxy Zoom | `galaxy: { x, y, size }` | `{ x: 0.5, y: 0.8, size: 0.55 }` | Galaxy core; `size` is the disc's radius as a share of the width. |
| Deep Field, Data | `nebula: { y, angle }` | `{ y: 0.6, angle: -30 }` | Where the nebula band crosses the centre line, and its tilt in degrees (negative rises to the right). |
| All | `quietZone: { x, y, rx, ry }` | `null` | An ellipse (centre and radii) where the effect dims and the lenses fade, so text placed there stays readable. Set it over your headline. |

### Responsiveness

`breakpoints` is a list of overrides. Each entry has `minWidth` and/or `maxWidth` (the layer's width in px) plus any
settings; every matching entry applies, in order. When the matching set changes, the background restarts with the new
settings. Your entries apply after the built-in ones, so they win.

```js
mount(el, {
  breakpoints: [
    { maxWidth: 699, galaxy: { y: 0.93, size: 1.05 }, lens: 36 }, // phones
    { minWidth: 1600, galaxy: { size: 0.45 } }, // wide screens
  ],
});
```

Built in: Vector Galaxy moves the planet to `y: 0.76, size: 0.1` and Galaxy Zoom moves the galaxy to
`y: 0.93, size: 1.05` with a 36px lens, both below 700px. Beyond breakpoints, everything scales with the layer, the
pixel ratio is capped (1.5 to 2) and Vector Galaxy's ring never overflows the width.

### Interactions

| Option | Default | |
| --- | --- | --- |
| `interactive` | `true` | Follow the cursor while it is over the layer. |
| `idleMotion` | `true` | When nobody is pointing, the cursor effect drifts on its own (this is what phones show). `false` leaves it still. |
| `clicks` | `true` | Clicks inside the layer, on anything but links, buttons and form fields: a search wave (Vector Galaxy), a gravitational wave (Deep Field). |
| `boostOn` | `null` | A selector or element whose hover/focus sets the boost. Or call `setBoost(0..1)` yourself. |
| `labels` | `true` | The small mono readouts: the kNN chip and record tag, the zoom readout, the vector count. The numbers drawn in the scene are separate (below). |
| `pauseButton` | `false` | A discreet pause control in the layer's bottom-right corner. |
| `monoFont` | `"Geist Mono", ui-monospace, …` | Font for numbers and labels. With `next/font`, pass `GeistMono.style.fontFamily`, and load it before the background mounts. |
| `background` | `"#0B0F19"` | The colour the effect is drawn on. Match your hero. |

What the boost does: deeper lens (Deep Field), more zoom (Galaxy Zoom, 3.5× → 5.5×), a search wave across the planet
(Vector Galaxy).

### Concept settings

| Concept | Option | Default | |
| --- | --- | --- | --- |
| Vector Galaxy | `k` | `5` | Neighbours found by the cursor query. |
| | `milkyWay` | `0.25` | Strength of the Milky Way behind the planet; `0` for plain stars. |
| | `space` | `0.7` | How much of the space behind the planet shows: that share of the stars and star powder, and the glow at that strength. |
| Galaxy Zoom | `zoom` | `3.5` | Magnification. |
| | `lens` | `42` | Lens radius in px. |
| | `numbers` | `5` | Most values shown under the glass at once (up to 8; `0` for none). They never overlap. |
| Deep Field, Data | `numbers` | `true` | Stars near the cursor show values. |
| | `lensRadius` | auto | Lens size in px (auto: 11% of the smaller side, at least 60). |
| | `revealRadius` | auto | How far from the cursor values appear (auto: 16% of the smaller side, at least 110). |

## Built in

- **Reduced motion:** with `prefers-reduced-motion`, one still frame is drawn.
- **Off screen:** rendering stops when the layer leaves the viewport or the tab is hidden.
- **No WebGL:** the layer gets `.hs-static` and a static gradient (styled in `hero-space.css`).
- **Cleanup:** `destroy()` removes every listener, observer and added element, and releases the WebGL context.

## Colours

The palette is fixed in the shaders: `#352B83` (depth), `#6047FF` (main), `#8385FF` (highlights). To change it, edit
`C_DEEP`, `C_MAIN` and `C_HOT` in `kit.js` and in the concept files' point shaders, which repeat them.

## Regenerating

These modules are generated from the lab's sources with `python3 src/export.py`. Edit the lab, then export again
rather than editing these files.
