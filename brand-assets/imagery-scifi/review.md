# Review

Claude runs this on every option right after generation, in the flow, for people outside the design team. It never adds images to a board: only a designer approves an image for a board.

## Automatic checks

| Check | How | Pass |
| --- | --- | --- |
| Color isolation | Hue bands of the saturated pixels | Only the chosen color's band (plus small red lights) |
| No text | OCR | No readable words or numbers |
| Dark base | Mean luminance of the sky area | Dark navy, not grey or light |
| Copy space | A calm region where the creative needs text | Present on the side away from the subject |

## Visual checks

Compare against the character sheet (`references/character/`) and [`rules.md`](rules.md):

- Same astronaut: suit, helmet and proportions match the board.
- Hands, limbs and helmet are whole and correct.
- Elements look like their reference (comets thin and elegant, screens without text).
- Photoreal, cinematic, editorial crop. Not illustrated, not plastic.
- Red lights stay red.

## Hard stops

Regenerate (up to 2 times, `review.regenerate_on_hard_stop`), then show the best with a note:

- Two colors in one image.
- Readable text or numbers.
- A different character, or a second one.
- Broken anatomy.

Everything else is shown to the person with the check results; they pick.
