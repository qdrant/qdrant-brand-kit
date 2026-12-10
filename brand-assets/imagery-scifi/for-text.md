# Images for creatives with text (draft)

**DRAFT for testing** (visual designer, 2026-12-10). Only for a **set of creatives with text on them**: a title, a button, copy. An image used on its own, with no text (a social post that is just the image), keeps the normal flow in [`README.md`](README.md): any ratio, any composition, no cropping.

## The rule

- **One image per set.** Never a different image per size: every size shows the same astronaut, whole.
- **Square, planned for the text.** It's generated once at 1:1, with the subject fairly small (about a third of the height), in the right half and the lower middle, nothing touching the edges, and open dark sky on the left and at the top. That's where the text goes: the left half on wide sizes, the top on square, portrait and story.
- **Every size is cropped from it**, never moved, trimmed by the creative or covered by a dark mask. Where a crop is short of sky on its text side, plain sky is added there, with no AI; the original pixels never change.
- **If a size can't be cropped** (the subject would sit in the text area or touch the edge, or the edge to extend isn't plain sky), the image is wrong for the set: pick another of the options or generate again. Never cover the subject with text or a mask.

## Steps

1. **Build the request** with `--for-text`: `node scripts/build-prompt.mjs "<request>" --for-text`. It adds the composition lines above and sets 1:1 (an `--aspect` is refused). Send it to Design Lab as usual ([`design-lab.md`](design-lab.md)), and review the options as usual ([`review.md`](review.md)).
2. **Mark the subject.** Look at the option and measure the astronaut's box, whole (ground and planets at the bottom aren't the subject): x, y, width, height in pixels of the 2048 × 2048 image.
3. **Crop the set:** `python3 scripts/crop-set.py <image> --subject x,y,w,h --out <folder> --name <slug>`. It writes one image per size (1200x627, 1600x900, 1080x1080, 1080x1350, 1080x1920) and `crop-set.json` with each crop, the sky added and why a size failed.
4. **If any size fails,** use another option for the whole set. Never mix images within one set.
5. **Build the creatives** with these images (the per-size image layout in [`../../guidelines/README.md`](../../guidelines/README.md) section 5).

## Scripts

| Script | Does |
| --- | --- |
| `scripts/build-prompt.mjs --for-text` | The square request with the composition for text |
| `scripts/crop-set.py` | Crops every size from the one image, adds sky where needed, fails sizes that don't work |
| `scripts/extend-sky.py` | Adds plain sky on one side (top, left or right), with no AI. Refuses nothing itself: `crop-set.py` only uses it when the edge is plain sky |

## Open questions

- The text areas (left 50% on wide; top 40% square, 36% portrait, 32% story) are first guesses, to tune on tests.
- Where the subject reaches an edge, a real AI extend would be needed; that would be a new Design Lab action, not part of this draft.
