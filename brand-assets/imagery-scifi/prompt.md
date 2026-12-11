# Prompt

The template, built by `scripts/build-prompt.mjs` from `scifi.config.json`. Describe the **scene**, never the character or the style: the references carry those.

## How a prompt is built (visual designer, 2026-12-08)

- **On topic only.** Every subject is about space, technology, data or vectors. Nothing unrelated (instruments, plants, animals, food, furniture, cities, everyday scenes), even next to the astronaut. The builder refuses those requests.
- **Clean and minimal, trimmed by Claude.** Realistic proportions, at most three depth layers. More than two elements is fine when composed editorially. Before building, Claude refines the request: one hero, the rest grouped into the foreground or background layer, anything that would add a fourth layer dropped. The builder adds a note when there are more than two board elements.
- **No text, logos, brands or Qbot.** The builder refuses signs, words, captions, slogans, logos, brand names and Qbot. Text and the logo are added in design afterwards (the logo for example white on a red flag); stickers too place the approved logo file, never a generated one.
- **No restyling, no recoloring.** The builder refuses art-style words (cartoon, pixel art, vector style, painting, 3D render, retro, neon...) and color words (pink suit, gold rocket, white background, "mix indigo and teal"). Space terms like black hole and red planet are fine. The color is indigo unless the person says yes to amaranth or teal (`--color`), never written in the request (design lead, 2026-12-09).
- **The same character, new poses welcome.** Any natural pose is fine if it's proportional and anatomically correct. The builder refuses another suit or color, a feminine astronaut, two astronauts, or the helmet off.
- **An explorer, never a jester.** The builder refuses partying, drinking (coffee too), jokes, sports, holidays and comic props, tells the person it's out of style and out of the brand archetype, and suggests on-brand scenes instead. It also refuses a request with the astronaut that doesn't say where he is: in space or a space and technology setting. For playful requests, suggest Qbot.
- **The subject is free within the topic, the styling is not.** The style is always one image from the indigo, amaranth or teal board, sent last.
- **References come from the words in the request**, synonyms included (keywords per board in `scifi.config.json`):

| The request says | Reference from |
| --- | --- |
| astronaut, spaceman, cosmonaut, space explorer, crew, spacesuit, helmet | Character board (CHR-03 and CHR-02) |
| spaceship, spacecraft, starship, rocket, shuttle, capsule, ship | Rockets |
| planet, moon, earth, mars, saturn, globe, horizon, orbit | Planets |
| comet, meteor, shooting star, light streak | Comets |
| stars, starfield, galaxy, milky way, night sky, cosmos | Sky |
| data points, nodes, vectors, network, constellation, connections | Vectors & data points |
| screens, displays, holograms, dashboards, interfaces, HUD | Digital screens |
| embeddings, clusters, vector or semantic search, graphs, index, shards, pods, containers, Kubernetes | Vectors & data points (closest board) |
| metrics, analytics, monitoring, logs, console, control panel | Digital screens (closest board) |

Abstract tech concepts map to the closest board; only truly new objects go without a reference (visual designer, 2026-12-08).

- **Only what the request needs.** No astronaut in the request, no character reference and no "masculine energy". A subject that isn't on a board (a lighthouse, a city) is written in the prompt with no reference. Fewer images than the examples is fine.
- **Always an editorial crop. The angle is free:** the one in the request, otherwise one of low angle, eye level, high angle, wide, side profile, over the shoulder, close-up or top-down.

## Template

> Exactly the character from image {1 and 2}, {the request, with "like image N" after each board word}, dark navy sky with sparse stars, 35mm camera, {angle}, editorial crop, clean minimal composition with realistic proportions and scale, no more than three depth layers, few elements with clean details, no text, letters or numbers anywhere, masculine energy. The whole image should be in the style of image {last}, with {color} flare leaks.

