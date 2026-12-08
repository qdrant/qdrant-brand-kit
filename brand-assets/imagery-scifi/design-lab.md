# Design Lab contract

Design Lab is the Sunburst API and nothing else. It holds **no** rules: Claude builds every request from this folder, and Claude reviews every result. The Sci-Fi style **replaces** the Default style (V1), which won't be kept (visual designer, 2026-12-08).

## Flow

1. A person asks Claude for an image (`/qdrant-creative`).
2. Claude refines the request (one hero, at most three depth layers) and runs `scripts/build-prompt.mjs`.
   - **Refused:** the builder throws an error with the reason and, for off-brand requests, what to make instead. Claude shows that message to the person. Nothing is sent to Design Lab.
   - **Built:** the builder returns the request below. Its `notes` are for Claude (for example, "6 references, above the usual 5"), not for the app.
3. Claude sends the request to Design Lab. Design Lab calls Sunburst and returns the images.
4. Claude reviews each image ([`review.md`](review.md), `scripts/check-image.py`), regenerates hard stops up to 2 times, and shows the person the result.

## Request (Claude to Design Lab)

```json
{
  "style": "scifi",
  "prompt": "Exactly the character from image 1 and 2, floating near a satellite, dark navy sky with sparse stars, 35mm camera, low angle perspective shot, editorial crop, clean minimal composition with realistic proportions and scale, no more than three depth layers, few elements with clean details, masculine energy. The whole image should be in the style of image 3, with indigo flare leaks.",
  "references": [
    { "n": 1, "id": "CHR-03", "role": "character", "path": "references/character/CHR-03.png" },
    { "n": 2, "id": "CHR-02", "role": "character", "path": "references/character/CHR-02.png" },
    { "n": 3, "id": "IND-01", "role": "style:indigo", "path": "references/style/indigo/IND-01.png" }
  ],
  "color": "indigo",
  "settings": { "model": "gpt-image-2.5", "variant": "sunburst", "quality": "medium", "resolution": "2k", "aspect_ratio": "16:9", "output_format": "png", "n": 3 }
}
```

- **Prompt:** send it as is. Never rewrite it or add style text.
- **References:** 1 to 6 images (usually 5 at most), sent to the model **in this order**: the prompt calls them "image 1", "image 2" and so on. The style image is always last. Paths are relative to `brand-assets/imagery-scifi/` in `qdrant/qdrant-brand-kit`.
- **Settings:** GPT Image 2.5, variant Sunburst, medium quality, 2K, PNG. Aspect ratios: 16:9 (default), 4:3, 1:1, 4:5, 9:16. `n` is the number of options per run.
- **Color:** store it with each image the person keeps (see Color pick).

## Response

The images (URLs or files), the request echoed back, and the asset IDs in the Library.

## Color pick

Not needed to start: without counts, the builder picks by chance, 60% indigo, 20% amaranth, 20% teal (visual designer, 2026-12-08). Optional later, for the exact ratio: return the number of kept Sci-Fi images per color, for example `{ "indigo": 30, "amaranth": 10, "teal": 8 }`. Claude passes them to the builder (`counts`), which then picks the color furthest below 60/20/20.

## References

The 37 reference PNGs are about 87 MB. Cache them in the app; don't fetch them from GitHub for every request. They're plain files in the repo (no Git LFS), so raw GitHub links return the images. Refresh the cache when this folder changes on `main`.

## Checking your side

`node scripts/test-builder.mjs` runs [`tests/examples.json`](tests/examples.json): requests the builder must build (with the expected references) or refuse. The built examples are real requests you can send to check that the app returns images in the right order and style.

## Not in the app

Prompt rules, reference choice, limits, refusals, the review. Changing any of them is a commit to this folder, not an app release.
