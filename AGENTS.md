# Start here (for agents)

This repo is the Qdrant brand system: the rules and materials for **creatives** (social posts, ads, banners, event graphics), the **design system** for web UI (shadcn), with the web sections and the product screens built from it, the **diagram system** for every medium, and a studio to review them. This page is a map: it tells you what to read and the rules you must never break. The values live in the linked files. **For any part, asset or rule you use, read its README in full.**

## Making a creative

**Booths?** Read only [`guidelines/print/booths.md`](guidelines/print/booths.md), its `booths.tokens.json` and what it links to. None of this page's questions are asked, and only its Never list applies (visual designer, 2026-11-27; Never list 2026-12-09). Every booth goes to the design team before the vendor, with the warning in `booths.md` section 1 (2026-12-15).

**Stickers?** Read only [`guidelines/print/stickers.md`](guidelines/print/stickers.md), its `stickers.tokens.json` and what it links to, and build with [`review/sticker/`](review/sticker/). Nothing else on this page applies, and none of its questions are asked (visual designer, 2026-11-27).

**A deck?** Read [`guidelines/decks/README.md`](guidelines/decks/README.md) too: two cover options (space imagery and a pattern), a solid cover only when asked, and patterns on divider, closing and title-only slides (visual designer, 2026-12-18). Nothing reaches into the 48 px above a slide's footer: content that doesn't fit is shrunk within the type scale, never run into the footer (visual designer, 2026-12-18).