- "dark navy sky with sparse stars" only for outdoor scenes. Indoors (inside, data center, cockpit, hangar, corridor) it's left out.
- No extra color wording for subjects: the color comes only from the style image and "with {color} flare leaks".
- The astronaut's words leave the scene ("an astronaut walking" becomes "walking"): image 1 and 2 describe him. His gear stays, and a possessive becomes "his" ("an astronaut's helmet" becomes "his helmet").
- **Every prompt asks for no text** (visual designer, 2026-12-11): the composition ends "no text, letters or numbers anywhere". Without it the model labeled a screen it invented ("DATA DOCKING", "78%") from the scene's words. Screens add "with no text, letters or numbers on them"; data points add "with no labels or numbers". The phrase follows the board's last word in the same clause ("a dashboard like image 1 on screens with no text...").
- The last sentence is always the style image, from one color board, then that color's flare leaks.

### Examples from the builder

`an astronaut walking toward a spaceship on a planet`
> Exactly the character from image 1 and 2, walking toward a spaceship like image 3 on a planet like image 4, dark navy sky with sparse stars, 35mm camera, high angle shot, editorial crop, clean minimal composition with realistic proportions and scale, no more than three depth layers, few elements with clean details, no text, letters or numbers anywhere, masculine energy. The whole image should be in the style of image 5, with indigo flare leaks.

`a rocket launching at night with a comet overhead, wide shot` (no astronaut, 3 images)
> A rocket like image 1 launching at night with a comet like image 2 overhead, wide shot, dark navy sky with sparse stars, 35mm camera, editorial crop, clean minimal composition with realistic proportions and scale, no more than three depth layers, few elements with clean details, no text, letters or numbers anywhere. The whole image should be in the style of image 3, with indigo flare leaks.

`an astronaut in front of a server rack in an orbital data center` (character plus a subject not on a board)
> Exactly the character from image 1 and 2, standing in front of a tall server rack inside a dark orbital data center, low angle shot, …, editorial crop, clean minimal composition with realistic proportions and scale, no more than three depth layers, few elements with clean details, no text, letters or numbers anywhere, masculine energy. The whole image should be in the style of image 3, with amaranth flare leaks.

Refused: `an astronaut playing a piano in a greenhouse`, `a rocket beside a dome city` (off topic, crowded), `a rocket in the style of Pixar`, `pixel art astronaut`, `a satellite in vector style` (restyling), `an astronaut in a pink and gold suit` (recoloring), `a female astronaut`, `two astronauts`, `astronaut with his helmet off` (character change), `an astronaut having a beer at a bar on the space station`, `dancing at a party in orbit`, `giving a thumbs up` (off brand), `an astronaut standing alone` (no setting).

## Reference order

1. **Character**: 0 or 2 images, only if the request has the astronaut.
2. **Elements**: one per board the request mentions, in the order the words appear.
3. **Style**: exactly 1, from the chosen color's board, **always last**.

Usually at most 5 references; up to 6 when the request needs it (the builder adds a note). Not a hard wall (visual designer, 2026-12-08). The model has no per-image roles, so each image's role is said in the prompt as "image N".

## Earlier tests (Higgsfield, GPT Image 2.6 Sunburst)

**Amaranth** (6 references, over today's limit):
> Exactly the character from image 1 and 2, touching nodes like in image 3, set against digital screens like image 4, dark navy sky with sparse stars and a moon at the top right of the frame like in image 5, 35mm camera, low angle perspective shot, editorial crop, masculine energy. The whole image should be in the style of image 6, with amaranth flare leaks.

**Indigo**:
> Exactly the character from image 1 and 2, floating in space that resembles the image 3. Hovering on top of a rising planet like in image 4. 35mm camera, low angle perspective shot, editorial crop, masculine energy. The whole image should be in the style of image 5. Indigo flare leaks.

**Teal**:
> Exactly the character from image 1, floating in space that resembles the image 2, The whole image should be in the style of image 3. Teal flare leaks.

## Never

- Describe the character (suit, helmet, face). Image 1 and 2 do that.
- Use style images from two color boards, or name two colors.
- Send more than 6 references (5 is the usual limit; the builder notes a sixth).
- Put the style sentence anywhere but last.
- Ask for readable text, numbers or logos on screens or data points.
- Crowd the image: at most three depth layers, composed editorially.
- Put anything unrelated to space, technology, data or vectors in the image.
- Change the styling on request: the subject is the person's, the style is always one of the three boards.
