# Design Lab contract

Design Lab is a thin proxy to GPT Image Sunburst. It holds **no** rules: everything comes from this folder through Claude.

## Request (Claude to Design Lab)

The output of `scripts/build-prompt.mjs`:

```json
{
  "style": "scifi",
  "prompt": "Exactly the character from image 1 and 2, … The whole image should be in the style of image 4, with indigo flare leaks.",
  "references": [
    { "n": 1, "id": "CHR-03", "path": "references/character/CHR-03.png" },
    { "n": 4, "id": "IND-01", "path": "references/style/indigo/IND-01.png" }
  ],
  "color": "indigo",
  "settings": { "model": "gpt-image-2.6-sunburst", "quality": "medium", "resolution": "2k", "aspect_ratio": "16:9", "output_format": "png", "n": 3 }
}
```

- `references` are in order and must be sent to the model in that order (image 1 first). Paths are relative to `brand-assets/imagery-scifi/` on `main` of `qdrant/qdrant-brand-kit`; the app reads them from GitHub (raw) or a synced copy, never its own uploads.
- The prompt is sent as is. The app never rewrites it or adds style text.

## Response

The images (URLs or files), the request echoed back, and the asset IDs in the Library.

## Color rotation

The app stores `color` on every image a person keeps, and returns the counts of kept Sci-Fi images per color, e.g. `{ "indigo": 30, "amaranth": 10, "teal": 8 }`. Claude passes them to the builder (`--counts`) so it picks the color furthest below 60/20/20.

## Not in the app

Prompt rules, reference choice, limits, the review. Changing any of them is a commit to this folder, not an app release.
