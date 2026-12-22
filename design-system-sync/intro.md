Qdrant's brand system for everything made in Claude: Design canvases (social posts, ads, banners, landing pages, screens), Slides, Data dashboards, Motion and Whiteboard diagrams. It is a mirror of the brand kit repo, [qdrant/qdrant-brand-kit](https://github.com/qdrant/qdrant-brand-kit), rebuilt from it by `design-system-sync/`. Every token, rule and file here comes from the repo. To change anything, change the repo and sync again: this page is read-only.

## How to use this system

- **Read this page, then the sections for your job.** Each section below is a repo document, copied word for word. When a section and this page disagree, the section wins.
- **Rules come in three kinds.** Must: never break it. Suggest: the default, the person can choose otherwise. Ask: ask the person and do what they pick. Each rule carries who decided it and when.
- **Tokens only.** Every color, size, radius, gap and font comes from a token in this system (`var(--qd-…)`). Never a hex, `rgb()` or `oklch()` value of your own.
- **Reuse, never redraw.** The logo, Qbot, the patterns and the brand components are used as they are.
- **Never invent content.** Use only the copy, dates, places, speakers and links the person gives.
- **Repo tooling is not here.** The sections name scripts and commands (`review/`, `render.py`, `pnpm dev`, `build-prompt.mjs`, `print.py`) that run only in the repo. On a canvas, follow the rules they check and skip the commands. For a creative that must pass the brand review, use the `qdrant-creative` skill, which runs them.

## Which sections to read

| Making | Read |
| --- | --- |
| A social post, ad, banner or event graphic | Creatives, Creative layout, Typography, then only what you use: Logo, Icons, Patterns, Qbot, Brand components |
| A landing page or web screen | Web, Product UI and the design system, Colors, Typography |
| A Qdrant Cloud screen | Product UI and the design system |
| A deck | Decks first (cover options, which slides get a pattern), then Typography (channel sizes), Colors, Logo, Icons, Patterns; Diagrams for any diagram |
| A dashboard or chart | Colors (data viz and chart roles), Typography |
| A diagram | Diagrams |

## Contexts and themes

- **Dark is the default.** Light is `data-theme="light"` on the page or on any section, and `data-theme="dark"` switches a section back. Both themes are in the tokens.
- **The accent depends on the context.** Creatives and brand pieces use amaranth. Product UI uses indigo, the design system's default. The website is marketing but its actions are indigo too, with amaranth kept small. The tokens here carry the product default (`qd-ui-accent` and the shadcn `primary`); the Product UI and Web sections say how each context sets its accent.

## Not in this system

- **Generated imagery** (the Sci-Fi astronaut style): made with the Design Lab tool through the `qdrant-creative` skill, never drawn by hand or approximated. Its rules live in the repo, `brand-assets/imagery-scifi/`.
- **Print** (booths, stickers, flyers, roll-ups, print PDFs): made with the `qdrant-creative` skill from `guidelines/print/` in the repo, never from a canvas.
- **The web and product component library** as live code: the UI component cards here are static renditions. The real components are shadcn in `design-system/components/` in the repo.

## Patterns are code

Patterns are never images. The Patterns card runs the repo's own pattern engine, so a pattern is rendered at the exact size and shape you need, from the color tokens. Pick from the approved presets and colorways only (Patterns section, and Creatives section 2a).
