# Qbot 3D Mascot

The main mascot style. People pick an approved pose from the library, or generate a new pose that keeps the exact same character, through the Design Lab tool: the same thin Sunburst proxy as the Sci-Fi imagery (visual designer, 2026-12-10). Claude builds every request from this folder and reviews every result; the tool holds no rules. Contract: [`imagery-scifi/design-lab.md`](../../imagery-scifi/design-lab.md), section Qbot.

## Rules

- **Output:** the generated file is a transparent PNG only, never baked onto a gradient or background, no size picker.
- **Library first:** the 14 approved poses download instantly, no generation.
- **New poses:** one of the 12 presets (`--pose`) or a new pose in the person's words (`--custom`), 1 generation per pose, then approve, tweak (max 3 rounds) or regenerate. A new pose keeps the exact character, proportional, with anatomically correct movement. The builder refuses text or logos, another character, a changed character (costumes, hats, colours), a scene or background, another art style, and a glow or shadow (visual designer, 2026-12-10).
- **No glow or drop shadow, ever** (visual designer, 2026-12-10): not in the generated PNG, not in creatives (`.qd-mascot--glow` was removed), not in print.
- **Into the library:** a generated pose becomes an approved pose only when the visual designer approves it.
- **Styles never mix:** 3D requests send only 3D references.
- **Never over realistic imagery.** In creatives, Qbot can sit on any brand pattern or the plain dark background, as the one hero, following [guidelines/](../../../guidelines/) sections 5 and 6 (decided 2026-11-04; replaces "only inside the 1:1 title image").

## What's inside

| Path | What it is | Status |
| --- | --- | --- |
| `mascot.css` | `.qd-mascot` for creatives: the plain transparent PNG, cropped to its outline. No glow or drop shadow (visual designer, 2026-12-10). Placement rules are in [guidelines/](../../../guidelines/) section 6 | Ready |
| `mascot.config.json` | Single source of truth: model settings for the tool, locked character, 13 emotions (Figma mood names), mood groups, the 12 pose presets, custom-pose refusals, variants, references, finish settings | Ready |
| `prompts/` | Master (Sunburst), detail rewriter, tweak, review prompts | Master tested on Sunburst 2026-12-10 |
| `references/master.png` | Master character, transparent PNG, 1002×1442 | Ready |
| `references/*.png` (14 poses) | Original transparent PNGs from Figma, no glow, 1024×1024 | Ready, match the Figma image hashes |
| `previews/approved-poses-sheet.png` | The 14 approved poses for reference | Preview only, not a model input |
| `scripts/build-prompt.mjs` | `--approved <pose>` returns an approved PNG; `--pose` or `--custom` builds the request for the tool (prompt, ordered references, settings) | Works |
| `scripts/check-image.py` | The automatic half of the review: transparent PNG, no glow, drop shadow or floor, not cropped | Works |
| `scripts/test-builder.mjs`, `tests/examples.json` | 17 requests the builder must return, build or refuse | 17/17 pass |
| `scripts/finish.mjs` | Trim, even transparent padding, 2048 px long edge | Same as `2d/`, tested there |
| `scripts/export-references.mjs` | Re-pulls the 14 pose PNGs from Figma by image hash | Needs `FIGMA_TOKEN` |
| `tool/` | Copies of the mascot files from the old Design Lab app (2026-11-04), taken down since: mood rules, crops per mood (glow off everywhere since 2026-12-10), the 12 pose presets | Reference only |

## Pose outlines

Where each approved pose actually is inside its 1024 × 1024 PNG (alpha above 20), measured 2026-11-11. Use it to place Qbot by its outline, not its image box ([`guidelines/`](../../../guidelines/) section 6): crop with `object-view-box: inset(top right bottom left)`, where right = 1024 − right edge and bottom = 1024 − bottom edge, and set `aspect-ratio` to width / height.

| Pose | Left | Top | Right | Bottom | Width × height |
| --- | --- | --- | --- | --- | --- |
| angry | 210 | 13 | 795 | 939 | 585 × 926 |
| cheerful | 202 | 29 | 716 | 929 | 514 × 900 |
| confused | 214 | 21 | 812 | 922 | 598 × 901 |
| curious | 175 | 3 | 863 | 925 | 688 × 922 |
| excited | 149 | 17 | 868 | 901 | 719 × 884 |
| focused | 230 | 8 | 882 | 896 | 652 × 888 |
| friendly | 175 | 75 | 801 | 905 | 626 × 830 |
| happy | 188 | 8 | 821 | 981 | 633 × 973 |
| helpful | 209 | 13 | 793 | 922 | 584 × 909 |
| loving | 137 | 14 | 884 | 930 | 747 × 916 |
| neutral | 210 | 15 | 797 | 929 | 587 × 914 |
| playful | 201 | 13 | 802 | 910 | 601 × 897 |
| proud | 165 | 23 | 814 | 926 | 649 × 903 |
| sad | 212 | 14 | 902 | 928 | 690 × 914 |

Crop rows for Half body, Close-up and Peek are still measured by eye (guidelines section 6, "In progress").

## Generating a new pose

1. Claude builds the request: `node scripts/build-prompt.mjs --pose waving [--emotion excited]` or `--custom "kneeling on one knee and pointing forward"`. A refusal says why; nothing is sent.
2. The Design Lab tool sends it to GPT Image 2.5 Sunburst unchanged: transparent background, 2:3, 1 image.
3. Claude reviews it: `python3 scripts/check-image.py <png>` (fails mean regenerate), then by eye with `prompts/review.txt`.
4. Claude trims and pads it with `scripts/finish.mjs`, and shows the person. It goes into the library only with the visual designer's approval.

Tested 2026-12-10 on Higgsfield (GPT Image 2.5 Sunburst, medium, 2K, transparent): the preset *waving* and a custom *kneeling on one knee and pointing forward* both kept the character exactly and passed the automatic checks, with clean transparent edges.

## Quick start

```bash
npm install
npm run prompt -- --approved happy                         # an approved pose: no generation
npm run prompt -- --pose waving                            # eyes come from the pose
npm run prompt -- --pose heart --emotion loving            # or pick the eyes
npm run prompt -- --custom "kneeling on one knee"          # a new pose in words
npm test                                                   # 17 requests the builder must return, build or refuse
npm run finish -- references/loving.png --out test.png
```

## Figma sources

- Master: node 20808:18496
- Poses: component set `mascot` (20774:17744), variant property `mood`, 14 variants

## Open decisions

- One automatic retry when a generation fails the review: waiting on the head of Growth & DevRel to confirm it fits the monthly cost cap

## In progress (2026-11-04, the visual designer continues on 2026-11-05)

- **`tool/moods.json` crop for happy** doesn't match the Figma mascot frame (built from it, the frame was off by a mean of 32 / 255; a plain `object-fit: cover` matched). The other moods' `rect` and `crop` aren't checked yet. The file mirrors Design Lab, so the fix goes there too.
- **`tool/mascot.yaml`:** `min_height` 240 px is still to confirm, and `max_crop: 0.4` doesn't fit the Close-up and Peek crops in guidelines section 6.
- **Pose landmarks** (face box, chest logo box, neck, upper chest and waist rows per pose), so agents crop the same way: see guidelines section 6, "In progress".
