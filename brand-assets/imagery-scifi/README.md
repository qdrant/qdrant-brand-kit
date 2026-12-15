# Imagery: Sci-Fi

Generated Sci-Fi images with the Qdrant astronaut, in one color per image: **indigo**, **amaranth** or **teal**. This **replaces** the Default style (V1), which isn't used and isn't kept (visual designer, 2026-12-08). V1's style files are gone since 2026-12-09 (design lead); the shared rules in [`../imagery/`](../imagery/) (channel sizes, "In creatives", headshots) stay.

Source boards: Figma file `2u6KfDsYjibQuf9ji6lFBR`, section "Sci-Fi Imagery Moodboards & Structure" (node `24038:11489`).

## How it works

| Part | Does | Holds rules? |
| --- | --- | --- |
| **This folder (GitHub)** | Every rule, reference image, prompt template and the review checklist | Yes, all of them |
| **Claude** (`/qdrant-creative`) | Reads this folder, takes the color (indigo unless the person says yes to another), picks the references and phrases, builds the prompt with `scripts/build-prompt.mjs`, reviews the results | No, it follows this folder |
| **Design Lab** | Thin Sunburst proxy: takes the prompt, the ordered references and the settings, calls the model, returns the images. Contract in [`design-lab.md`](design-lab.md) | No |

1. Someone asks for a space image ("the astronaut next to a rocket, for a blog hero").
2. The color: indigo, unless the person says yes to amaranth or teal. Claude offers amaranth for pieces that need to grab attention, and teal, and never picks either on its own ([`guidelines/README.md`](../../guidelines/README.md) section 3; design lead, 2026-12-09). In bulk (images for several different creatives in one request), Claude cycles the colors 60/20/20 in the order in section 2a instead of asking (design lead, 2026-12-15).
3. Claude runs `scripts/build-prompt.mjs` on the request. It refuses what's off brand (off topic, text, logos, Qbot, another art style, recoloring, a changed character, jester scenes) and says why, with what to ask for instead. Otherwise words in the request (synonyms and concepts included: Kubernetes pods map to vectors) pull references from the boards: astronaut from the character board, spaceship from rockets, and so on. Then exactly 1 style image from that color's board, always last. When a request is busy, Claude trims it to at most three depth layers before building ([`prompt.md`](prompt.md)).
4. Design Lab sends it to GPT Image 2.5 Sunburst and returns one image.
5. Claude reviews it ([`review.md`](review.md)): `scripts/check-image.py` for what can be measured, then by eye. Hard stops are regenerated (up to 2 times).
6. The person picks. A designer approves an image before it is ever added to a board; the review never adds images to boards.

**Creatives with text (2026-12-10):** for a set of creatives with a title, button or copy on them, one square image per set, cropped to every size: [`for-text.md`](for-text.md). Images used on their own, with no text, keep the flow above.

## What's inside

| Path | What it is | Status |
| --- | --- | --- |
| `scifi.config.json` | Single source of truth: model, colors and ratio, limits, template, guards, every board and reference, review thresholds | Ready for review |
| `prompt.md` | How a prompt is built, what is refused and why, the template, reference order, examples and the Never list | Ready for review |
| `rules.md` | The look, every rule with its decision date | Ready for review |
| `review.md` | The review checklist (automatic and visual checks, hard stops) | Ready for review |
| `design-lab.md` | API contract for the Design Lab app | Ready for review |
| `references/character/` | CHR-01 to CHR-06, the one astronaut (CHR-03 and CHR-02 are sent) | Exported (full size) |
| `references/style/{indigo,amaranth,teal}/` | 4 style images per color | Exported (full size) |
| `references/elements/{vectors,screens,rockets,sky,comets,planets}/` | Element libraries, no color of their own | Exported (full size) |
| `scripts/build-prompt.mjs` | Builds the prompt and the ordered references from the config. Pure, no network | Works |
| `for-text.md`, `scripts/crop-set.py`, `scripts/extend-sky.py` | One image per set of creatives with text, cropped to every size, plain sky added where needed | Tested 2026-12-10 (indigo, amaranth, teal) |
| `scripts/check-image.py` | The automatic half of the review: one color, dark base, OCR hint for text | Works |
| `scripts/export-references.mjs` | Exports every reference from Figma as full-size lossless PNG | Needs `FIGMA_TOKEN` |
| `scripts/test-builder.mjs`, `tests/examples.json` | 24 requests the builder must build or refuse. Run before changing rules, and to check the Design Lab side | 24/24 pass |
| `scripts/refs.mjs` | Shared helper: lists every reference | Works |

## Reference images: high quality

Every reference is a **lossless PNG of the Figma frame at its full size** (scale 1, about 2400 px on the long edge), with the crops and Figma color edits exactly as approved on the boards. Never JPEG, never downscaled. To export or refresh them:

```bash
FIGMA_TOKEN=<token> node scripts/export-references.mjs
```

Pass reference IDs to export only some, e.g. `node scripts/export-references.mjs IND-02 SKY-03`.

## Try the prompt builder

```bash
node scripts/build-prompt.mjs "an astronaut walking toward a spaceship on a planet" --color teal
```

## Tests

2026-12-08, GPT Image 2.5 Sunburst on Higgsfield (`gpt_image_2_5`, variant `sunburst`, medium, 2K, 16:9), every prompt built by `scripts/build-prompt.mjs`, every result run through `scripts/check-image.py` and checked by eye.

| Test | Color | Result |
| --- | --- | --- |
| Astronaut with screens | Indigo | Passed first time |
| Astronaut with screens | Amaranth | Readable text on the screens. Screens now say "with no text, letters or numbers on them"; the retry passed |
| Astronaut with a rocket | Teal | Passed first time |
| Astronaut playing a piano | Amaranth | Rejected: off topic. Led to the topic guard (the builder now refuses it) |
| Rocket next to a dome city | Teal | Rejected: crowded, unrealistic scale. Led to the composition phrase (realistic proportions, at most three depth layers, clean details) |
| Astronaut in a server room | Amaranth | Passed |
| Rocket launch, no astronaut | Teal | Passed |
| DevRel "energy burst" request, trimmed by Claude | Indigo | Passed |
| Astronaut pulling data points (from a karate-pose reference, restyled to the brand) | Amaranth | Passed; VEC-01 carries smoke into the image (open question) |

`scripts/check-image.py` failed the piano image (10.8% off-color light) and passed the rest. `scripts/test-builder.mjs` checks 24 requests (11 built, 13 refused): 24/24 pass.

## Notes

- **Teal** is approved for imagery and for patterns (visual designer, 2026-12-08, Sci-Fi direction; see [`guidelines/README.md`](../../guidelines/README.md) section 3).
- One character only, the masculine astronaut. A feminine astronaut would need its own board later.
- No Qbot in these images, ever. Playful content uses an approved Qbot pose in a creative instead.

## Open questions

- Real people as the astronaut: left open. It may pass for community posts (visual designer, 2026-12-08).
- VEC-01 (data points) carries smoke around its nodes into the images; a cleaner version on the vectors board would fix it.
- Two approved style images measure above the color check's 5% limit: IND-04 (6.7%, magenta network lines) and AMR-02 (5.0%, orange). They stay, as the visual designer approved them (design lead, 2026-12-09), so an image built on them may need a regeneration; cleaner versions on the boards would fix it.
