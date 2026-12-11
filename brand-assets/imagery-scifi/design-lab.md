# Design Lab contract

Design Lab is the Sunburst API and nothing else, for the Sci-Fi imagery and for new Qbot poses (section Qbot). It holds **no** rules: Claude builds every request from this folder, and Claude reviews every result. The Sci-Fi style **replaces** the Default style (V1), which isn't kept (visual designer, 2026-12-08; V1's style files removed 2026-12-09).

## Flow

1. A person asks Claude for an image (`/qdrant-creative`).
2. Claude refines the request (one hero, at most three depth layers) and runs `scripts/build-prompt.mjs`.
   - **Refused:** the builder throws an error with the reason and, for off-brand requests, what to make instead. Claude shows that message to the person. Nothing is sent to Design Lab.
   - **Built:** the builder prints the request below, ready to send unchanged. Its notes (the seed, warnings like "6 references, above the usual 5") are for Claude and print apart, on stderr, never in the request (2026-12-11).
3. Claude sends the request to Design Lab. Design Lab calls Sunburst and returns the images.
4. Claude reviews each image ([`review.md`](review.md), `scripts/check-image.py`), regenerates hard stops up to 2 times, and shows the person the result.

**Creatives with text (draft, 2026-12-10):** a set of creatives with text gets one square request (`build-prompt.mjs --for-text`); every size is then cropped from that one image on Claude's side ([`for-text.md`](for-text.md)). Nothing changes in Design Lab.

## Request (Claude to Design Lab)

```json
{
  "style": "scifi",
  "prompt": "Exactly the character from image 1 and 2, floating near a satellite, dark navy sky with sparse stars, 35mm camera, low angle perspective shot, editorial crop, clean minimal composition with realistic proportions and scale, no more than three depth layers, few elements with clean details, no text, letters or numbers anywhere, masculine energy. The whole image should be in the style of image 3, with indigo flare leaks.",
  "references": [
    { "n": 1, "id": "CHR-03", "role": "character", "path": "references/character/CHR-03.png" },
    { "n": 2, "id": "CHR-02", "role": "character", "path": "references/character/CHR-02.png" },
    { "n": 3, "id": "IND-01", "role": "style:indigo", "path": "references/style/indigo/IND-01.png" }
  ],
  "color": "indigo",
  "settings": { "model": "gpt-image-2.5", "variant": "sunburst", "quality": "medium", "resolution": "2k", "aspect_ratio": "16:9", "output_format": "png", "n": 1 }
}
```

- **Prompt:** send it as is. Never rewrite it or add style text.
- **References:** 1 to 6 images (usually 5 at most), sent to the model **in this order**: the prompt calls them "image 1", "image 2" and so on. The style image is always last. Paths are relative to `brand-assets/imagery-scifi/` in `qdrant/qdrant-brand-kit`.
- **Settings:** GPT Image 2.5, variant Sunburst, medium quality, 2K, PNG. Aspect ratios: 16:9 (default), 4:3, 1:1, 4:5, 9:16. `n` is 1: Design Lab makes one image per request (2026-12-10), because three options looked too alike to be worth it. For another take, send the request again.
- **Color:** store it with each image the person keeps (see Color pick).

## Response

The MCP tool `generate_images` takes `{ "request": <the request above> }`, and optionally `ref` (`main` or a full commit, for the references). It returns a `job_id`, then the image with its `asset_id`, size and a `file_url` that expires in an hour. `get_images` with the `job_id` gives fresh links.

Design Lab refuses a request that doesn't match this contract and says which field is wrong: unknown fields, a reference path outside `references/`, references not numbered 1, 2, 3… in order, or another model. The model is pinned in the app.

**2K sizes:** 16:9 is 2048×1152, 4:3 is 2048×1536, 1:1 is 2048×2048, 4:5 is 1632×2048, and 9:16 is 1152×2048.

## Color pick

Nothing for the app to do. The color is indigo unless the person says yes to amaranth or teal: Claude offers them and passes the answer to the builder (`--color`). The builder never picks a color by chance or by counts (design lead, 2026-12-09).

## References

The 37 reference PNGs are about 87 MB. Cache them in the app; don't fetch them from GitHub for every request. They're plain files in the repo (no Git LFS), so raw GitHub links return the images. Refresh the cache when this folder changes on `main`.

## Checking your side

`node scripts/test-builder.mjs` runs [`tests/examples.json`](tests/examples.json): requests the builder must build (with the expected references) or refuse. The built examples are real requests you can send to check that the app returns images in the right order and style.

## Qbot (3D mascot)

The tool also makes new Qbot poses (visual designer, 2026-12-10), the same way: Claude builds the request, the tool sends it to Sunburst unchanged. The rules, references and builder are in [`brand-assets/mascot/3d/`](../mascot/3d/). 3D only for now; the 2D Qbot isn't in the tool.

- **Approved poses** (the 14 in `brand-assets/mascot/3d/references/`) are never generated. Claude takes the PNG from the brand kit; nothing goes to the tool.
- **New poses:** one of the 12 presets, or a new pose in the person's words. Claude runs `node brand-assets/mascot/3d/scripts/build-prompt.mjs --pose waving` (or `--custom "kneeling on one knee"`) and sends the result:

```json
{
  "style": "mascot",
  "prompt": "The attached images show one character: Qbot, the Qdrant mascot. ...",
  "references": [
    { "n": 1, "id": "master", "role": "character", "path": "references/master.png" },
    { "n": 2, "id": "proud", "role": "pose", "path": "references/proud.png" },
    { "n": 3, "id": "excited", "role": "pose", "path": "references/excited.png" }
  ],
  "settings": { "model": "gpt-image-2.5", "variant": "sunburst", "quality": "medium", "resolution": "2k", "aspect_ratio": "2:3", "background": "transparent", "output_format": "png", "n": 1 }
}
```

What differs from Sci-Fi:

- **`style: "mascot"`:** reference paths are relative to `brand-assets/mascot/3d/`, not `brand-assets/imagery-scifi/`. The master is always image 1. Up to 4 references.
- **`background: "transparent"`:** pass it to the model. The result must be a transparent PNG, never on a background. Sunburst does this natively (tested 2026-12-10 on Higgsfield: clean edges, no fill).
- **Portrait, one image:** `aspect_ratio` 2:3 and `n` 1 (one generation per pose).
- **No color:** Qbot has no colorway; there's no color to store.
- **Never** add a glow, drop shadow or background to the image, or resize it. Claude trims and pads it afterwards with `scripts/finish.mjs`.

Claude reviews each pose with `brand-assets/mascot/3d/scripts/check-image.py` (transparent, no glow or shadow, not cropped) and `prompts/review.txt` by eye. `node brand-assets/mascot/3d/scripts/test-builder.mjs` runs requests you can send to check your side.

## Not in the app

Prompt rules, reference choice, limits, refusals, the review, for Sci-Fi and Qbot. Changing any of them is a commit to the brand kit, not an app release.
