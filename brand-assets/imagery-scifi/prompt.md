# Prompt

The template, built by `scripts/build-prompt.mjs` from `scifi.config.json`. Describe the **scene**, never the character or the style: the references carry those.

## Template

> Exactly the character from image {1 and 2}, {scene}, {element phrases}, dark navy sky with sparse stars, 35mm camera, low angle perspective shot, editorial crop, masculine energy. The whole image should be in the style of image {last}, with {color} flare leaks.

Without the character: drop "Exactly the character from …" and "masculine energy".

## Reference order

1. **Character**: 1 or 2 images (default CHR-03 helmet close-up, CHR-02 float).
2. **Elements**: 0 to 2 images, from any element board.
3. **Style**: exactly 1, from the chosen color's board, **always last**.

At most 5 references in total. The model has no per-image roles, so the role of each image is said in the prompt as "image N".

## Element phrases

| Board | Phrase | Rule |
| --- | --- | --- |
| Vectors & data points | "{what} like image N" | |
| Digital screens | "{what} like image N" | No readable text or numbers |
| Spaceship, rocket | "{what} like image N" | |
| Sky | "in space that resembles image N" | |
| Comets and light streaks | "{what} like image N" | Elegant, thin lines in the sky |
| Planets and moons | "{what} like image N" | |

## Tested examples (Higgsfield, GPT Image 2.6 Sunburst)

**Amaranth** (6 references, over today's limit):
> Exactly the character from image 1 and 2, touching nodes like in image 3, set against digital screens like image 4, dark navy sky with sparse stars and a moon at the top right of the frame like in image 5, 35mm camera, low angle perspective shot, editorial crop, masculine energy. The whole image should be in the style of image 6, with amaranth flare leaks.

**Indigo**:
> Exactly the character from image 1 and 2, floating in space that resembles the image 3. Hovering on top of a rising planet like in image 4. 35mm camera, low angle perspective shot, editorial crop, masculine energy. The whole image should be in the style of image 5. Indigo flare leaks.

**Teal**:
> Exactly the character from image 1, floating in space that resembles the image 2, The whole image should be in the style of image 3. Teal flare leaks.

## Never

- Describe the character (suit, helmet, face). Image 1 and 2 do that.
- Use style images from two color boards, or name two colors.
- Send more than 5 references.
- Put the style sentence anywhere but last.
- Ask for readable text, numbers or logos on screens or data points.
