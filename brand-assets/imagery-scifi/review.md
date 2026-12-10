# Review

Claude runs this on every image right after generation, in the flow, for people outside the design team. It never adds images to a board: only a designer approves an image for a board (visual designer, 2026-12-08).

## Steps

1. **Run the automatic checks** on the image, with the color the builder chose:
   ```bash
   python3 scripts/check-image.py <image.png> --color indigo
   ```
   Exit code 1 means a hard stop. Needs Pillow and numpy; Tesseract adds the OCR hint (`brew install tesseract` on a Mac, `apt install tesseract-ocr` on Linux).
2. **Look at the image** and go through the visual checks below.
3. **Hard stop?** Generate it again, up to 2 times (`review.regenerate_on_hard_stop`). If it still fails, show the best of the tries with a note saying what's wrong.
4. **Show the person** the image that passes, with a one-line note. Design Lab makes one image per request (2026-12-10): for another take, send the request again. Nothing goes on a board without a designer.

## Automatic checks (`scripts/check-image.py`)

| Check | How | Result |
| --- | --- | --- |
| One color | Hue of the saturated pixels, against the chosen color's band plus the red lights | Fail above 5% outside the band, warn above 2% |
| Dark base | Median brightness | Fail above 0.25 |
| Text (hint) | Tesseract OCR | Fails when it reads words. It misses small, angled screen text, so a clean result never clears an image: Claude checks text by eye |

Thresholds are in `scifi.config.json`, `review.auto`. Set on the 2026-12-08 tests: clean images had 0 to 1.7% outside their band; the greenhouse image, with orange and green, had 10.8%.

## Visual checks (Claude)

- No readable text, letters or numbers anywhere, screens included.
- Same character as the board: suit, helmet and colors. One astronaut, helmet on, no face.
- New poses are welcome: proportional to the character, anatomically correct movement (joints, balance, hands, number of fingers), helmet and limbs whole.
- On topic: only space, technology, data or vectors.
- Explorer, not jester: calm, purposeful, in space or a space and technology setting. No costume, comic pose or prop.
- Clean: realistic proportions and scale, at most three depth layers, not busy.
- Photoreal and cinematic: not cartoon, pixel, vector, painted, 3D-rendered, retro or neon.
- No logo, brand or Qbot.
- Elements look like their references: comets thin and elegant, screens without text.
- Red lights stay red.

## Hard stops

Regenerate (up to 2 times), then show the best with a note:

- Two colors in one image, or colors from outside the chosen board (automatic).
- A light or grey base (automatic).
- Readable text or numbers.
- A different character, a second one, or a recolored suit.
- Broken anatomy.
- Another art style.
- Off topic, jester-like, crowded, or unrealistic scale.
- Any logo, brand or Qbot.

Everything else is shown to the person with the review notes; they pick.
