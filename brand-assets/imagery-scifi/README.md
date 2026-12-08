# Imagery: Sci-Fi (V2, in progress)

Generated Sci-Fi images with the Qdrant astronaut, in one color per image: **indigo**, **amaranth** or **teal**. This replaces the Default style in [`../imagery/`](../imagery/) once the visual designer approves it. Until then V1 stays untouched and live in Design Lab.

Source boards: Figma file `2u6KfDsYjibQuf9ji6lFBR`, section "Sci-Fi Imagery Moodboards & Structure" (node `24038:11489`).

## How it works

| Part | Does | Holds rules? |
| --- | --- | --- |
| **This folder (GitHub)** | Every rule, reference image, prompt template and the review checklist | Yes, all of them |
| **Claude** (`/qdrant-creative`) | Reads this folder, picks the color, references and phrases, builds the prompt with `scripts/build-prompt.mjs`, reviews the results | No, it follows this folder |
| **Design Lab** | Thin Sunburst proxy: takes the prompt, the ordered references and the settings, calls the model, returns the images. Contract in [`design-lab.md`](design-lab.md) | No |

1. Someone asks for a space image ("the astronaut next to a rocket, for a blog hero").
2. Claude picks the color: by rotation toward 60% indigo, 20% amaranth, 20% teal, unless the person names one.
3. Claude picks 1 to 2 character references, 0 to 2 element references and exactly 1 style reference from that color's board, and builds the prompt ([`prompt.md`](prompt.md)).
4. Design Lab sends it to GPT Image Sunburst and returns 3 options.
5. Claude reviews each option against [`review.md`](review.md) and regenerates hard stops (up to 2 times).
6. The person picks. A designer approves an image before it is ever added to a board; the review never adds images to boards.

## What's inside

| Path | What it is | Status |
| --- | --- | --- |
| `scifi.config.json` | Single source of truth: model, colors and ratio, limits, template, every board and reference | Draft |
| `prompt.md` | The prompt template, reference order, phrases, the tested examples and the Never list | Draft |
| `rules.md` | The look | Draft |
| `review.md` | The review checklist (automatic and visual checks, hard stops) | Draft |
| `design-lab.md` | API contract for the Design Lab app | Draft |
| `references/character/` | CHR-01 to CHR-06, the one astronaut | Images to export |
| `references/style/{indigo,amaranth,teal}/` | 4 style images per color | Images to export |
| `references/elements/{vectors,screens,rockets,sky,comets,planets}/` | Element libraries, no color of their own | Images to export |
| `scripts/build-prompt.mjs` | Builds the prompt and the ordered references from the config. Pure, no network | Works |
| `scripts/export-references.mjs` | Exports every reference from Figma as full-size lossless PNG | Needs `FIGMA_TOKEN` |
| `scripts/refs.mjs` | Shared helper: lists every reference | Works |

## Reference images: high quality

Every reference is a **lossless PNG of the Figma frame at its full size** (scale 1, about 2400 px on the long edge), with the crops and Figma color edits exactly as approved on the boards. Never JPEG, never downscaled. To export or refresh them:

```bash
FIGMA_TOKEN=<token> node scripts/export-references.mjs
```

Pass reference IDs to export only some, e.g. `node scripts/export-references.mjs IND-02 SKY-03`.

## Try the prompt builder

```bash
node scripts/build-prompt.mjs --scene "floating in an anti-gravity environment, facing the camera" --element "planets:a large planet behind him" --color indigo
```

## Notes

- **Teal** is approved for imagery only (visual designer, 2026-12). Patterns keep teal on hold ([`guidelines/README.md`](../../guidelines/README.md)).
- One character only, the masculine astronaut. A feminine astronaut would need its own board later.
- No Qbot on these images, ever (AGENTS.md).

## Open questions

- Exact Sunburst model ID through the API: 2.5 or 2.6 (config says `gpt-image-2.6-sunburst`, the tests ran on 2.6 in Higgsfield).
- Maximum references: the Figma rule says 5, the amaranth test used 6. The config uses 5.
- Whether to keep "with {color} flare leaks" after the style sentence. The tests used it, so it is in.
- AGENTS.md and the `/qdrant-creative` skill point to this folder only after approval.
