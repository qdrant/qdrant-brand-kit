# Booths

How to make booth graphics (back walls, counters, cabinets, headers, banners, hanging signs) from one request, with no Figma or Adobe step, ready for the vendor. Decided by the visual designer on 2026-11-27. Booths are large-format print: everything in [`README.md`](README.md) holds unless this page says otherwise.

**Agents: when the request is for a booth, read only this page, [`booths.tokens.json`](booths.tokens.json) and the files this page links to.** Not the rest of `guidelines/`, social sizes, headshots, imagery or other print formats. Don't ask the main-visual or channel questions. The rules a booth needs from those files are in section 9, and the [`AGENTS.md`](../../AGENTS.md) Never list still applies (visual designer, 2026-12-09).

| File | What it is |
| --- | --- |
| `booths.md` | The booth rules (this page) |
| `booths.tokens.json` | Piece types, sizes for reading distance, logo size, eye level, QR code, dpi, profiles, draft and final settings |
| [`review/print.py`](../../review/print.py) | Builds the drafts and the final PDF, and runs the checks ([`review/README.md`](../../review/README.md#booths)) |

## 1. How a booth request runs

The agent runs only on Claude's cloud servers. Nothing is saved on the requester's computer, and the only file it delivers is the final PDF for each piece (visual designer, 2026-11-27).

1. **One set of questions** to the requester (usually field marketing, who talks to the vendor), in as few pop-ups as possible:
   - the event;
   - **the vendor's spec sheet, attached in chat. Required** (visual designer, 2026-12-09): without it the agent asks for it again and doesn't start. It never builds a booth from defaults or a guessed size;
   - where it's printed, Europe or US, only if the spec names no color profile (section 7);
   - for each wall: does it stand on the floor or hang, and what covers it (counter, cabinet, TV, furniture);
   - the copy and partner logos. Never invented; "Write it for me" uses the writing-style and messaging skills;
   - a QR code? Only if the requester wants one, and then its link, from the requester (visual designer, 2026-12-09).
2. **Say how long it takes, before starting** (visual designer, 2026-12-15), once, right after the last question, so nobody thinks it's stuck: *"On it. Drafts take about 1 minute per wall; the final print file takes about 3 to 4 minutes per wall after you pick one. I'll show you each step."* followed by the design team warning (step 6). Then one short line again before the final render: *"Making the print file now, about 3 to 4 minutes per wall."* Measured on 2026-12-15 on a 2880 × 2500 mm back wall: a draft in about 10 s, the final (streaks, smoothing, grain, the banding check, CMYK and PDF/X-4) in about 150 s on a laptop; the times above leave room for a slower cloud machine.
3. **Read the spec:** every piece's size, bleed, safe area, keep-clear zones (TV, cut-outs, seams, hardware), dpi, color profile, file format and deadline. Look at every page: many vendor sheets are flattened drawings. Anything missing or contradictory goes to the requester in one message, with what was found (for example labels that don't match the size list, or notes left from another show). Two gaps never block (visual designer, 2026-12-09): **no safe area** (many vendors don't give one): the print margin (section 2) keeps content well inside, and the checks mark the safe area 👀; **no color profile:** the region's standard profile (section 7).
4. **Three draft previews** of each wall, at `drafts.dpi` (10 dpi, about 10 s each; no grain or banding check, which run on the final only), with the guides drawn on them (section 8). Same copy and content positions, all in the booth's one color (section 3). **Three different booth looks out of the six** (section 3), so the requester has a real choice; each look keeps its own values and placement (visual designer, 2026-12-10; replaces varying values and placement, 2026-12-09). The requester picks one, so nothing in the final file is a surprise (visual designer, 2026-11-27).
5. **The final render** of the chosen draft only (section 6), then the checks (section 8). Only a file that passes every hard stop is delivered.
6. **Every booth goes to the design team before the vendor** (visual designer, 2026-12-15; replaces "the first five booths, then only a new vendor or a 👀", 2026-12-09). A home or office printer can't show banding, grain or how the colors print, so the agent never presents a booth file as ready for the vendor. It shows this warning **twice**: with the time notice at the start (step 2), and in the message that delivers the files, word for word:

   > ⚠️ Before this goes to the vendor, send the proof and the PDF to the design team for a check. Gradients, grain and print color can't be judged on a screen or an office printer.

   `print.py` adds the same line to the booth's check report (`review.designCheck` in `booths.tokens.json`).

## 2. Pieces and layout

Every booth is built from scratch from these rules: there is no master booth design (visual designer, 2026-11-27). Sizes, bleed, keep-clear zones and file format come from the vendor's spec, never from a default. The piece types are in `booths.tokens.json`.

- **Margins:** the print margin, 8% of the short side, never under 1.5 × the safe area when the spec gives one ([`README.md`](README.md) section 2).
- **Logo top left,** with the margin as its clear space (visual designer, 2026-11-27). Its size is in section 5.
- **Heading:** the left column, in the eye-level band of a standing wall (section 5). Never under a TV or behind a cabinet.
- **The heading is always the largest and most prominent text on a booth** (visual designer, 2026-11-27). Everything else uses the supporting size, including labels like "Launch Pad" over a TV.
- **Two text sizes,** the heading's and the supporting size ([`AGENTS.md`](../../AGENTS.md) Never). The heading starts at `type.title` and gets smaller only until its longest word fits its column, never below `type.titleMin` (360 pt) (visual designer, 2026-12-09). When the longest word doesn't fit at 360 pt, the agent offers the requester both: shorter copy, or the heading moved to where it fits (for example a wide strip above a TV) (visual designer, 2026-12-09). It never goes smaller.
- **Too much copy:** when the copy doesn't fit at the two sizes, outside the keep-clear zones, the agent asks the requester what to keep and what to cut (visual designer, 2026-12-09). It never shrinks text or adds a size.
- **On the look's color** (visual designer, 2026-12-10 and 2026-12-15): white text on the look's own gradient, indigo, amaranth or teal, from its 950 at the top to its 600 at the bottom (section 3). Never black or the dark page color, and no light booths. It replaces one solid 800 (2026-12-10) and "dark only" on the dark page color (2026-12-09).
- **Counters and cabinets:** the logo at `logo.counterHeightShare` (12% of the piece's height), on the front only (visual designer, 2026-12-09). **No look on counters and cabinets** (visual designer, 2026-12-15): they carry the booth's gradient and its Motion Streaks only, so the back wall's look stays the one pattern and the counter in front of it reads calm (`pieces.counter.look` false in `booths.tokens.json`). A counter that wraps (front plus sides) gets a 👀, and the agent asks where the folds are before placing anything.
- **Keep-clear zones:** nothing important where the spec puts a TV, cut-out or seam, or where a counter, cabinet or furniture covers the wall. Nothing important below `eyeLevel.floorClear` from the floor.

## 3. The background: always two layers

A gradient in the look's own color with Motion Streaks in it, and a generative pattern on top (visual designer, 2026-12-15). **The gradient is Gradient 1**, picked in the booth looks Gradient lab after a print simulation in both regional profiles: it's made safe for print with an OKLab blend, a range wide enough that each 8-bit step is narrow, and 2% grain added at the delivered resolution, as print banding guides advise. It replaces one solid color (2026-12-09 and 2026-12-10), which had replaced gradients after a print-quality review (banding, muddy darks near the ink limit, color shift across the blend). **Motion Streaks are part of the gradient image** (visual designer, 2026-12-15; replaces "no Motion Streaks", 2026-12-09): they're painted into it before the grain, so the smoothing, the grain and the banding check cover them too. Still no light beams. [`review/booth/booth.js`](../../review/booth/booth.js) draws both layers.

| Layer | What | What may change per event |
| --- | --- | --- |
| **Base** | **Gradient 1 in the look's own family** (`background.base`): its 950 at the top, 800 in the middle, 600 at the bottom, top to bottom (90°, locked), blended in OKLab and eased at both ends. Indigo look on the indigo gradient, amaranth on amaranth, teal on teal (visual designer, 2026-12-15; was one solid 800, 2026-12-10). It's the piece's one image: painted at `background.paintDpi`, enlarged to the vendor's dpi (at most `background.maxDpi`, 100), with `background.base.grain` (2%) grain added by `print.py`. **With Motion Streaks** (`background.streaks`): Motion-Streaks-Pattern-A's streaks at its approved values, in the family's 400 (indigo 400 on indigo, amaranth 400 on amaranth, teal 400 on teal), painted into the gradient before the grain. They fade out softly around the logo, text and QR code over 8% of the piece's short side, never with a hard edge, so text always sits on the calm gradient. No light beams. The page can't set it: a base color passed in stops the build | Nothing: it follows the look's color |
| **Look** | One of the six booth looks (below), **generated as SVG by the pattern engine** (`renderPatternSvg`, the engine's own `appendSvg`), so it's vector in the PDF with no dpi. **No background at all**, on top of the base | Which of the six looks, and its color family (below). Nothing else: its values, colors and placement are fixed |

- **Where the look goes:** on every piece except counters and cabinets, which carry only the gradient and its streaks (section 2). The content is placed first. The look fills the whole piece and goes **around the letters, not the text boxes** (visual designer, 2026-12-15): only hexagons that touch a letter of the heading or supporting text, or the logo's own shape, grown by `look.glyphClear` (0.12 of the letter's size), are deleted. So the pattern runs between words, beside short lines and up to the logo, never sits behind a letter, and is never cut in a box shape as if with a knife. The QR code keeps its box, for its quiet zone. No fade, so the rest of the look stays at full strength (`look.fade` locked at 0). It replaces deleting every hexagon that touches a content block's box (2026-12-10), which had replaced a 2.5 in clear space and an 8 in fade.
- **Placement is fixed with each look** (visual designer, 2026-12-10): the look is centred at its preset's `settings.booth.center`, in % of the piece across and down, as approved. It may run behind the TV and other keep-clear zones (they're covered anyway, and not every booth has a TV). It replaces a placement picked per booth (2026-12-09).
- **It fills the full height of the piece.** Its field is drawn on a canvas wide enough to cover the piece, never moved in a way that leaves a cut edge. Ring fade and softness stay at values that let the pattern run to the edges.
- **Color** (visual designer, 2026-12-09): the look is indigo, amaranth or teal (`background.lookColors`), one family per booth, never mixed. **The look is monochrome, in the family's 200, on the same family's gradient** (visual designer, 2026-12-10; was three steps per look on the dark page color). **Indigo is the default**, about 6 in 10 booths. Amaranth and teal, about 2 in 10 each, only when the requester says yes: the agent may offer them. Teal is approved for every pattern since the Sci-Fi direction (visual designer, 2026-12-08; [patterns README](../../brand-assets/patterns/README.md)). Each look's colorways are named `Indigo`, `Amaranth` and `Teal`; any other name stops the build.
- **Which look: one of six fixed, pre-approved looks** (visual designer, 2026-12-10), `background.looks`. They replace the four open hexagon looks with value ranges (Cluster, Outline, Rings, Pulse; 2026-12-09), so every booth uses a look the visual designer has already seen at booth size. Any other pattern, and any change to a look's values, colors or placement, stops the build ([`booth.js`](../../review/booth/booth.js)).

  | Look | What it is | Centre (across, down) |
  | --- | --- | --- |
  | `Look-1` | Small filled hexagons in fine, noisy rings | 82%, 42% |
  | `Look-2` | Outlined hexagons in broad, broken rings | 72%, 42% |
  | `Look-3` | Small filled hexagons in fine dotted rings | 50%, 50% |
  | `Look-4` | Small outlined hexagons in soft, wide rings | 50%, 50% |
  | `Look-5` | Look 4, centred right | 83%, 47% |
  | `Look-6` | Larger outlined hexagons in a wide, even field of rings, high on the wall | 64%, 24% |

  **Colors:** every look is the family's 200 only, on the family's gradient: indigo 200 on the indigo gradient, amaranth 200 on amaranth, teal 200 on teal (visual designer, 2026-12-15; on the family's 800 from 2026-12-10; replaces three steps per look, 700 to 200, on the dark page color). Booth looks may go lighter than 500, so the pattern stays visible after print; elsewhere the 500 floor stays ([patterns README](../../brand-assets/patterns/README.md)).

  **Sizes:** each look was approved on a 2880 × 2500 mm test wall. On another size it scales by the piece's area, like every generative pattern.
- **Mask:** the contrast score decides ([`guidelines/`](../README.md) section 4). Because the look never sits behind text, no mask is the usual result.
- **Grain and the banding check:** the gradient's 8-bit steps are smoothed, then `background.base.grain` (2%) Gaussian grain, the same on R, G and B, is added at the delivered dpi, and `review/banding.py` checks it in the vendor's CMYK from 2 m (`background.base.viewMm`). Still banded: more grain, 0.5% at a time, at most 4%; still banded at 4%, a hard stop ([`README.md`](README.md) section 3, visual designer, 2026-12-15; was no grain on a solid color). Never on the look, text or logo: they're vector on top.
- Picking an approved pattern, variant or colorway is not making a pattern. Anything outside the approved ranges goes through the Pattern Library review first.

## 4. Content layers

Top to bottom on the page; `booths.tokens.json` says which piece types use which.

| Layer | Required | Made of | Where |
| --- | --- | --- | --- |
| Logo | Yes | The repo's **White** logo SVG, full logo, all white, on every booth in every color: the red brandmark loses contrast on the colored backgrounds (visual designer, 2026-12-10; replaces the Dark logo, picked earlier that day). The hexagons under it are deleted | Top left, at the margin |
| Heading | Yes on walls | The main message, `.qd-title` | Left column, eye level |
| Supporting text | Optional | Short lines, stats, labels, `.qd-supporting` | Under the heading, or by the TV |
| Partner or customer logos | Optional | Official SVGs only, never PNGs: first from the repo's [`web/assets/logos/`](../../web/assets/logos/) when it has one, otherwise from the requester (visual designer, 2026-12-09). In [`partner-lockup`](../../brand-components/partner-lockup/) or logo tiles. Labels such as "Trusted by" are the requester's call (product or field marketing); the agent doesn't check them | In the open area, with their line of text |
| Footer row | Optional | QR code (replaces the button), handle, one short line. **A QR code only when the requester asks for one**, for the link they give, never invented, made only with [`review/booth/qr.mjs`](../../review/booth/qr.mjs): vector, black on white, quiet zone, error correction Q (visual designer, 2026-12-09). **A GitHub line** ("Star us on GitHub") uses the GitHub mark ([`web/assets/social/github.svg`](../../web/assets/social/github.svg)), never the word: "Star us on" at the supporting size, then the mark, and the line spans the QR code's width exactly on both sides; the mark grows to fill it (`qr.line`) (visual designer, 2026-12-10) | QR code `qr.fromFloor` above the floor, its line right above it |
| Photos, screenshots, Qbot | Never (visual designer, 2026-12-09) | No photos, screenshots or space imagery on booths. No Qbot for now: its files are too small for a wall. The agent says so and offers the look instead | |
| Guides | Never printed | Bleed, trim, safe area, keep-clear zones, eye level, floor line | Drafts and checks only |

## 5. Sizes for reading distance

From common exhibit guidance (1 in of capital height per 10 ft of viewing distance; 1 in per 3 ft for headlines). The heading minimum is confirmed (visual designer, 2026-12-09).

| What | Minimum (`booths.tokens.json`) |
| --- | --- |
| Heading cap height | `type.titleMin` (about 90 mm) |
| Supporting text cap height | 30 mm (`type.supporting`, 128 pt) |
| Logo | Wordmark cap height at least `logo.minCap` (100 mm, readable from about 10 m), and `logo.heightShare` of the wall's **shorter side**, so narrow, tall walls work too. It may grow up to `logo.maxGrow` (1.5×) in free space, never into a keep-clear zone. When the minimum doesn't fit outside the keep-clear zones, the largest that fits, with a 👀 (visual designer, 2026-12-09). A request for a bigger logo "seen from across the hall" points to a header or hanging sign |
| QR code | `qr.min`, 300 mm, its center between 1.0 and 1.6 m from the floor |

**Eye level** on a standing wall: `eyeLevel.band` (48 to 72 in from the floor). On a hanging piece, the lower third.

## 6. The final file

- **Vector:** the logo, text, QR code and the look. The text is outlined in the CMYK step, so the vendor needs no fonts.
- **One image, the gradient with its streaks:** everything else in the PDF is vector (the look, the logo, the text and the QR code). The gradient is delivered at the vendor's dpi, at most `background.maxDpi` (100), and is exempt from the vendor's dpi: a smooth gradient has no detail to lose (visual designer, 2026-12-15). Tested on 2026-12-15: a 2880 × 2500 mm wall exported in about 150 s with the streaks, the banding check and the CMYK conversion, with one 11340 × 9845 px CMYK image; the print PDF was 59 MB, because grain doesn't compress (was under 1 MB and no images with a solid color).
- **The image check** applies only to a raster image someone adds, such as a partner logo that exists only as an image: it must meet the vendor's dpi at its printed size.
- **Why:** nothing is rendered at full size and high resolution, so the export takes seconds and the file stays small. A full-size render was the slow step that hung a 40-minute cloud run.
- **Not chosen:** light beams (visual designer, 2026-12-11). Motion Streaks were added to the gradient on 2026-12-15 (section 3).
- **Export:** `print.py --format booth --dpi 20`: layout and checks at `final.layoutDpi`.
- **Walls over 5.08 m** (the largest PDF page Acrobat opens): at the scale the vendor asks for.
- **Color:** CMYK with the vendor's profile. **The gradient is converted by the profile like every other color: no rich black** (`background.base.richBlack` false; visual designer, 2026-12-10 and 2026-12-15). The rich black below applies only if the base goes back to the dark page color. Then the solid background is the brand's regional rich black ([`README.md`](README.md) section 3): **C90 M70 Y45 K90 in Europe, C25 M10 Y0 K100 in the US** (`background.richBlack`, picked with `--profile`), set after the conversion, not the profile's conversion of the screen color. **When the vendor's spec sets its own rich black, the vendor's value wins** (`print.py --rich-black`) (visual designer, 2026-12-09). It replaces C40 M0 Y0 K100 (2026-12-09, earlier that day).
- **File name:** the vendor's naming rule when the spec has one (for example "1COPY - 2880x2500mm - WALL - SCALE 1"). Otherwise event, piece and size: `kubecon-eu-26_backwall_2880x2500mm.pdf` (`fileName`) (visual designer, 2026-12-09).

## 7. Color profile

The vendor's spec gives the profile. When it doesn't, the agent uses the standard profile for where the booth is printed, without asking the vendor (visual designer, 2026-12-09); it decides from the event's city, and asks the requester in one short question only if that doesn't say. Europe: PSO Coated v3. US: GRACoL 2013. The agent downloads the profile from the ICC registry at color.org at run time (`color.profiles`), the same files as [`stickers.md`](stickers.md); nothing is stored in the repo (visual designer, 2026-12-09): `print.py --profile europe` or `--profile us`; the vendor's file with `--icc` always wins. The proof says which was used.

## 8. Checks

`print.py` runs these on every draft and final (visual designer, 2026-12-09). The agent writes the spec's keep-clear zones into the page (`#qd-booth`, [`review/README.md`](../../review/README.md#booths)); eye level, the floor line and the QR height come from the spec when it gives them, otherwise from `booths.tokens.json`, and the check says which. Hard stops never reach the requester as files. The proof and the pass/fail list use plain words ("Ready for the vendor", "Blocked: the heading sits behind the TV").

- Every spec value used; a default gets a 👀.
- **Keep-clear zones** and the **floor line** (hard stops): no text, logo or QR code in a zone or below the floor line.
- **Booth text** (hard stop): the heading is the largest text and at least 360 pt; supporting text at its size; two sizes at most.
- **Eye level** (👀): the heading's middle in the band on a standing wall. A 👀, not a stop, because a long heading may move to where it fits (section 2).
- **Logo size** (👀 when under): wordmark cap height at least 100 mm (section 5).
- **Counters and cabinets** (`"piece": "counter"`) (visual designer, 2026-12-09): about 1 m tall, so no floor line (unless the spec gives one), no eye level and no heading; the logo is `logo.counterHeightShare` (12%) of the front's height (hard stop).
- Contrast, and text on a calm background (the look never behind text).
- The QR code's size (with 0.5 mm tolerance) and its center height (hard stop).
- **QR link** (hard stop) (visual designer, 2026-12-09): `print.py` reads the code back from the render; it must open exactly the requester's link (`"qr"` in `#qd-booth`). A code with no link given, a link with no code, or a code that opens anything else is blocked. On a draft that doesn't scan at 10 dpi, a 👀; on the final, a stop.
- CMYK only, no RGB; no fonts left; one image, the base gradient (exempt from the vendor's dpi, section 6), plus only images someone added, each at the vendor's dpi or more at its printed size.
- `check.py`'s social-post checks (grid, title and supporting size, logo size, icons) don't apply to booths: it marks them n/a and leaves them to `print.py` (visual designer, 2026-12-09).

**Guides on the drafts:** safe area, content margin, each keep-clear zone by name (TV, cabinet...), the eye-level band and the floor line, drawn on the preview only.

## 9. Rules from elsewhere that booths keep

Restated here so a booth agent never has to read past this page (visual designer, 2026-12-09). Each links to its source.

- **Never invent content:** copy, dates, booth numbers, speakers, links ([`AGENTS.md`](../../AGENTS.md) Never).
- **No photos, screenshots or space imagery (the astronaut) on booths:** space imagery is for small prints only ([`README.md`](README.md) section 3). A request for a "space" feel gets the closest approved look, never drawn stars or planets.
- **No Qbot on booths for now** (section 4). Qbot's own rules: [`brand-assets/mascot/`](../../brand-assets/mascot/).
- **Amaranth only with a yes** ([`guidelines/`](../README.md) section 3), and teal the same on booths (section 3). The amaranth look sits on its own amaranth gradient, with the White logo, never the red brandmark (section 3, 2026-12-10).
- **No red or light background:** the base is always the look's own gradient (section 3). A request for a red booth gets the amaranth look on the amaranth gradient, with the requester's yes.
- **Patterns:** the six booth looks only, as they are (section 3). Anything new goes through the Pattern Library review.
- **The logo, patterns and approved parts** are never redrawn or changed ([`brand-assets/logo/`](../../brand-assets/logo/)).
- **When a requester pushes for something these rules rule out,** the agent says which rule and why, in plain words, offers the closest option, and points to the visual designer for an exception. It never builds the ruled-out version.

## Changing these rules

Ask the visual designer first. Add the date and what changed next to the rule. A new piece type or vendor is an entry in `booths.tokens.json`, not a new rule.
