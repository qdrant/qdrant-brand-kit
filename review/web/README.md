# Website review

Review the website's pages before a PR: render every page in the studio at desktop, tablet and phone width, in dark and light, run the automatic checks, and write a report and contact sheets. For the team and for agents. The [`web-reviewer`](../../.claude/agents/web-reviewer.md) agent runs it, then looks at the renders for what a script can't judge. It reports; it never fixes.

**Mechanics only**, like the creatives' [`review/`](../README.md): the values come from the repo. Heading sizes are the type scale's classes from `web/lib/type.tsx`, resolved by the page's own CSS at each width; the section padding is `--qd-layout-section-padding-min` and `-max` from `primitives/spacing/spacing.css`; the link color is `.web-link` from `web/styles/web.css`; each finding cites its rule by title from [`web/guidelines.ts`](../../web/guidelines.ts), and the report flags a title that's gone.

## Use

From the repo root (`pnpm install` once):

```bash
pnpm review:web
pnpm review:web --pages home,blog --widths 1440 --themes dark --out ~/qdrant-web-review/home-only
```

- **Pages**: every page in `studio/lib/web-pages.ts` (the studio's Pages, `/pages/<slug>`). Resilience, a test page, is hidden from the studio (2026-12-02), and the script still skips it if its route comes back. `--pages` takes slugs.
- **Server**: it reuses the studio on port 3000 (`--port`) when that server runs from this checkout, and otherwise starts `pnpm dev` on 3400 or the next free port and stops it at the end (`--keep-server` leaves it running). `--url` uses any server you give it.
- **Renders**: 1440, 1024 and 390 wide (`--widths`), dark and light (`--themes`, set through the studio's `theme` in localStorage), with reduced motion so diagrams show their finished state (`--motion` turns motion on). Only the website's page is rendered: the studio's bars are hidden.
- **Output**, in `--out` (default `~/qdrant-web-review/<date-time>`; never inside the repo): `report.md` and `report.json`, `contact-sheet.png` (every page's first screen in every render), `sheets/<page>.png` (each page full length, all renders), `renders/<page>/<page>-<width>-<theme>.png`, and `sections/<page>/<width>-<theme>/<nn>-<section>.png`, one image per section, numbered as in the report.
- It exits 0 when nothing fails, 1 when a check fails, and 2 when it can't run (no Chrome, no server).

Needs Google Chrome or Chromium (`QD_CHROME` for another path), and `playwright-core`, installed with the repo's dev dependencies. About five minutes for every page.

## Checks

Findings are **fail** (a rule broken) or **warn** (worth a look). The same finding in several renders is listed once, with the renders it shows in.

| Check | What fails | Rule |
| --- | --- | --- |
| Errors | Console errors, page errors, failed requests (4xx, 5xx) | The page's health |
| Theme | The page didn't render in the theme asked for | A page is all dark or all light |
| Sideways scroll | The page is wider than the window, or something runs past its edge that nothing clips | Use the breakpoints from the primitives |
| Placeholder | A `MediaFrame` still in the page | Pages are built from the library |
| Contrast | Text under WCAG AA: 4.5:1, or 3:1 from 24px (18.66px bold). Measured against the page rendered again with all text transparent, under each line of text, at its worst tenth (so a stray star or hairline doesn't decide it) | Follow the color guidelines' contrast steps |
| Raster image | A PNG, JPG, WebP, AVIF or GIF in an `img`, `source`, SVG `image`, poster or CSS background. Allowed: photos of people (`PEOPLE`) and GitHub avatars, the Demo page's screenshots (`DEMOS`), and blog thumbnails (`web/assets/blog`) on the blog and a post | Supporting visuals are code; people and demos can be media |
| Fonts | A font face that fails to load; text whose first family the page never loads, or a generic family (warn: a loaded family that isn't Mona Sans) | Type |
| Page heading | Not exactly one H1, or an H1 not at `heading.page`'s size at that width | A page's H1 is always the page heading |
| Heading size | A heading at a size that isn't one of the type scale's (`type.h1`–`h6`, `heading.*`) at that width, or Bold (warn: another weight than the headings') | Headings from 56px, in Medium |
| Section padding | A section's top or bottom padding under the website's 64px (warn: over it) | Lay out on a 1200px container |
| Link color | A text link that isn't `--web-link`: one with `.web-link`, or one in running text (warn: a standalone link with neither `.web-link` nor `.web-link-quiet`) | Links are indigo |

What the checks leave out, on purpose:

- **Section padding**: the navbar, bars (the announcement bar, the anchor nav), the hero (its own spacing) and the footer's bottom; and the sides the website's rules set apart (`measure.mjs`, `exemptTop` and `exemptBottom`): cards right under the hero, a section opening with its title cell, the results and the lead quote as one section, a call to action with a graphic and the footer after it, and a side marked `data-padding-top="close"` or `data-padding-bottom="close"`, like the blog's featured post and all posts ("The blog's posts read as one listing").
- **Link color**: buttons, the navbar, menus and the footer (they keep their own hover), whole-card links, `.web-link-quiet` titles, and links in product screens.
- **Headings**: headings inside product screens (`data-context="product"`), which follow the product's scale.
- **Headings**: a heading marked `data-heading-scale="kept"`, a size the design lead keeps off the scale on purpose (the customer stories' titles, set like a paragraph at 16px, 2026-12-16).
- **Contrast**: text in `aria-hidden` illustrations and in SVG or canvas. Text in product screens is measured and marked as such.

## What the checks can't judge

The end of `report.md` lists it: composition (container, gaps, collapsing on phones), lines and material, color by eye (where amaranth and indigo go), icons, diagrams, copy, hover and focus states, and motion. Look at the section images for these, or run the agent: in Claude Code, ask for the `web-reviewer` agent.

## Known limits

- The renders are still and use reduced motion: hover, focus and animation aren't reviewed.
- Contrast over a moving canvas is measured on one frame.
- Dev-server warnings in the console that aren't errors are ignored.
