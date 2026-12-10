# Review

Review a creative before it's shown: render it at exact sizes, check it against the repo's rules, and put the results on one contact sheet. For agents and people making creatives, and for testing the repo.

For generated images, also use the image review in [`brand-assets/imagery-scifi/review.md`](../brand-assets/imagery-scifi/review.md) and its `scripts/check-image.py`. A brand taste review (scoring and calibrated likes and dislikes) will be added here later.

**Mechanics only.** These scripts never decide a size, color or layout. Every rule value comes from the repo's own files (`guidelines/layout/layout.tokens.json`, `primitives/typography/typography.tokens.json`, `brand-assets/logo/logo.css`, `primitives/colors/colors.css`). If the repo doesn't give a value, the check says so instead of guessing.

| File | What it does |
| --- | --- |
| `render.py` | Opens a page in headless Chrome at each size, saves `<name>-<shape>.png` (exactly W×H), a `.bg.png` with the text hidden (for contrast), and `<name>-<shape>.json` with the measurements |
| `measure.js` | Added to the page by `render.py`. Records positions, sizes, fonts, colors and files. No rules |
| `check.py` | Runs the checks from [`guidelines/layout/checks.md`](../guidelines/layout/checks.md) and the type, logo, button and headshot rules on the measurements. Writes a table and lists what to look at by eye |
| `print.py` | Print export for one page: lays it out at 300 dpi with the format's bleed, margins and text sizes (from [`guidelines/print/print.tokens.json`](../guidelines/print/print.tokens.json) and the printer's spec), then writes the PDF with crop marks, converts it to the printer's CMYK profile with Ghostscript, makes a proof image and runs the print checks. See [Print](#print) |
| `print.js` | Added to the page by `render.py`. Does nothing unless `print.py` asks for a print layout |
| `sheet.py` | Puts every render in one labelled `contact-sheet.png`: rows are names, columns are shapes. An option of a shape (`<name>-<shape>-b.png`) gets its own column; `--label name="text"` replaces a row's name |

Needs Google Chrome (or Chromium) and Python 3 with Pillow (`pip install pillow`). Nothing else is installed. `render.py` finds Chrome on a Mac or on Linux (the cloud) by itself; set `QD_CHROME` to its path if it's somewhere else.

## Use

```bash
python3 review/render.py my-ad.html --out out/ --name alt-1 --sizes 1080x1080,1080x1350,1080x1920
python3 review/check.py "out/*.json" --md out/report.md
python3 review/sheet.py out/ --label alt-1="Comet, imagery"
python3 review/render.py my-ad.html --out out/ --name alt-2 --params "photo=b"   # extra query parameters for the page
```

Write the page like this:

- Load repo files from `/repo/…`, e.g. `<link rel="stylesheet" href="/repo/guidelines/layout/layout.css">`. `render.py` serves the repo there.
- Put one `.qd-canvas` in the page and add `<script src="/repo/guidelines/layout/canvas.js"></script>`. `render.py` passes `?w=&h=`, and `canvas.js` sets the shape and size from them.
- If the page loads files from a parent folder (e.g. `../inputs/photo.png`), pass `--root` with that parent folder.
- Never save pages, photos or renders inside the repo. Use a folder outside it, with absolute paths.

## Print

For anything printed, read [`guidelines/print/`](../guidelines/print/) first. Build the page as usual (one `.qd-canvas`), then:

```bash
python3 review/print.py my-flyer.html --format flyer-a4 --out out/ --name spring-flyer --icc printer-profile.icc
```

