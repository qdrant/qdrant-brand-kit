# Diagrams (for agents)

`@qdrant/diagrams` is the brand's diagram system, for every medium: the website, decks, social posts, docs figures, the product. Read the [README](README.md) in full first: what a diagram is, what's here, how each medium uses it, the parts and the rules. Then the [root `AGENTS.md`](../AGENTS.md).

## Making a diagram

1. **True to the docs.** Check every claim against the current Qdrant docs (the qdrant-docs tools). Ids and scores can be illustrative; named numbers, versions and limits come from the docs. Say in the file's header comment which docs pages it follows and when you checked them.
2. **Draw with the kit only:** marks, connectors, text and parts from `kit/`, math from `lib.ts` and `rand.ts`, on the runtime (`runtime.ts`; `canvas.tsx` for React). If a diagram needs a part the kit doesn't have, add it to the kit (`kit/parts-more.ts`, with a line in its list) so every diagram gets it, and show it in the studio's catalog (`studio/components/diagrams/parts-catalog.tsx`). Never draw a one-off mark, arrow or chip in a diagram's file.
3. **Colors by role, through `diagrams.css`:** neutrals for the quiet parts, the family for depth and lit marks (`data-diagram-tone`), `series(p, i)` for groups and categories (indigo always first, then teal, blue, orange, purple; design lead, 2026-12-11), a line in the color of the object its data comes from (`tint`; neutral when that object is neutral or nothing flows along it), `p.accent` (amaranth) only for Qdrant itself (the kit colors anything labelled Qdrant, or pass `qdrant: true`) and the one key mark. Never a hex, never a color by name. Every label sits on a solid background (the kit's chips do it); never a see-through label.
4. **Icons:** Lucide only, with `icon()` from `kit/icons.ts` (a name from `icons`, or any Lucide icon). Never draw an icon by hand. A label that names a tool that works with Qdrant leads with its brandmark (`kit/brands.ts`; the kit's chips, containers, node cards and sequence actors do it by the label), Qdrant's in amaranth; add a tool to `brands.mjs` from Simple Icons or the repo's files, never a competitor, never redrawn.
5. **Motion:** `cycle()` and `step()` from `kit/motion.ts`: build, hold, fade; the finished frame for reduced motion.
6. **Interactive?** Put it in `DiagramFigure` (`figure.tsx`, React) or `mountFigure` (`figure-dom.ts`, any page): choices above, a status line under it that says what the drawing shows.
7. **Check it** on the studio's Diagrams page in dark and light, in two or three styles and families, then run `pnpm lint`, `pnpm typecheck` and `pnpm build`. In a creative, render it with `review/render.py` and look at the image.

## The plain-page build

`dist/` is generated: after changing the runtime, the kit, the helpers, `figure-dom.ts` or `diagrams.css`, run `pnpm diagrams` and commit `dist/` with the change (`pnpm diagrams:check` fails when it's out of date). Never edit `dist/`. React-only code (`canvas.tsx`, `figure.tsx`, `examples/articles.tsx`) stays out of `browser.ts`, the bundle's entry.

## Changing the system

- A rule the design lead decides goes in the README's "Rules", with who decided it and when, in the same commit. A rule only for the website also goes in `web/guidelines.ts`.
- Colors change in `diagrams.css`, from the primitives, never in a diagram.
- Nothing here is a decision until the design lead keeps it.
