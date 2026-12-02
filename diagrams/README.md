# Diagrams

Qdrant's diagram system: how Qdrant explains how it works, in pictures. It's a part of the brand, like the logo, color and type, so it isn't tied to one medium. The same diagrams, drawn with the same parts, go on the website, in decks, in social posts and ads, in docs and article figures, and in the product (design lead, 2026-12-01).

**Status: a proposal.** Every part, value and style here is waiting on the design lead's decisions. A decided rule gets a line in "Rules" below, with who decided it and when. The studio's Diagrams page shows all of it (`pnpm dev`, then `/diagrams`).

## What a diagram is

A drawing that shows how Qdrant really works, true to the current Qdrant docs. Ids and scores can be illustrative; named numbers, versions and limits come from the docs. It's not decoration: a pattern, space imagery or Qbot are other parts of the brand.

## What's here

| File | What it is |
|---|---|
| [`diagrams.css`](diagrams.css) | The colors, as `--qd-diagram-*` variables, for dark and light, from the primitives. Neutrals for the quiet parts, one family for depth and lit marks (indigo, or a supporting color through `data-diagram-tone`), series colors for groups, amaranth only for the one key mark. |
| [`canvas.tsx`](canvas.tsx) | The runtime: draws a scene on a canvas, reads the colors, follows the theme and the family, draws only on screen, holds still for reduced motion. `SceneCanvas` for React, `mountScene` for any page. The website's own scenes (its patterns, the globe) run on it too. |
| [`kit/`](kit/) | The kit: `tokens.ts` (sizes, radii, dashes, frames), `styles.ts` (13 looks to compare), `draw.ts` (marks: point, query, result, vector, shard, container, zone; connectors; chips; fields; decor), `parts.ts` and `parts-more.ts` (41 composite parts: cards, tables, sequences, result rows, segments, plots, timelines, venns and more), `motion.ts` (build, hold, fade). |
| [`lib.ts`](lib.ts), [`rand.ts`](rand.ts) | The math: 3D turns and perspective, nearest neighbors, ids, polygon clipping, label placement; a seeded random, spread points, neighbor graphs, easing. |
| [`figure.tsx`](figure.tsx) | `DiagramFigure`, the frame of an interactive diagram: choices above, the drawing, a status line under it that says in words what it shows. |
| [`examples/`](examples/) | Reference figures: seven of qdrant.tech's article and docs figures rebuilt with the kit, one per family, as models for the team. |

## Using it

Every medium draws with the kit on the runtime, in the system's colors. Never draw your own marks, arrows or chips, and never set a hex.

**On the website** (`web/`), and anything else in React: load `@qdrant/diagrams/diagrams.css` after the primitives (the studio loads it in `studio/app/layout.tsx`), put `data-diagram` (or `data-diagram-tone="teal"`) on the element that holds the diagram, and render a `SceneCanvas` from `@qdrant/diagrams/canvas` with a scene drawn from `@qdrant/diagrams/kit`. The website's rules for diagrams are in [`web/guidelines.ts`](../web/guidelines.ts) ("Graphics are diagrams, true to the docs"). The website's 37 diagrams today predate the kit (`web/visuals/diagrams/`); they move onto it when the design lead decides the parts.

**In decks, social posts and other creatives** (HTML rendered to images and PDFs, `review/`): load `primitives/colors/colors.css` and `diagrams/diagrams.css`, set the creative's theme with `data-theme`, put the canvas in an element with `data-diagram`, and run the scene with `mountScene`. Labels in creatives follow the creative type scale ([`primitives/typography/`](../primitives/typography/)), not the website's 12px. A standalone bundle for plain HTML pages is the next step; until then a creative that needs a diagram is built in the studio.

**In docs and article figures** (qdrant.tech's "island" figures, in the qdrant/landing_page repo): the team moves them onto the system later. `examples/articles.tsx` shows one per family.

**In the product** (`design-system/`, product UI): the same kit, with indigo as the key color instead of amaranth, since amaranth reads as a warning there (to decide).

## Parts

Every part takes the style and the palette, so one diagram can be drawn in any style and family. See them all on the studio's Diagrams page, Kit tab:

- **Marks:** point (quiet, matched, the key one), query, result ring, vector, shard, node, container, zone.
- **Connectors:** straight, S-curve and elbow, with ports, ends (open, chevron, dot) and what moves along them (dots, dashes, a pulse, packets).
- **Text:** mono labels at 12px (10px inside a dense field), readout chips, edge labels, callouts, braces, legends, notes.
- **Cards:** node cards (kind, name, status, metrics), table cards (a point's payload, a schema).
- **Layout and time:** lanes, regions, axes, waterfall spans, markers, sequence diagrams.
- **Data:** result rows, bars, stacks, sparklines, meters, heatmaps, cells, tokens, vectors as numbers or cells, graphs, plots with bands and thresholds, curves, venns, hyperplanes, number lines, dot histograms.
- **Storage:** segments and shards holding points, ring buffers, piles, ghosts.
- **Glyphs and pictograms:** check, cross, plus, minus, alert, play, lock, clock; document, person, database, hourglass, image, model.

## Styles

Thirteen looks to compare, from sci-fi, space and modern references: Signature (today's), Blueprint, HUD, Deep Field, Constellation, Orbital, Hex Lattice, Plated, Glass, Isometric, Terminal, Schematic and Ink. A style changes the material, the field, the marks' shapes, the connectors and the motion; never what a mark means or the color roles. Studio, Diagrams, Styles.

## Rules

None decided yet. The proposals waiting on the design lead: the kit's structure; the marks; connectors and arrows; labels and chips; the color roles (the query in the family's bright, not amaranth; connectors in the family, frames neutral; status in the family); motion (build, hold, fade, cycles of 10 to 12 seconds, the finished frame for reduced motion); four frame sizes (row 552×400, square 552×552, wide 720×405, band 1200×300); every diagram with an accessible name; the series order (with the visual designer's yes); one style.