- `--format` is a preset from `print.tokens.json`. The printer's spec overrides it: `--trim 210x297`, `--bleed 3`, `--safe 5`, `--panels 100,100,97`, `--hidden-bottom 100`, `--min-dpi 150` (the vendor's image resolution, over the format's `minDpi`: 300 up close, 100 to 150 for large formats; the vendor wins, visual designer, 2026-11-26), `--pdfx 4`. The checks show which values still come from the preset. The file format has no brand default: pass the vendor's `--pdfx`, or the checks list it as not from the spec (visual designer, 2026-11-26).
- Margins are the format's `margin` (8% of the short side, never under 1.5 × the safe area), from the trim: 17 mm on A4, 12 mm on A5, 8.4 mm on A6. The shape and scale come from the finished size, not trim + bleed (visual designer, 2026-11-20).
- **Text sizes** come from the format's `title` and `supporting` in pt (`print.tokens.json`), so pages never set print sizes: `print.js` sets `.qd-title`, `.qd-supporting` and `.qd-icon`. `--print-scale small` uses `titleMin` and `supportingMin`, for space imagery when that keeps the text in the calm sky. `check.py` checks the print sizes instead of the social scale.
- **Grain:** image fades get a light grain in the PDF only, so they don't band in CMYK.
- `--icc` is the printer's color profile. **Without it** the run ends at the proof and `<name>-rgb.pdf` for review, not for the printer, and the color check fails: color is always checked, so nothing goes to the printer without the CMYK conversion (visual designer, 2026-11-20). With `--icc` but no Ghostscript, the color check fails, with how to install it.
- It writes `<name>.pdf` (for the printer, only with `--icc`), `<name>-rgb.pdf` (before CMYK, not for the printer), `<name>-proof.png` (the piece after cutting, folds dashed), `<name>-full.png` and `.json` (the 300 dpi render and measurements, for `check.py`) and `<name>-print.md` (the print checks).
- Print checks: printer's spec, margin, text size, text on a busy background (a hard stop: detail or a subject behind text that isn't in a card, visual designer, 2026-11-20), reversed text (light on dark: 10 pt or more, Regular or heavier, visual designer, 2026-11-26), no button (a QR code replaces it), images (Qbot fails with its glow; space imagery fails on a large format, small prints only; space imagery always needs 300 dpi, visual designer, 2026-11-26), folds, logo size, patterns (allowed since 2026-11-26: a 👀 to check the proof for fringing and moiré, and to ask before using the pattern mask), QR codes, image resolution (a hard stop: "Not doable for now", never a plain resize; measured on the part of the file that shows, so a cropped Qbot counts its crop), fonts (all text is outlined in the CMYK conversion, so the print file has no fonts; fails if any are left, visual designer, 2026-11-26), color. Then run `check.py` on the `.json` for the brand checks.
- **QR codes:** mark the QR code's element with the class `.qd-qr` (the code plus its quiet zone). The check fails under the format's `qrMin` (25 mm hand-held, 100 mm posters and roll-ups, 300 mm booths) or when it isn't dark on light. Test-scan it from the proof. A button on a print piece fails: the QR code replaces it (visual designer, 2026-11-26).
- Text and the logo stay sharp at any size in the PDF. A backdrop with a pattern, a mask or an image fade goes in as one 300 dpi image painted at the printed size, because Chrome's PDF export loses CSS masks; a plain color backdrop stays a flat color.
- Needs Ghostscript (`brew install ghostscript` on a Mac, `apt install ghostscript` on Linux) on top of what's listed above.

## Stickers

For stickers, read [`guidelines/print/stickers.md`](../guidelines/print/stickers.md) only. No HTML page: [`sticker/sticker.py`](sticker/sticker.py) builds the sticker straight from the image.

```bash
# Contour (die-cut around the subject): the image is the subject already cut out (RGBA).
# --avoid: areas the logo stays off (face, visor, hands, a light), in image px.
python3 review/sticker/sticker.py contour astronaut.png --out ~/stickers --name kubecon-astronaut --width 80 \
  --avoid 660,60,910,330 --avoid 195,330,330,455

# A predefined shape: the full image. --subject is the subject's mask (white on black); without it, rembg finds it.
python3 review/sticker/sticker.py shape space.png --shape circle --size 70 --out ~/stickers --name kubecon-circle
```

- `--region EU`, `US` or `both` (default): PSO Coated v3 or GRACoL 2013, downloaded once into `~/.cache/qdrant-stickers` (stickers.md section 1).
- It writes, per region, `<name>_EU.pdf` / `<name>_US.pdf` (PDF/X-4, CMYK only, `Artwork` and `CutContour` layers), plus `<name>-proof.png` (the cut drawn thick), `<name>-proof-cut.png` (the cut plate alone), `<name>-proof-art.png`, `<name>-sticker.md` (the checks) and `<name>_report.json`. It exits 1 if a check fails: never deliver a failed sticker.
- Contour: places the logo tab on the outline, merges the die line and checks the border, the logo, notches and the single cut path. Shapes: places the logo by the shape (round: center top or bottom; corners: a corner), reframes within 300 ppi, and picks the softest mask that passes contrast without darkening the subject's head, torso or hands, up to 80%.
- Every size, step and limit comes from [`guidelines/print/stickers.tokens.json`](../guidelines/print/stickers.tokens.json).
- Needs Python with `numpy`, `opencv-python-headless`, `Pillow`, `pikepdf`, `svgelements` and `potracer` (`pip install numpy opencv-python-headless Pillow pikepdf svgelements potracer`); `rembg[cpu]` for shapes without `--subject`; `pdftoppm` and Ghostscript for the proof.
- Not built yet: sheets of several stickers (A4, A5), and cutting out a freshly generated image (stickers.md section 8).