**Printed?** If the person asks for something printed (flyer, brochure, poster, roll-up, business card, booth, print PDF), also read [`guidelines/print/`](guidelines/print/) first: it's the only place for the print rules and adds them on top of everything below. In short: the vendor's spec first; Qbot without its glow; space imagery only on small prints, at 300 dpi; instead of the main-visual question, ask for space imagery (small prints) or plain (light or dark; booths on the look's own gradient with Motion Streaks, indigo, amaranth or teal, 950 to 600 with grain, never black, with the White logo), with or without a pattern, never pattern only; a QR code replaces the button; gradients and Motion Streaks get grain and a banding check before every export (`review/banding.py`, inside `print.py`, 2026-12-15); CMYK, never RGB; large format is in progress, so treat it as a test (visual designer, 2026-11-20 and 2026-11-26).

1. **Ask only for the main visual.** Unless the request names it (tone words like "fun" don't count, 2026-12-11), ask whether the creative has space imagery (astronaut), Qbot, a pattern only, or headshots (speaker announcements), with the recommended one marked ([`guidelines/`](guidelines/) section 1). If they say not to ask ('just do it', 'you decide'), take the recommended one, indigo and one version (in bulk, the colors cycle 60/20/20 instead of asking, [`guidelines/`](guidelines/) section 2a, design lead, 2026-12-15), and never invent facts (the skill's fast path, (visual designer, 2026-12-11)). Don't ask design questions (tone, pattern, layout, mask, other sizes): take them from the rules. A **technical article hero** (898×300) asks nothing: it's a new space image alone, with no text (visual designer, 2026-12-11), never the title even when asked; a "hero" with a `qdrant.tech/articles/` link is one (visual designer, 2026-12-11). Where a rule offers options, make each one and show them together, with the recommended one marked; the person picks (visual designer, 2026-11-20).
2. **Read, in this order:**
   - [`guidelines/README.md`](guidelines/README.md): all of it. Section 11 (Composition) is how to lay a creative out. There are no fixed post templates.
   - [`primitives/typography/README.md`](primitives/typography/README.md), "Text in creatives": the title scale, the one supporting size and "Size up when there's room". Classes `.qd-title` (`--medium`, `--long`) and `.qd-supporting`.
   - [`guidelines/layout/README.md`](guidelines/layout/README.md): shapes, margins, grid, gap roles, Box, and "Steps for an agent".
   - [`guidelines/layout/checks.md`](guidelines/layout/checks.md): what every creative must pass.
   - Then **only** what you use: [`brand-assets/logo/`](brand-assets/logo/), [`icons/`](brand-assets/icons/), [`patterns/`](brand-assets/patterns/), [`imagery/`](brand-assets/imagery/) (incl. `headshots/`) and its style, [`imagery-scifi/`](brand-assets/imagery-scifi/), [`mascot/`](brand-assets/mascot/), and the parts in [`brand-components/`](brand-components/) (button, headshot-card, headshot-circle, partner-lockup, code-block).
3. **Build** in HTML/CSS with the repo's CSS and classes, equal space at the top and the bottom: the groups spread, or sit on the bottom margin under the logo, unless a visual fills the space below ([`guidelines/`](guidelines/) section 11, rule 7, 2026-12-16; a single square with space imagery puts the heading at the bottom-left, section 5, visual designer, 2026-12-11), and [`guidelines/layout/size-up.js`](guidelines/layout/size-up.js) loaded (2026-12-10). Never redraw the logo, a part or a pattern.
4. **Review it** with [`review/`](review/): `render.py`, `check.py`, `sheet.py`. Fix every fail, then look at each render yourself (the checker lists what it can't judge).
5. **Show** the contact sheet and the images, nothing else. Don't say what you'd ask or change: the person decides, and asks for changes if they want any (visual designer, 2026-11-20). If the request asked for something the rules don't allow (a Bold title, a glow, Qbot with headshots), say so in one short line and offer their version too, marked off-brand, never a lecture ("Never" below; visual designer, 2026-12-11).

## Making a diagram

A diagram anywhere (the website, a deck, a social post, a docs figure, the product) is drawn with the brand's diagram system, [`diagrams/`](diagrams/) (design lead, 2026-12-01). Read [`diagrams/README.md`](diagrams/README.md) and [`diagrams/AGENTS.md`](diagrams/AGENTS.md) in full: true to the current Qdrant docs, drawn only with its kit, its colors by role (amaranth for Qdrant itself and the one key mark), every label on a solid background, icons from Lucide only, a tool it names led by that tool's brandmark (Qdrant's in amaranth, allowed inside a diagram in creatives too, never in place of the logo; design lead, 2026-12-01), checked on the studio's Diagrams page in dark and light. Decks and social posts load its two plain files, `diagrams/dist/diagrams.js` and `diagrams.css` (example: `diagrams/examples/html/post.html`). It's a proposal until the design lead decides its parts. In a creative, a diagram is the main visual's supporting graphic only when the person asks for one.

## Building web UI

1. **Read, in this order:** [`design-system/AGENTS.md`](design-system/AGENTS.md) (the UI rules, and which "Never" rules below apply to web UI), [`design-system/DESIGN.md`](design-system/DESIGN.md) (the look and its decisions), then for a web section [`web/AGENTS.md`](web/AGENTS.md) and the website's rules in [`web/guidelines.ts`](web/guidelines.ts) (also in the studio, Web, Docs, Guidelines), and for a product screen (Qdrant Cloud Console, Web UI) [`product/AGENTS.md`](product/AGENTS.md). A website rule the design lead decides goes into `web/guidelines.ts` in the same commit.
2. **Use what exists:** the components in `design-system/components/`, styled only through the primitives.
3. **Pick the context:** indigo is the accent for product (the design system's default), amaranth for brand and marketing. The website and other marketing UI put `data-context="marketing"` on their root ([`design-system/AGENTS.md`](design-system/AGENTS.md)). The website's buttons and checks are indigo all the same: it sets that context's accent to indigo, with amaranth kept small (design lead, 2026-12-14; [`web/guidelines.ts`](web/guidelines.ts)).
4. **Check it in the studio** ([`studio/`](studio/)): `pnpm install` once, then `pnpm dev` from the repo root, in dark and in light.
5. **Run** `pnpm lint`, `pnpm typecheck` and `pnpm build` before committing.

## Never

These rules are written for creatives. [`design-system/AGENTS.md`](design-system/AGENTS.md) says which ones also apply to web UI.

They're the brand's defaults, not a wall (visual designer, 2026-12-11): a person can override one for their creative. The agent says it doesn't follow the guidelines, offers the on-brand way, and if they still want it makes theirs next to the on-brand one, marked off-brand ([`skills/qdrant-creative/SKILL.md`](skills/qdrant-creative/SKILL.md), "When the request breaks a rule"). Never overridden: made-up content, changing or redrawing a logo, a placeholder logo or photo, a downloaded photo, and text that fails contrast. A partner's logo comes from a trusted source, without asking (the partner's own brand or press page first, then a logo library such as Brandfetch; the official file, never one redrawn, traced or recolored by hand, and the source said in one line; visual designer, 2026-12-11).

- Invent content (copy, dates, speakers, links). Write copy only when asked. Never add an eyebrow or label the person didn't ask for ([`guidelines/`](guidelines/) section 11, rule 3, 2026-12-14).
- Change an approved pattern, the logo or an approved part. Never redraw them.
- Use Bold for titles, right-align text, mix alignments, or use more than two text sizes outside the headshot parts and the card body in cards ([`primitives/typography/`](primitives/typography/), 2026-12-11).
- Put Qbot with headshots or with a generated image, or use two heroes. Qbot is always the transparent PNG, never drawn into an AI-generated image or scene ([`brand-assets/mascot/`](brand-assets/mascot/), 2026-12-14).
- Put Qbot between text blocks or over text, the logo or the button, or cut its face ([`guidelines/`](guidelines/) section 6). Never give Qbot a glow or drop shadow, in any medium (visual designer, 2026-12-10): use the plain PNG with `.qd-mascot` from `brand-assets/mascot/3d/mascot.css`.
- Use an icon that isn't from Lucide, or put an icon in a button ([`brand-assets/icons/`](brand-assets/icons/)).
- Use red as a background without the person's yes.
- Show, recommend or deliver a creative that fails contrast or puts text, the logo, the button or a headshot outside the margins or story safe zones ([`guidelines/layout/checks.md`](guidelines/layout/checks.md)).
- Resize the button to make room, use the monochrome Black logo, put the red brandmark on a red pattern, or mask a light-colored pattern ([`guidelines/`](guidelines/) sections 3, 4 and 11).
- Generate an image the creative doesn't need. Space imagery (astronaut) is generated new for every creative that uses it, without asking; for a set of creatives with text, one square image for the whole set, cropped to every size ([`brand-assets/imagery-scifi/for-text.md`](brand-assets/imagery-scifi/for-text.md), 2026-12-10). A new Qbot pose only when the person asks for one the approved poses don't have (visual designer, 2026-11-20), 3D only, built with `brand-assets/mascot/3d/scripts/build-prompt.mjs` and sent to the Design Lab tool (2026-12-10).
- Save working files, renders or photos inside this repo. Work in a folder outside it, with absolute paths.

## Changing the repo

- **Ask the visual designer before changing any rule or file**, and say what you'd change and why. Rules come with a decision date.
- Other chats edit this folder too: commit only the files you changed, and push. If a push to `main` fails with a GitHub "Internal Server Error", push to a temporary branch, run `gh api -X PATCH repos/qdrant/qdrant-brand-kit/git/refs/heads/main -f sha=<sha> -F force=false`, then delete the branch.
- **When a rule changes, update this file in the same commit** if the change touches anything listed here.
- **Primitives are generated from their `.tokens.json`.** Change the JSON, run `pnpm tokens` (or `node primitives/build.mjs`), and commit the JSON and the generated files together. Never edit generated CSS.
