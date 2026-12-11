# Images for creatives with text

**Visual designer, 2026-12-10.** Only for a **set of creatives with text on them**: a title, a button, copy. An image used on its own, with no text (a social post that is just the image), keeps the normal flow in [`README.md`](README.md): any ratio, any composition, no cropping.

## The rule

- **One image per set.** Never a different image per size: every size shows the same astronaut, whole. (One square on its own is different: step 5.)
- **Square, composed in the bottom right.** It's generated once at 1:1, with the astronaut and every other element (vectors, planets, rockets, light) together in the bottom right quarter, the astronaut about a quarter of the height, nothing touching the edges, and the whole top left empty dark sky (visual designer, 2026-12-10). The text goes in that sky: the left half on wide sizes, the top on square, portrait and story, and sky can be added there when a size needs more.
- **Every size is cropped from it**, never moved, trimmed by the creative or covered by a dark mask. Where a crop is short of sky on its text side, plain sky is added there, with no AI; the original pixels never change.
- **If a size can't be cropped** (the subject would sit in the text area or touch the edge, or the edge to extend isn't plain sky), the image is wrong for the set: pick another of the options or generate again. Never cover the subject with text or a mask.

## What it's for, and what not

- **Yes:** a set of creatives with text on them (title, button, copy) in the set sizes, or any sizes passed with `--sizes`.
- **No text, so not this flow:** blog heroes with space imagery never carry text (visual designer, 2026-12-10). Image-only posts keep the normal flow.
- **One size that isn't a set ratio** (YouTube 1280x720, a blog hero 916x458, a link preview 1200x630): generate at the closest ratio (`build-prompt.mjs --size WxH` picks it), then trim it to the exact size (`crop-set.py --sizes WxH`, with `--no-text` when it carries no text).
- **Technical article hero, 898x300** (visual designer, 2026-12-11): the image alone, no text. `build-prompt.mjs "<scene>" --article-hero` asks for a low, wide composition (the subject under a third of the height, in a band across the middle, sky above and ground below) at 16:9, so a 3:1 trim keeps it whole. Then `suggest-subject.py` (it leaves out the ground, visual designer, 2026-12-11) and `crop-set.py --sizes 898x300 --no-text`. Not the banner composition below: there's no text to leave room for.
- **Banners from 2.5:1 to 5:1** (1584x396, 970x250): their own image, made for trimming. `build-prompt.mjs --size WxH` asks for a tiny subject (about an eighth of the height) in the right third, with the rest empty sky, at 16:9; `crop-set.py --sizes WxH` trims it.
- **Wider than 5:1** (728x90, 320x50): a figure would be too small to read. **In a set, the person picks** (visual designer, 2026-12-11): a full-width band of the same image without the figure, from `crop-set.py` (plain sky on its left 75% for the logo, title and button, the image's light on the right), or a pattern. Ask in the first pop-up, the band first. **On its own**, not in a set, `build-prompt.mjs` refuses it: use a pattern.
- **Not for headshots, code windows or product screens on the image.** Nothing else goes on a generated image (guidelines section 5): those creatives use a pattern. **A partner lockup** goes on a generated image only when the person asks for it, in the logo's place (top-left, on the calm sky). Recommend a pattern for lockups. A lockup on its own as the hero is for patterns only (visual designer, 2026-12-11).
- **Not for light mode.** Space imagery is for dark creatives only; the builder refuses light mode and points to a light pattern or the light card.
- **Color tests** (indigo vs teal): two colors are two different images, so the test would compare images, not colors. Test color with a pattern, or keep the same seed and angle and accept that the image changes.

## Steps

0. **Suggest shorter text** (visual designer, 2026-12-11). With space imagery, when the copy is more than a title (a supporting line, date lines, a button), suggest in the first pop-up the **logo and heading only (Recommended)**, the rest on the page or post around it (a Luma or LinkedIn event page already shows the date). A long text block leaves no room for the image (test 2026-12-11: a square Luma cover with title, subtitle and two date lines failed the crop). If they keep it all, it's heavy copy (step 0 below).
0. **Get the copy first.** Ask for the copy (every version, for A/B) before generating: the image is made for the longest one. Heavier copy (title, body and button) uses the header button (logo and button at the top) and 1 section gap, and `--copy heavy`: the composition goes smaller and further into the bottom right corner (test 2026-12-10: all five sizes passed).
1. **Build the request** with `--for-text`, and keep the seed it prints in its notes (on stderr): `node scripts/build-prompt.mjs "<request>" --for-text`. It adds the composition lines above and sets 1:1 (an `--aspect` is refused). Send it to Design Lab as usual ([`design-lab.md`](design-lab.md)), and review the options as usual ([`review.md`](review.md)).
2. **Mark the subject.** `python3 scripts/suggest-subject.py <image> --preview <png>` proposes the box around the whole composition (the astronaut and every element with him: vectors, rockets, planets; not stars or soft flare light) and draws it. Look at the preview, adjust the box if it misses or adds something, and use it. Text must not cross any of it: x, y, width, height in pixels of the 2048 × 2048 image.
3. **Measure the text.** Build the creatives first with their real copy on plain sky (no image), and render them with `review/render.py`. That shows where the text really ends on each size.
4. **Crop the set:** `python3 scripts/crop-set.py <image> --subject x,y,w,h --layout <renders> --request <request.json> --job <job_id> --asset <asset_id> --out <folder> --name <slug>`. With `--layout`, each size keeps clear the area its text really takes (the text column; a button in a corner is checked on its own against the subject), plus a gap. With several copy versions of one size (A/B), render them all: the largest text area wins, so every version stays clear. Without a render a size uses the default, with a note. It writes one image per size (1200x627, 1600x900, 1080x1080, 1080x1350, 1080x1920) and the set file (below).
5. **One square on its own** (visual designer, 2026-12-11): a Luma cover or a single square post, logo and heading only. Build it with the logo top-left and the heading at the bottom-left in 5 of the 6 columns (`.qd-grid`, `--qd-span: 5`, `margin-top: auto` on the grid), render it on plain sky, and run `crop-set.py --single-square` with that render as `--layout` and only that size. It zooms in (up to 2×) so the astronaut grows, lets the bottom and right edges cut at most 15% of him (never the top or left), slides the frame until every letter and the logo are at least 48 px (the section gap) from his pixels, not his box, and keeps the biggest zoom that passes. Look at the render: the helmet and the reaching hand must stay whole. If it fails, build the heading on top and crop as usual (step 4); if that fails too, generate again. Only for one size; in a set the heading stays on top and the astronaut whole.
6. **If any size fails,** use another option for the whole set. Never mix images within one set. A size wider than 5:1 passes as a band (above); it only fails when no band clear of the figure has plain sky on its left.
7. **Build the creatives** with these images (the per-size image layout in [`../../guidelines/README.md`](../../guidelines/README.md) section 5).

## Reuse and refresh

Every set writes `<name>.set.json` next to its images: the Design Lab job and asset of the master, the request it was built from (with its seed), the subject box, each size's text area and corner buttons, and each crop with the sky added. Keep it with the creatives (visual designer, 2026-12-10).

- **A new size or new copy later:** get the master back from Design Lab (`get_images` with the set file's `job_id`), render the new copy on plain sky, and run `crop-set.py <master> --from <name>.set.json --sizes ... --layout <renders>`. Same image, same astronaut, nothing generated.
- **A series where only small text changes** (a weekly event, a new city or date): add `--lock`, and the sizes the set already has keep exactly the same crops.
- **A refresh with a new image:** build again with the same seed and style (`--seed`, `--style` from the set file's request), so the new image stays close to the old one. It is still a new image: run the whole flow.

## Scripts

| Script | Does |
| --- | --- |
| `scripts/build-prompt.mjs --for-text` | The square request with the composition for text |
| `scripts/suggest-subject.py` | Proposes the subject box and draws it on a preview, for the agent to confirm |
| `scripts/crop-set.py` | Crops every size from the one image, adds sky where needed, fails sizes that don't work |
| `scripts/extend-sky.py` | Adds plain sky on one side (top, left or right), with no AI. `crop-set.py` only uses it on an edge that will get sky and is plain sky (90% of the edge band dark), and never for more than 35% of a crop |

## Open questions

- The default text areas (left 50% on wide; top 40% square, 36% portrait, 32% story) are only used without `--layout`.
- First real test (2026-12-10, before the bottom-right composition): with light copy (title + button) every size passed from one image. With full copy (title, body, button) the text takes about 60% of the tall sizes, so the astronaut at a third of the height didn't fit below it on square, portrait and story: either light copy for these, or ask for a smaller astronaut (about a quarter of the height).
- Where the subject reaches an edge, a real AI extend would be needed; that would be a new Design Lab action, not part of this draft.
- Story: the subject stays out of the bottom safe zone (256 px, under the reply box); `crop-set.py` checks it, and adds plain sky below when needed.
- Added sky is capped at 35% of a crop: heavy copy on square and 1600x900 needs about 30%, so the astronaut is smaller there than in the other sizes (approved on the tests, 2026-12-10).