## Booths

For booths, read [`guidelines/print/booths.md`](../guidelines/print/booths.md) first. The same `print.py`, with two options:

- **Drafts:** `--dpi 10`, a few seconds each. Three per wall. For a booth, `print.py` also writes `<name>-guides.png`: the proof with the safe area, margin, each keep-clear zone by name, the eye-level band and the floor line. Never in the PDF.
- **Booth geometry:** the page says where the vendor's keep-clear zones are, in mm from the top left of the trim, taken from the spec:

  ```html
  <script type="application/json" id="qd-booth">{"stands": true, "zones": [
    {"name": "TV 49 + frame", "x": 817, "y": 349, "w": 1250, "h": 850}]}</script>
  ```

  `"qr"` is the requester's link, only when they asked for a QR code. Make the code with `node review/booth/qr.mjs "<link>" qr.svg` (vector, black on white, quiet zone, error correction Q; the npm `qrcode` package, pinned, is installed at run time into a temp folder, never into the repo) and put the SVG in a `.qd-qr` element. `print.py` scans it back from the render with zxing-cpp (`pip install zxing-cpp` in the cloud), OpenCV or macOS's detector, whichever is there, and blocks a code that opens anything else.
  `"piece"` is the piece type from `booths.tokens.json` (`backwall` by default; `counter` skips the floor line, eye level and heading, and checks the logo at 12% of the front's height). Optional, when the spec gives them (mm from the floor): `eyeLevel` `[low, high]`, `floorClear`, `qrFromFloor` `[low, high]`, and `floorAt` (mm from the top of the trim, if the floor isn't the bottom edge). Missing ones use the brand defaults in `booths.tokens.json`, and the check says so. A booth page without `#qd-booth` fails "Booth layout".
- **Booth checks** (`booths.md` section 8) (visual designer, 2026-12-09): keep-clear zones and floor line (hard stops), heading the largest text and at least 360 pt with one supporting size and two sizes at most, QR center height, eye level (👀: a long heading may move to where it fits), and the logo's 100 mm cap height (👀 when it can't fit). A wrong base color or colorway stops the build with "Blocked: ...".
- **Final:** `--dpi 20`: layout and checks at 20 dpi. The look is vector (`review/booth/booth.js`), and the background is one solid color, also vector: the PDF has no images. Nothing is painted at full size, so it takes seconds. The image check skips the background.

```bash
python3 review/print.py wall.html --format booth --trim 2976.6x2417.8 --bleed 0 --safe 51 --dpi 20 --icc printer.icc --pdfx 4 --out out/ --name wall
```

- **Profile:** `--icc` with the vendor's profile. When the spec names none, `--profile europe` (PSO Coated v3) or `--profile us` (GRACoL 2013) instead: downloaded from color.org at run time into a temp folder, never into the repo (`booths.tokens.json` `color.profiles`). `--icc` always wins. The Color check says which profile was used.
- **Background:** in the CMYK file, the solid background is the look's family at 800 (`booths.tokens.json` `background.base`), converted by the profile like every other color: no rich black (`background.base.richBlack` false; visual designer, 2026-12-10).
- **Rich black,** only for a dark neutral base (`background.base.richBlack` not false): the solid background is `background.richBlack` from `booths.tokens.json` (the regional values: C90 M70 Y45 K90 for `europe`, C25 M10 Y0 K100 for `us`; `--rich-black` with the vendor's value always wins), not the profile's conversion. The token holds one value or one per region (`europe`, `us`); with a pair, `--profile` picks it, also when `--icc` gives the profile. Text, logo, QR code and look keep the profile's conversion. The Color check fails unless the file has exactly one background fill at that value.
- **Needs** Ghostscript (`brew install ghostscript` on a Mac, `apt install ghostscript` on Linux) and pikepdf (`pip install pikepdf`). The PDF/X-4 output intent, version and trim and bleed boxes are written after Ghostscript.

`check.py` marks its social-post checks (grid, title and supporting size, logo size, icons) n/a on a booth: `print.py` runs the booth's own.

## What the checks can't judge

`check.py` ends with a short list to review by eye: hierarchy and calm, top and bottom spread, crops, text on a calm part of a pattern, the logo version for the background, one hero, no eyebrow or made-up content. Look at every render before showing it.

## Known limits

- Contrast compares the text color with the 5th-percentile pixel behind it, so a few busy pixels can fail a line that reads fine. Look at it.
- Overlaps and margins use the laid-out boxes, not the glyphs.
- Title Case is checked with a short list of small words ("in", "of", "and"…) that may stay lowercase.
