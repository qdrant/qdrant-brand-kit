# Layout checks

Run these on every creative before it's shown. Render it at the exact size and look at the result. Don't judge it from the code. Fix what fails and check again.

## Layout

| Check | Fails when |
| --- | --- |
| Right shape | The `data-shape` doesn't match width ÷ height (see the shapes table in the README). |
| Inside margins | **Hard stop.** Any text, logo, button or headshot crosses the margins, including the story safe zones (192 px top, 256 px bottom). Backgrounds, images and Qbot's cut body may bleed to the edge. |
| On the grid | A block's left or right edge isn't on a column line. Blocks of the same kind have different spans. |
| Gap roles | A gap isn't one of the shape's tight, group or section values, or the role doesn't match (e.g. `section` between name and role). |
| Gaps between groups | Groups (header, heading, body, features, button) sit closer than 2 × `section`, or the gaps between them differ (the gap under the header may be larger when the other groups sit on the bottom margin, rule 7, 2026-12-16). A gap may drop toward 1 × `section` only when the content doesn't fit, so a tighter gap with room left under the last group fails, and one under 1 × `section` always fails. Crowded groups make a creative look busy ([guidelines/](../) section 11, rules 9 and 11; checked by `review/check.py` since 2026-12-16, not on the book layout, print or ultrawide). |
| Equal space top and bottom | Free space is left under the last group while nothing fills it: the space under it must match the space above the logo, the groups spread (up to 3 × `section`) or sitting on the bottom margin. Not when a visual fills the space below the text on square, portrait and story ([guidelines/](../) section 11, rule 7; checked by `review/check.py` since 2026-12-16, not on the book layout, print or ultrawide). |
| Balanced margins | Content looks heavier on one side: the right-hand item doesn't reach the right margin while the left one sits on the left margin. |
| No overlaps | Two slots overlap, unless one is a background or image meant to sit behind. |
| Parts | A piece isn't one of the approved parts in [brand-components/](../../brand-components/), or a part is redrawn or changed. |
| Composition | It breaks a Must rule in [guidelines/](../) section 11: made-up content, mixed or right alignment, more than two text sizes outside the headshot parts and the card body (a card body not one step below the supporting size, 2026-12-11), a title off the size-by-length scale (except one step up on square, portrait and story when there's room, typography README "Size up when there's room", or sized up to match a logo held at its minimum, guidelines section 8), supporting text off its steps (48 or 56 on wide and ultrawide; 48, 56 or 64 on square, portrait and story) or less than 1.6 × smaller than the title, a Mona Sans title not in Title Case, Mona Sans Display Condensed not in all caps or used when not asked, Mona Sans Mono on more than two words, text groups not placed by rule 7 (2026-12-16: the last group off the bottom margin with nothing below it, uneven gaps, or only the button pinned to the bottom), a text block narrower than half the grid, an event type or series in the date / time / place list or anywhere but a label above the title, more than one label, an eyebrow or label the person didn't ask for or that's only punctuation (rule 3, 2026-12-14), a button out of its places or not in a corner (bottom-left, top-right or bottom-right; top-right beside the logo only with a full-width text block or on a red pattern), full width, taller than the logo beside it, or resized to make room. |

## Box

| Check | Fails when |
| --- | --- |
| Elevation | A card isn't one step lighter than what's behind it, or cards are nested more than two levels. |
| Colors | A box uses amaranth (red), `overlay` or `highlight` as its fill, or a light fill on a dark creative. Exception: `.qd-box--light-card` on a full-bleed pattern, the only light piece allowed ([guidelines/](../) section 4). It fails if it's on anything else, nested, or there's more than one. |
| Borders | A border is used for decoration and not to separate things. |

## From the other primitives

| Check | Fails when |
| --- | --- |
| Text fits | Any text is cut off, or descenders (g, y, p) are clipped. |
| Contrast | **Hard stop: never shown, recommended or delivered.** Text is below WCAG AA against what's behind it: 4.5:1 for body text, 3:1 from 24 px ([colors/](../../primitives/colors/)). Speaker roles on a pattern need `qd-on-pattern`. On a red pattern, the button is below 3:1 against what's around it ([guidelines/](../) section 3). |
| Card | The card (`.qd-book`) is smaller than its 4:5 minimum (landscape 5:4 on wide), runs past the margins, or sits on ultrawide. It may grow taller with its content and wider so speakers stay on one line. Its own sizes replace the canvas logo size, title scale and grid inside the card ([README](README.md), "Card layout"). Not checked yet, judge by eye: equal gaps between layers, light or dark mode per the Card component, the Dark logo on the dark card. |
| Logo | The Qdrant logo is missing, redrawn or recolored, not one of the files in [`brand-assets/logo/`](../../brand-assets/logo/), the monochrome Black logo, the red brandmark on a red pattern, the wrong version for its background (Dark on plain dark and the masked part of a dark creative, White on patterns at full strength, Light on the light card, a light canvas and the masked part of a light creative), smaller than its shape's size or under 24 px tall, or something sits in its clear space (0.375 × its height). |
| Partner lockup | The two logos aren't the same height, one is stretched, their treatments don't match (one full color, one one-color), the gaps or plus aren't the [component's](../../brand-components/partner-lockup/), or it sits over a busy image. |
| Type | Off the type scale, Bold instead of SemiBold, right-aligned, or with effects on text ([typography/](../../primitives/typography/)). |
| Qbot | It breaks [guidelines/](../) section 6: Qbot between two text blocks or less than a `section` gap from text, covering text, the logo or the button, a large empty band above it or a small Qbot floating in empty space, trimmed by the top or left edge (or by the right edge outside the bottom-right corner), the face cut, the chest logo cut outside the Peek crop, on a story the face or chest logo below the safe-zone line, a side view looking out of the frame, or any glow or drop shadow (never allowed since 2026-12-10; `review/check.py` checks this one). `review/check.py` doesn't measure these yet: judge them by eye (2026-11-04, in progress). |
| Pattern mask | The mask isn't the softest one that passes Contrast (no mask, then the light mask, then the standard mask), unless the preset's `textMask` decides it: a `mask` pattern without the standard mask, a `none` pattern masked. A light-colored pattern masked, the fade shows a visible edge, the mask isn't `.qd-pattern-mask`, the neutral behind it isn't 950 (dark) or 100 (light), a dark or light gradient is laid over the pattern instead of masking it, or the fade runs the wrong way for the shape ([guidelines/](../) section 4). |
| Icons | An icon isn't Lucide or is redrawn, filled, outlined, stretched, rotated or has effects; its stroke doesn't scale with it; it isn't the same height as the text beside it (bare icons); on a tile (`.qd-icon-tile`, 2026-12-16): the tile isn't 1.75 × the supporting size, the icon isn't half the tile, the family isn't allowed (dark: indigo, teal, blue, purple, green, orange; light: indigo, teal, blue, purple), or a set mixes tiles and bare icons; it's in a button; or its color isn't a 400 on dark, a 600 on light, or white on a pattern (masked or not), with 3:1 contrast ([`brand-assets/icons/`](../../brand-assets/icons/)). |
| Images load | A photo, logo or font didn't load. |
