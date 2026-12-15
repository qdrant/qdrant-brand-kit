# Imagery

Generated images for blog heroes, article images, social and event imagery. No text in the image.

**The image style is Sci-Fi (V2), in [`../imagery-scifi/`](../imagery-scifi/):** the astronaut, its boards, the prompt builder and the review. It replaced the Default style (V1), whose files were removed on 2026-12-09 (visual designer, 2026-12-08; design lead, 2026-12-09). This folder keeps what every generated image shares: channel sizes, how an image sits in a creative, and speaker headshots.

## How it works

1. Someone asks for an image in Claude (`/qdrant-creative`).
2. Claude builds the prompt and the ordered references with [`../imagery-scifi/scripts/build-prompt.mjs`](../imagery-scifi/scripts/build-prompt.mjs): describe the scene, never the style ([All images](guidance/images.md)).
3. Design Lab sends it to the model and returns **one image** per request (2026-12-10, [`../imagery-scifi/design-lab.md`](../imagery-scifi/design-lab.md)). For another take, Claude sends the request again.
4. Claude reviews the image with [`../imagery-scifi/review.md`](../imagery-scifi/review.md) and shows it to the person if it passes; after a hard stop, it generates it again (up to 2 times).

## What's inside

| Path | What it is |
| --- | --- |
| `imagery.config.json` | Channel sizes and the rules every image shares |
| `guidance/images.md` | Rules for every generated image |
| `guidance/invariants.md` | No text in images; never combined with the mascot |
| `headshots/` | Choosing and preparing speaker photos (Brand Guide slide 56): `prepare-headshot.py` and `check-headshot.py`. Not generated images |
| [`../imagery-scifi/`](../imagery-scifi/) | The image style: rules, boards, prompt builder, review |

## In creatives

When a creative uses a generated image as its background ([`guidelines/`](../../guidelines/) section 5, decided 2026-11-11):

- **Text never on the subject.** `title_never_over_subject: true` in `imagery.config.json` means the title (and all other text) sits on calm, empty parts of the image, never on the person, object or effect the image is about.
- **Balance.** Place the subject on the side away from the text, so it balances the text block and the composition has no bare half.
- **No Qbot** on an image, ever.

## Channel sizes

| Channel | Size |
| --- | --- |
| Blog post hero | 1832×916, the full-size 2:1 image: `automation/process-blog-img.sh` in qdrant/landing_page scales it to the 916×458 on qdrant.tech and builds the 1200×630 social preview from it, so a smaller source goes blurry (design lead, 2026-12-15; was 916×458, and 2002×1122 before) |
| Technical article hero | 898×300. The image alone, no text (guidelines section 1, 2026-12-11) |
| Event | 1080×1080 |
| Social, square | 1080×1080 |
| Social, portrait | 1080×1350 |
| Social, wide | 1920×1080 |

## Images in a creative

How an image sits in a creative is in [`guidelines/`](../../guidelines/) section 5, "Generated images in a creative". When you generate one for a creative, ask for room for the text: the subject in the lower half or on the side away from the text, with about 40% empty sky on the text side, and a small subject rather than one that fills the frame (decided 2026-11-11).

## Open issues

- **Unusual ratios** (very wide banners, tall stories) still need rules (MKT-491).
