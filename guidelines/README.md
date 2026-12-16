# Brand guidelines: choosing and combining

The other folders say how each piece is built. This one says **which pieces to pick and how to put them together** when someone makes a creative. Written for people and for the agents that make creatives from a chat request.

The layout rules for creatives (Canvas, Grid, Stack, Box and the checks) are in [`layout/`](layout/), moved here from `primitives/` on 2026-11-12 because layout is a rule, not a token.

Printed creatives use these same rules plus the print layer in [`print/`](print/): the printer's spec, format presets, bleed, safe area, folds and export (2026-11-20). [`print/`](print/) is the only place for the print rules; this page only links to it (visual designer, 2026-11-26).

Three kinds of rule:

- **Must:** never break it.
- **Suggest:** the default. The person can choose otherwise.
- **Ask:** don't decide for the person. Ask, then do what they pick.

Decided by the visual designer on 2026-11-04.

## 1. Ask about the main visual, take the design from the rules

**Ask:** unless the request already says, ask one question: which **main visual**? (When the person says not to ask, the agent takes the recommended one: the skill's fast path, (visual designer, 2026-12-11).) Put the recommended one first and mark it (visual designer, 2026-11-20). "Already says" means the request names the visual itself (astronaut or space image, Qbot or mascot, a pattern, speaker photos). Words about tone or mood (fun, playful, serious, bold) never answer it, so ask (visual designer, 2026-12-11).

| Main visual | Recommend it for |
| --- | --- |
| **Space imagery** (a generated astronaut image) | DevRel and community, and Sales (whichever fits the content better) |
| **Qbot** | DevRel and community (with space imagery, whichever fits better) |
| **Pattern only** | Sales, and guide or docs downloads (with the light card) |
| **Headshots** | Speaker announcements (webinar, talk, panel) |

**A photo the person supplies** (a team, offsite or event photo; visual designer, 2026-12-11): only when they ask for it specifically, never offered. It's the main visual on its own (no Qbot, no generated image, no second hero), the text on its calmest part, and every check still passes (contrast first). Never a stock, downloaded or placeholder photo.

**Technical article hero (898×300): no question, the image alone** (visual designer, 2026-12-11). A technical article hero is a new space image from Design Lab, with **no text, no logo, no pattern and no Qbot**. Read the article only to choose the scene: one concrete idea from its content ([`brand-assets/imagery/guidance/images.md`](../brand-assets/imagery/guidance/images.md)), never its title on the image. Make something else (a pattern, a partner lockup) only when the person asks; the title is never on the image, even when asked, since the page shows it above (offer a link preview with the title instead). A "hero" request with a `qdrant.tech/articles/` link is a technical article hero; a `qdrant.tech/blog/` link is a blog hero (visual designer, 2026-12-11). The image is built with `build-prompt.mjs --article-hero` and trimmed to 898×300 ([`brand-assets/imagery-scifi/for-text.md`](../brand-assets/imagery-scifi/for-text.md)). Blog heroes (1832×916, the full-size 2:1 image the website's `process-blog-img.sh` scales down to 916×458; design lead, 2026-12-15) are not covered by this rule: they ask the main visual as usual, but have **no text by default**, since the heading is on the website's page; text only when the person writes it in (visual designer, 2026-12-11).

**Print** asks different questions (the vendor's spec, and for large formats where the piece hangs or stands and what covers it): see [`print/`](print/) section 1.

**Don't ask design questions.** Take these from the rules (visual designer, 2026-11-20):

| Design choice | Where it comes from |
| --- | --- |
| Tone: community / playful or serious / technical | The content. It suggests the pattern family (section 2). |
| Pattern, colorway and mask | Sections 2 and 4. |
| Hero | The main visual. Only one hero per creative (section 5). |
| Red background | Never on your own: only when the person asks for it (section 3). |
| Same creative in other sizes or channels | The same pattern and colorway (section 10). |

**Where a rule offers options** (the card in light or dark mode, the small display units), make every option and show them together on the contact sheet, the recommended one marked in its label where the rule names one. The person picks. The pattern mask is not an option: the contrast score decides it (section 4).

## 2. Pick the pattern by tone

**Suggest:** the tone points to a pattern family. There's no hard restriction: any pattern can be used for any tone, but community themes use more playful language, so they lean to the playful Color patterns, and serious themes lean to Motion Streaks and Generative (decided 2026-11-04). Inside a family, any pattern and colorway can be used.

| Tone | Family | Patterns |
| --- | --- | --- |
| Community / playful | Color patterns: token gradients with refraction or slice shift | Color-Sliced-Pattern-A, Color-Sliced-Pattern-B |
| Serious / technical | Motion Streaks and generative patterns | Motion-Streaks-Pattern-A and B, every Generative pattern (Hexagon, Burst, Dash, Pulse, Rings), and Color-Sliced-Pattern-B |

Color-Sliced-Pattern-B (slices with QDRANT letters) works for **both tones** (decided 2026-11-11).

**Color-Sliced (red and violet): use Color-Sliced-Pattern-B, with the QDRANT letter layer, by default** (about 8 creatives in 10). Color-Sliced-Pattern-A, the slices without letters, only in creatives with headshots, where the letters would compete with the faces (decided 2026-11-11).

## 2a. Which patterns agents may use, and the combinations they may make

Decided in the Pattern Library review (visual designer, 2026-11-24). Everything here sits on top of the other pattern rules; when a rule elsewhere is stricter, the stricter one wins.

**Must: never use anything on hold.** A pattern or colorway marked `onHold` is never used to make a new asset, not even when asked for the look, until the visual designer changes its status. Check with `isOnHold(preset, colorway)` from [`patterns/index.js`](../brand-assets/patterns/patterns/index.js), or `usableColorways(preset)`. Nothing is on hold now: the light-mode colorways came off hold on 2026-12-11 (visual designer), for light creatives only when asked (section 4, "Light-mode patterns").

**Removed from the repo** (visual designer, 2026-11-25), so agents can't use them at all: the mesh patterns (Mesh-Refracted-Pattern-A to D, Mesh-Sliced-Pattern-A, Mesh-Dithered-Pattern-A), Color-Refracted-Pattern-A and Color-Dithered-Pattern-A. They stay in the Pattern Library artifact on Claude. Add one back only when the visual designer asks for it.

**Color ratio: 60/20/20** (visual designer, 2026-12-14). Across creatives, about 6 in 10 indigo, 2 in 10 amaranth and 2 in 10 teal, in patterns and space imagery alike. **One creative:** indigo is the default; amaranth and teal come from the person's pick in the color question (section 3), never from the agent. **In bulk** (one request for several different creatives, such as heroes for a list of blog posts; not one creative in several sizes, which keeps one color): there's no color question, and the agent cycles the colors in this order, starting again after the tenth: indigo, amaranth, indigo, teal, indigo, indigo, amaranth, indigo, teal, indigo. When a piece in the batch clearly needs more attention (a major release), the agent may swap it into an amaranth slot, so the counts stay the same. A color the request names wins, for the whole batch or for the pieces it names. The agent lists which color each piece got (design lead, 2026-12-15). Dark neutral stays an approved colorway, outside the split: used only when the person asks for it. Inside one creative, the pattern's colorway carries the piece (section 12). It replaces the design lead's proposal of 7 in 10 indigo, 2 in 10 dark neutral and 1 in 10 amaranth (2026-11-30).

**Approved patterns and what an agent may combine.** Any approved pattern can be used. Agents can make new combinations of it, but only from the approved parts below. A value that isn't listed (a new angle, a new stripe, a new Pattern Studio look) is never invented in an asset: it goes through the Pattern Library review first.

| Pattern | Colorways (not on hold) | What may vary, in any combination |
| --- | --- | --- |
| Color-Sliced-Pattern-A | Neutral 975 → Amaranth 800, Neutral 975 → Indigo 800, Neutral 1000 → Neutral 800 | Its own slices, or one of the 3 approved stripes (`stripes: 0` to `2`), always at -160° |
| Color-Sliced-Pattern-B | Same as A (inherited); letters in the family's 950, 900, 800 | Any Color-Sliced-A base (above) × letters: one of the 4 approved letter options (`letterOption: 0` to `3`), or any letter variation within the letter-layer rules (Pattern Studio terminal look through `fromStudioParams`, or `letters: n`) |
| Motion-Streaks-Pattern-A | Background → Indigo 900, Background → Amaranth 900, Background → Neutral 800 | Length 16–80, density 8–64, softness 32–64, all on the 8 grid; direction fixed at 110° |
| Motion-Streaks-Pattern-B | Same as A; letters in the family's 900, 800, 700 | Everything A allows × letter variations within the letter-layer rules |
| Generative-Hexagon-Pattern | Background → Indigo 900, Background → Amaranth 900, Background → Neutral 800 | As is, or one of its approved variants (`variant: n`) |
| Generative-Burst-Pattern | Same | As is, one of its 13 line variants, or a new variation of its open look (hyperspace) |
| Generative-Dash-Pattern | Same | As is, one of its 13 variants, or a new variation of its open look (data bars) |
| Generative-Pulse-Pattern | Same | As is, or a new variation of its open look (hex pulse: noise only) |
| Generative-Rings-Pattern | Same | As is, one of its 10 variants, or a new variation of its open look (hex pulse) |

- **Must:** every approved pattern renders at any size and shape (section 10), so format is free too.
- **Must: Color-Sliced colours start from near-black** (visual designer, 2026-11-26). Amaranth, Indigo and Teal run from Neutral 975 to the family's 800, so the colour reads as the accent. Dark neutral stays Neutral 1000 → 800.
- **Must: no banding.** Color-Sliced renders with an ordered dither built into the engine (2026-11-26). Export creatives as PNG, or JPG/WebP at top quality: heavy compression brings the bands back.
- **Must: one fixed angle for lines** (visual designer, 2026-11-26). Color-Sliced stripes always run at -160° and Motion Streaks at 110°: both are 70° from horizontal, leaning right, as in Color-Sliced-A's thick stripes. No other angle or direction.
- **Must: the top layer blends with the gradient** (visual designer, 2026-11-25). Letters are never lighter than the 600 and never white: Color-Sliced-B uses the family's 950, 900, 800 and Motion-Streaks-B 900, 800, 700 (visual designer, 2026-11-26; `settings.letterSteps`). Generative elements are never lighter than the 500 step (Hexagon 800, 700, 600, its filled variants 800 and 700; Burst, Dash, Pulse and Rings 800, 700, 500). Only Motion-Streaks-B's letter variation 1 keeps 800, 600, 200. The validator checks this.
- **Open looks: agents may make new patterns of their own** (visual designer, 2026-11-25). Three Pattern Studio looks are approved as open: **data bars** (Generative-Dash-Pattern), **hyperspace** (Generative-Burst-Pattern) and **hex pulse** (Generative-Pulse-Pattern and Generative-Rings-Pattern). An agent can make new variations of them without the Pattern Studio connector, since the repo has the same engine: `renderPattern(canvas, tokens, preset, { colorway, look: n })` for variation n, or `{ look: { ... } }` with the values. Rules:
  - only the values in the preset's `settings.look.ranges` change, each inside its range. The ranges span the pattern as approved and its approved variants; `lookProblems` and the validator check them;
  - colors always come from the colorway and the color rules above (top layer, on hold, ratio): a look variation never changes a color;
  - cell sizes on the 8 grid; the pattern still fills the frame and never looks like a technical illustration;
  - Generative-Hexagon-Pattern and every other look in Pattern Studio (orbit, bloom, terminal for anything but letters, and so on) are not open: only their approved presets and variants.
- **Should:** when an agent makes a new look variation for a creative, it shows it next to the pattern as approved, so the person can pick.
- **Must not:** mix parts of two patterns (for example Rings' variant on Hexagon), change a generative pattern's engine values outside its variants or its open-look ranges, or use a value outside the ranges above.
- **Must:** generative pattern names have no letter (Generative-Hexagon-Pattern, not Hexagon-B): one pattern per element, its looks are variants.

The patterns themselves are in [`brand-assets/patterns/`](../brand-assets/patterns/).

**Print:** patterns in print are in [`print/`](print/) section 3.

## 3. Red backgrounds

- **Must: patterns are indigo, amaranth, teal or dark neutral** (dark neutral added 2026-11-24; teal 2026-12-08), and light neutral only when the person asks for a light creative (2026-12-11). **Indigo is the default for marketing** and the one most used. Amaranth only in its approved presets and colorways. Pattern colors and colorways use the color primitives' names (2026-11-24).
- **Teal: approved** (visual designer, 2026-12-08: the council picked the Sci-Fi direction, which uses all four families). Every teal colorway, in every pattern, can be used. Other colors stay out of pattern backgrounds.
- **Proportions:** 60/20/20, indigo, amaranth and teal (section 2a, visual designer, 2026-12-14). Indigo is the default. For one creative, teal, like amaranth, is used only when the person picks it; in bulk, the colors cycle (section 2a, design lead, 2026-12-15).
- **Must:** indigo is the default. An amaranth pattern background (an amaranth colorway) is only for creatives that need to **grab a lot of attention and be more impactful**.
- **Ask:** never pick amaranth on your own for one creative. Offer it, and use it only when the person says yes. In bulk, it comes from the color cycle (section 2a, design lead, 2026-12-15).
- Everywhere else, amaranth stays an accent (buttons, highlights), as [`primitives/colors/`](../primitives/colors/) says.
- **Must: never amaranth on amaranth** (visual designer, 2026-11-16). On an amaranth pattern:
  - where the logo sits on amaranth, it's the **White** logo, never the red brandmark. On the masked part of an amaranth pattern the logo sits on near-black neutral, so the usual **Dark** logo is fine there;
  - the button goes **top-right, beside the logo** and at its height, on the dark part of the pattern, and Qbot (if any) sits below the text, cut by the bottom edge (section 6);
  - the button keeps **3:1 or more against what's around it**. If it can't, choose another pattern. This 3:1 rule is for amaranth patterns only: on indigo patterns and the light card the button stays as it is.

## 4. How the pattern covers the canvas

Use one of these three. Patterns always bleed off the canvas edges they touch. The Zone layout (pattern in one zone, plain background in the rest) is no longer an option: use the pattern mask instead (visual designer, 2026-11-11).

| Layout | What it looks like | Text goes | Example |
| --- | --- | --- | --- |
| **Full bleed + card** | Pattern covers the whole canvas. A card, in light or dark mode, sits on it. | On the card (`.qd-book`, on any approved pattern) | [Get-the-Guide ad, dark](https://www.figma.com/design/8y0svqBDPZX6caRNF6lddG/Qdrant-Brand-Design-System?node-id=18921-37171) and [pastel](https://www.figma.com/design/8y0svqBDPZX6caRNF6lddG/Qdrant-Brand-Design-System?node-id=18935-39510) |
| **Full bleed, text on top** | Pattern covers the whole canvas. When the pattern's small details would cross the text, the pattern is masked: 100% where the visual sits, fading softly behind the text. | On the pattern when it's calm, or on the masked part | |
| **Product screen** | Pattern covers the whole canvas behind a framed screen. | Outside the screen, on a calm area or a card | [Qdrant Cloud screen](https://www.figma.com/design/8y0svqBDPZX6caRNF6lddG/Qdrant-Brand-Design-System?node-id=18841-20954) |

Rules:

- **Must:** text never sits on a busy part of a pattern. If no area is calm enough, mask the pattern or use the card.
- **Must: the contrast score decides the mask** (visual designer, 2026-11-25; it replaces "mask only when the pattern needs it", 2026-11-11). Masks are named by how much they darken the pattern behind the text:

  | Mask | Darkens the pattern behind the text | Class |
  | --- | --- | --- |
  | No mask | 0% | none |
  | Light mask | 30% (70% of the pattern stays) | `.qd-pattern-mask.qd-pattern-mask--light` |
  | Standard mask | 60% (40% of the pattern stays) | `.qd-pattern-mask` |

  1. Render with **no mask** first.
  2. `review/check.py` scores every text block against the pattern pixels behind it (its existing **Contrast** check: WCAG AA, 4.5:1 for body text, 3:1 from 24 px, at the 5th-percentile pixel). It uses the render you already have, so a creative that passes costs no extra render.
  3. If any block fails, render again with the **light mask**; if that fails too, with the **standard mask**. Use the first that passes. Never go darker than the standard mask: if it still fails, change the layout or the colorway.
  4. Remember what passed for each pattern and colorway, and start there next time.

  A preset's `textMask` overrides the score only where a look was decided by eye:

  | `textMask` | Patterns | What to do |
  | --- | --- | --- |
  | `mask` | Color-Sliced-Pattern-A; Color-Sliced-Pattern-B except dark neutral; Generative-Dash-Pattern (every variant, the busiest included) | Always the standard mask |
  | `none` | Motion-Streaks-Pattern-B (every colorway); Color-Sliced-Pattern-B in dark neutral | Never a mask: text sits straight on the pattern |
  | `both` or not set | Every other pattern or colorway | The contrast score decides, as above. No need to show both |

  When the answer differs by colorway, `textMask` sits on the colorway, or in the preset's `textMaskByColorway` when the colorways are inherited (Color-Sliced-Pattern-B).
- **Text on a card never needs a mask.** Any approved pattern and variant can go behind the card (`.qd-book`), busy ones included (visual designer, 2026-11-25).

- **Must: never mask a light-colored pattern.** The mask turns light colors grey. On a light pattern (a colorway marked `textColor: "dark"`), use **dark text and the Light logo**, no mask (visual designer, 2026-11-16).
- **Must: a contrast fail is a hard stop.** A creative whose text fails the contrast check is never shown, recommended or delivered. On a `none` pattern, use the light or standard mask if the pattern is dark enough not to turn grey; otherwise pick another colorway or pattern (visual designer, 2026-11-16).

- **Must: how the mask looks.** The pattern keeps covering the whole canvas and is masked with a soft, eased gradient: 100% where the visual sits, fading to the mask's strength behind the text (70% of the pattern with the light mask, 40% with the standard mask), with no visible edge between the two. A solid neutral shows through: **neutral 950** on a dark creative, **neutral 100** on a light one. The fade runs top to bottom on square, portrait and story (text at the top) and left to right on wide and ultra-wide (text on the left). The LinkedIn profile cover has its heading on the right, so its fade runs from the right (`.qd-pattern-mask--from-right`, [`guidelines/layout/`](layout/)). Use `.qd-canvas--masked` and `.qd-pattern-mask` from [`guidelines/layout/`](layout/). Never lay a dark or light gradient over the pattern instead: mask the pattern itself. **On every shape the mask is one smooth, continuous gradient across the whole canvas: it starts gently on the text side and builds to full strength on the far side. You must not be able to tell the mask and the pattern are two layers: never a hold-then-fade, a visible edge or a cut** (decided 2026-11-11). If the pattern is calm enough for the text, use no mask at all.
- **Must:** with the mask, the logo sits on the plain neutral, so it's the **Dark** logo on a dark creative and the **Light** logo on a light one (section 8). Without the mask it's the **White** logo on the pattern, except on a light pattern (`textColor: "dark"`), where it's the **Light** logo.
- **Must:** the card only sits on a full-bleed pattern. On a dark creative the light card is the only light piece.
- **Must: the card is the design system's Card, in light or dark mode** (visual designer, 2026-11-25). Make both and let the person pick (section 1). Light mode: neutral-0 surface and the Light logo. Dark mode (`.qd-book--dark`): neutral-950 surface and the Dark logo; on a dark neutral pattern it's raised to neutral-850 so it doesn't merge with the pattern. Put `data-pattern-family` on the canvas so the card follows the pattern.
- **Must: any approved pattern and variant can go behind the card**, busy ones included, with no mask (visual designer, 2026-11-25; it used to be only Color-Sliced-Pattern-B).
- **Must: the card is a book that hugs its content.** A vertical card like a guide or a document, centered on a full-bleed pattern, with the pattern showing on every side. It never fills the frame. Width: **55%** of the canvas on square, **65%** on portrait, **75%** on story; never shorter than 4:5. It grows taller with its content and wider so speakers stay on one line, never past the side margins (visual designer, 2026-11-25). On **wide** it turns landscape (at least 5:4, 72% of the height, larger text); on **ultrawide** there's no card (decided 2026-11-11). The button sits **outside the card, centered below it**. Use `.qd-book` and `fitBook()` from [`guidelines/layout/`](layout/), built from the [Get-the-Guide ad](https://www.figma.com/design/8y0svqBDPZX6caRNF6lddG/Qdrant-Brand-Design-System?node-id=20958-18153) (decided 2026-11-04).
- **Suggest:** use the card mostly for guide downloads and documentation promotions, where the ad sends people to a resource (like the Get-the-Guide ads). For events and speaker posts, prefer full bleed with text on top, masked when the text needs it (decided 2026-11-04, mask 2026-11-11).
- **Must:** never put a big headshot ([`headshot-card`](../brand-components/headshot-card/)) inside the card. If a card creative needs a speaker, use [`headshot-circle`](../brand-components/headshot-circle/) (decided 2026-11-04).
- **Suggest:** dark is the default. Light creatives (the whole canvas on the light theme) are allowed for some moments, like the [Hybrid Cloud ad](https://www.figma.com/design/EXDtNCOBfmPCWabNex7sSJ/Campaigns?node-id=2760-5635) (decided 2026-11-04).
- **Light-mode patterns (visual designer, 2026-12-11; was on hold from 2026-11-26).** Every pattern has a light colorway, "Neutral 100 → Neutral 300". **Only when the person asks for a light creative:** dark stays the default, indigo stays the default and recommended colorway for marketing, and the agent never picks or recommends light on its own (as with amaranth and teal). Rendered and checked on 2026-12-11: all nine pass at wide, square and story; Burst and Hexagon read almost plain. The rules:
  - **Pick it with `lightColorway(preset)`** from [`patterns/index.js`](../brand-assets/patterns/patterns/index.js), never by matching part of its name: "Neutral 100" also matches the dark "Neutral 1000" (2026-12-11).
  - **Gradient:** always Neutral 100 → Neutral 300, light at the top. Light patterns are neutral only: no light amaranth, indigo or teal.
  - **Top layer: pure white** (Neutral 0, #FFFFFF): Color-Sliced-B and Motion-Streaks-B letters, Motion Streaks streaks, and every generative element (filled hexagons too). Color-Sliced-A has no top layer.
  - **What varies:** the same options as the dark versions (stripes, letter options, streak ranges, generative variants and open looks), at the same fixed 70° angle.
  - **Text:** the colorway is marked `textColor: "dark"` and `textMask: "none"`: dark text, the Light logo, no mask, and the contrast check still has to pass.

## 5. One hero

**Must:** one creative has at most one hero on top of its background.

| Background | Hero allowed |
| --- | --- |
| A pattern | Qbot **or** a product screen **or** a code block, or nothing |
| A generated image | Nothing extra. Images are never combined with Qbot ([`brand-assets/imagery/`](../brand-assets/imagery/), [`imagery-scifi/`](../brand-assets/imagery-scifi/)). A partner lockup in the logo's place, only when the person asks for it: it's the logo, not a hero. Recommend a pattern for lockups (section 8; visual designer, 2026-12-11) |

Never allowed:

- Two patterns in one creative.
- A pattern and a generated image together.
- Qbot and a product screen together.
- Charts or stats straight on a pattern. Put them on a card, or use a plain background.

**Generated images in a creative** (decided 2026-11-11):

- **Must: text never sits on the image's subject** (`title_never_over_subject` in [`imagery/`](../brand-assets/imagery/)). Text goes on calm, dark sky or ground and passes the contrast check. If no crop keeps the text off the subject, pick another image.
- **Must: logo and text at the top, the image below or beside them.** On square, portrait and story the image sits under the text and fades in from it; on wide and slides the text sits on the left (on neutral 950) and the image on the right, fading in from the left. Never flip the layout (image on top, logo at the bottom), and never shrink an image into a floating patch with soft edges: if the image can't cover its area, pick another image (decided 2026-11-11).
- **Must: full width, never trimmed** (visual designer, 2026-11-16). On square, portrait and wide the image spans the full width at its own ratio, anchored to the bottom (`.qd-image-fade`). On **story** it covers the whole canvas, 30% at the top and 100% from halfway down (`.qd-image-fade--cover`), so there's no bare dark top. Both are in [`guidelines/layout/`](layout/). Text still sits on calm sky or ground, never on the subject: if the button would land on the subject, tighten the gaps first (section 11, rule 11).
- **Must: a long, soft fade.** Where the image meets the plain neutral, it fades with the pattern mask's eased curve, from the image's edge to just before its subject, with no visible band, block or edge. Never a dark block or a short, hard fade over the image. Dark creatives only: images on a light neutral read as a grey band (decided 2026-11-11).
- **Must: one image across the whole campaign.** When a direction uses imagery, every placement in it uses the same image (cropped per size), never a pattern in some sizes and an image in others, or a different image per size (decided 2026-11-11).
- **Must: choose (or generate) images that leave room for the text.** The subject sits in the lower half or on the side away from the text, with about 40% empty sky on the text side. Images whose subject fills the top of the frame don't work on social sizes; a small subject or one that sits low works best (decided 2026-11-11).
- **Must: place the image so its subject balances the text.** With text on the left, move the subject into the right part of the canvas, so the empty side isn't left bare. Scale or shift the image to do it (it always covers the canvas), and keep enlarging small: generate the image at the channel's size when you can.
- **Exception: a single square with space imagery** (visual designer, 2026-12-11). A Luma cover or any one square creative that isn't part of a set, with the logo and heading only: the **logo top-left**, the **heading at the bottom-left in 5 of the 6 columns**, and the image **zoomed in** so the astronaut is as big as the heading allows. He may run off the **bottom and right edges** (at most 15% of him cut), never the top or left, and his helmet and reaching hand stay whole. Every letter and the logo keep at least the section gap (48 px) from his shapes. `crop-set.py --single-square` finds the zoom and the frame; look at the render for the helmet and the hand. If it fails (the subject reaches the top edge, or sits under the heading at every zoom), try the heading on top (the usual crop), then generate again. Never in a set: every size there is cropped from one image, whole, so the heading stays on top.
- **Exception: creatives with text from one image** ([`imagery-scifi/for-text.md`](../brand-assets/imagery-scifi/for-text.md), visual designer, 2026-12-10). For a set of creatives with text, the image is made for the set and cropped to each size: the crop fills the canvas, nothing is shifted or scaled in the creative, and there's no dark mask over it. Sizes wider than 5:1 (728x90, 320x50): the person picks a band of the same image without the figure, or a pattern (visual designer, 2026-12-11). The rest of this section still applies.

## 6. Qbot in a creative

Qbot is one hero (section 5). It works on **any** pattern, in any family or colorway, or on the plain background, and outside creatives too (decks, diagrams) (visual designer, 2026-12-14). **Must: Qbot is always the transparent PNG** (visual designer, 2026-12-14): an approved pose, or a new pose made with the mascot's prompt pack, placed as its own layer. Never put Qbot into an AI-generated image or scene (a space image, a realistic environment, a background generated around it), and never ask an image tool to draw Qbot somewhere. One Qbot per creative; 3D and 2D are never mixed ([`brand-assets/mascot/`](../brand-assets/mascot/)). Decided by the visual designer on 2026-11-04, from the examples in the [Brand Design System, Mascot section](https://www.figma.com/design/8y0svqBDPZX6caRNF6lddG/Qdrant-Brand-Design-System?node-id=20958-18151) (examples 1 to 5, left to right).

### Where it sits

- **Must: text first, Qbot below.** The logo, title, supporting line and button sit at the top; Qbot fills the space under them, or beside the lower part of the text block (the details and button), never beside the heading (2026-11-16). Never put Qbot between two text blocks. (An exception to section 11 rule 7, like the pattern mask.)
- **Must: Qbot never comes before the heading or copy** (decided 2026-11-11). On tall shapes it sits below the text; on wide and ultra-wide shapes it sits to the right of the text, never to its left.
- **Suggest:** bottom center, or toward the bottom-right corner.
- **Must: no large empty band above Qbot.** If Qbot sits at the bottom with a lot of room over its head, make it bigger or show more of the body.
- **Wide and ultra-wide:** the text block takes half the grid on the left (6 of 12 columns, or 7 to 8 when detail lines run across, section 11 rule 12; up to 9 when the person keeps long copy, section 11 rule 11, visual designer, 2026-12-11); Qbot fills the rest on the right, anchored to the bottom. The button goes last in the text block, after the supporting text, not beside the logo (section 11, rule 10), except on a red pattern, where it goes top-right beside the logo and Qbot sits below it (section 3).
- **Pattern mask:** the mask is one gradient, so Qbot stands on the lower, stronger part of the pattern, away from the text. It touches no text, logo or button.

### How big

- **Must: place Qbot by its outline, not by its image box** (decided 2026-11-11). Every pose's PNG has empty margins that differ from pose to pose. Crop to the pose's outline (the table in [`mascot/3d/`](../brand-assets/mascot/3d/), "Pose outlines") so the top of the helmet and the feet are the edges you place.
- **Must: equal gaps.** A full figure keeps the **same gap to the top, the right and the bottom** of the canvas: the canvas side margin. On tall shapes, where the text sits above it, the gap to the right and the bottom is the side margin. A Peek keeps the same gap to the top and the right, and only the bottom edge cuts it. Qbot never looks dropped in at random.
- **Must: Qbot fills the empty space** (visual designer, 2026-11-16). Place it in the biggest free area: below the text, or beside the lower part of the text block (to the right of the date lines and button), never above the bottom of the heading. Make it as big as that area allows and let the bottom edge (and the right edge in the bottom-right corner) cut it, with the face whole and the chest logo whole (except in the Peek crop). A small Qbot floating in empty space is a fail.
- **Must: Qbot fills the free space below the text** (on wide, the right half). The space starts one `section` gap under the lowest text, logo or button and runs to the canvas edge that trims Qbot. A longer title means a smaller Qbot. The crop names what shows; the size always follows the free space.

### Crops

Every crop is editorial, never accidental.

| Crop | What shows | Example |
| --- | --- | --- |
| Full figure | The whole body, inside the canvas, with an equal gap to the edges around it (below) | 1, 3 |
| Half body | Cut at the waist by the bottom edge | 5 |
| Close-up | Head and chest, cut below the chest logo | 2 |
| Peek | Head and shoulders, cut at the upper chest, never right under the helmet. Equal gap to the top and the right edge; only the bottom edge cuts it | 4 |

- **Must: never cut the face.** Keep the chest logo whole, except in the Peek crop.
- **Must: only the bottom edge trims Qbot,** plus the right edge when Qbot sits in the bottom-right corner. Never the top or the left edge.
- **Stories:** measure the crop from the bottom safe-zone line (256 px from the bottom). The face and the chest logo stay above that line; the body below it runs off the edge.
- Clothing on a pose (the hoodie wordmark, for example) may show. It's part of the character.

### Direction and pose

- **Must:** in a corner, Qbot faces or turns toward the canvas and the text. No side views looking out of the frame.
- Moods follow the mascot mood groups: upbeat by default, context moods when the title calls for them, sad and angry only on request.

### Overlaps

- **Must: Qbot never covers text, the logo or the button.**
- Qbot may overlap the edge of a card.

### No glow

- **Never: a glow or drop shadow on Qbot**, in any medium (visual designer, 2026-12-10). Qbot is always the plain transparent PNG with `.qd-mascot` from [`mascot/3d/mascot.css`](../brand-assets/mascot/3d/mascot.css). It replaces the glow per mood (2026-11-04); `.qd-mascot--glow` was removed.

### Still open (from 2026-11-04, checked 2026-11-11)

- **How far a crop may stretch:** "no empty band" can show more body than the crop's name. No limit yet (the test capped the Peek at row 700 and the Close-up at row 800 of the 1024 source).
- **What counts as a "large" empty band:** no threshold yet.
- **Minimum size:** `mascot/3d/tool/mascot.yaml` has 240 px (marked "confirm with design"). Its `max_crop: 0.4` doesn't fit the Close-up and Peek crops; the crop table above replaces it once Design Lab is updated.
- **Pose landmarks:** a table per pose (face box, chest logo box, neck, upper chest and waist rows) so every agent crops the same way. Measured so far, in the 1024 × 1024 source: excited waist 680, happy below the chest logo 710, playful upper chest 535.
- **Checker:** `review/check.py` doesn't measure the Qbot rules yet (row "Qbot" in [`guidelines/layout/checks.md`](layout/checks.md)); judge them by eye until it does.
- **The crop for the happy pose** in `tool/moods.json` doesn't match Figma: see [`mascot/3d/`](../brand-assets/mascot/3d/), "In progress".

## 7. Product screens

- **Must:** a framed window with rounded corners and a thin border, floating on a full-bleed pattern.
- **Suggest:** let it bleed off the bottom edge, like the [Qdrant Cloud example](https://www.figma.com/design/8y0svqBDPZX6caRNF6lddG/Qdrant-Brand-Design-System?node-id=18841-20954).
- When the whole screen needs to be seen, it can sit fully inside the canvas instead.
- **Must:** use real product screens. Never redraw or fake the UI.
- **Code window:** code in a solid framed window is a product screen too: the design system's CodeBlock, drawn from its own values, hugging the code ([`brand-components/code-block/`](../brand-components/code-block/), visual designer 2026-11-25). It sits fully inside the canvas.

## 8. Logo

- **Must:** the Qdrant logo leads the content, at its **top-left**:
  - on the canvas, inside the margins, when text sits on the canvas;
  - on the card, inside its padding, when text sits on a card.
- **Must:** the right version for the background: **Dark** on plain dark, dark images and the masked part of a dark creative, **White** on any pattern at full strength, **Dark** on the dark card, **Light** on the light card, on a light canvas and on the masked part of a light creative. Files, sizes per shape and clear space are in [`brand-assets/logo/`](../brand-assets/logo/).
- **Must: never the monochrome Black logo** in a creative. On a light pattern or light background it's the **Light** logo (visual designer, 2026-11-16).
- **Suggest: logo and title letters about the same size** (visual designer, 2026-11-16). The logo's wordmark letters and the title's capitals should look about as big as each other. On small display ads, where the logo is held at its 24 px minimum, the title goes up to match it, even above its size on the title scale.
- When it can't sit top-left (no room, a busy area, the visual must lead), the agent moves it following the Brand Guide's placement rules and says where and why.
- With a partner, the [partner lockup](../brand-components/partner-lockup/) takes the logo's place. When the lockup is the **only content** (e.g. a partner blog hero), it's the hero: centered both ways, 8 of 12 columns wide (decided 2026-11-04).
- The logo checks are in [`guidelines/layout/checks.md`](layout/checks.md).

## 9. Text length

- **Suggest:** a headline of **up to 10 words**.
- **Ask:** if the headline is much longer, ask the person to shorten it. If they want to keep it, keep it.

## 10. One creative, many sizes

- **Suggest:** when the same creative goes to several sizes or channels, use the **same pattern and colorway** in all of them, so they read as one.
- **Carousels** (visual designer, 2026-12-11): the person picks, in the first pop-up: **one pattern in each slide** (the default, recommended) or one pattern running across all the slides; and the logo **on every slide** or on the cover only. Every slide uses the same colorway and the same text sizes.
- Campaigns have no rule yet. Each asset can pick its own pattern within the tone.

## 11. Composition

There are no fixed post templates. An agent lays out each creative itself, from the content it's given, following these rules and using only the approved parts in [`brand-components/`](../brand-components/). Decided by the visual designer on 2026-11-04.

1. **Must: never make up content.** Use only the copy, dates, speakers and links the person gives. Write copy only when asked.
2. **Suggest: reading order.** Logo → title → supporting line → date, time and place → speakers → button. On tall sizes it runs top to bottom. On wide sizes, text is on the left and the visual on the right, except the LinkedIn profile cover, where the heading sits on the right ([`guidelines/layout/`](layout/), "LinkedIn profile cover").
3. **Must: no eyebrow unless the person asks for one** (the small label above the title; Suggest since 2026-11-04, a Must (visual designer, 2026-12-14)). They make creatives look AI-generated. Never add one on your own, never suggest one, and never a label that's only punctuation or a symbol (a "?", a "→").
   **Must: the event type** ("Hands-On Workshop", "Webinar") or series is **left out by default**; that's cleaner and preferred. Only when the person asks for it (visual designer, 2026-12-14), it's a **label with the heading**, directly above the title: Mona Sans Mono, all caps, letter spacing **+0.08em** (as the design system's captions, `--qd-ui-caption-tracking`, visual designer 2026-11-19), at the supporting size, `text.secondary` on dark or `text.body-on-light` on the light card, a `tight` gap to the title. **Never** in the date / time / place list. Until the badge component exists, this is the only allowed form (decided 2026-11-11). The design system's Badge (`design-system/components/ui/badge.tsx`, a small red pill) is for web, never for creatives (visual designer, 2026-11-19).
4. **Suggest: left-aligned by default.** Centered is fine when the whole composition is symmetric and nothing sits beside the text, e.g. a title with the date and time under it, or a story with one centered hero. The agent decides.
5. **Must: never mix alignments, never right-align.** All the text in a creative is either left-aligned or centered. Left-aligned items share the same left edge.
6. **Must: two text sizes.** One title in Mona Sans Display SemiBold, Title Case, sized by its length, and one supporting size for everything else (body, date, time, place), in Mona Sans Display Regular. On square, portrait and story, pattern-only creatives size both up when there's room (typography README, "Size up when there's room", 2026-12-10). Both are steps of the type set (2026-11-18). Names and roles inside the headshot parts, and the card body in cards, are the only exceptions. **Cards in marketing materials** (visual designer, 2026-12-11): a feature or benefit card (`.qd-box--card`) stacks a Lucide icon at the card heading's height (or the icon on a tile, rule 12, visual designer, 2026-12-16), the card heading at the supporting size in SemiBold (`.qd-supporting.qd-card-heading`), and the card body one step down in Regular (`.qd-supporting.qd-card-body`): 40 under 48, 48 under 56, 56 under 64; in print the format's `cardBody` (A5 12 pt under 14, A4 16 under 18, never under 10 pt). The card body is the one extra size; everything outside the cards keeps two. Sizes and the Mona Sans Mono rule (one or two words only) are in [`primitives/typography/`](../primitives/typography/), "Text in creatives". Mona Sans titles are always Title Case (supporting text stays in sentence case); Mona Sans Display Condensed is always all caps and only for special occasions, when asked.
7. **Must: equal space at the top and the bottom** (visual designer, 2026-12-16; replaces "stack the text from the top", 2026-12-10). The header (logo) sits on the top margin and the last group on the bottom margin, so the space above the logo and under the last group is the same. The groups (header, heading, body, button) start **2 × `section`** apart (`.qd-stack--between`), and `size-up.js` places them:
   - **Nearly full** (sharing the spare space adds 1 × `section` or less to each gap, so at most 3 × `section`): the groups **spread**, every gap the same, the last group on the bottom margin.
   - **Short** (more spare space than that, like a heading only, or a heading and a supporting line): the header stays on the top margin and the **other groups sit together on the bottom margin**, still 2 × `section` apart. On square, portrait and story, pattern-only creatives first size the text up (rule 6); what's left is placed this way.
   - **A visual below the text** on square, portrait and story (Qbot, space imagery, speakers, a code window or product screen): the text stays at the top, 2 × `section` apart, and the visual fills the space below. On wide the text column on the left follows the two cases above.
   - Never leave a gap of empty space under the last group when nothing fills it, never spread the groups unevenly, and never pin only the button to the bottom. Not for ultrawide, the book layout (light card) or print, which keep their own spacing.

   **The pattern mask (section 4):** the text sits on the masked part (the placement above still applies to pattern-only creatives; the heading at the bottom passed contrast on every mask tested, 2026-12-16), the button follows rule 10 (beside the logo only when the text block is full width or the pattern is red, otherwise last in the text block or in a bottom corner), and the visual fills the space below, where the pattern is at 100% (decided 2026-11-11, replaces the Zone layout). **Exception, the LinkedIn profile cover:** the heading is centered top to bottom on the right ([`guidelines/layout/`](layout/)). **Exception, Qbot (section 6):** all the text, the button included, sits at the top and Qbot fills the space below (decided 2026-11-04).
8. **Must: text blocks are at least half the grid wide:** 3 of 6 columns on square and portrait, 6 of 12 on wide, 2 of 4 on story. If the text doesn't fit beside the visual at that width, it goes above or below it. Never squeeze text into a narrow column (decided 2026-11-04). **Exception, the LinkedIn profile cover:** the heading sits on columns 9 to 12 with no visual, and may span 3 columns beside Qbot ([`guidelines/layout/`](layout/), decided 2026-11-11).
9. **Must: group the content, and keep the groups clearly apart** (decided 2026-11-11). A creative reads as groups: the **header** (logo, plus the button when it sits beside the logo), the **heading** (title, plus an event-type label if any), the **body** (supporting line, date, time, place), the **button** when it sits in the text block, and the **visual or speakers**. Each is its own group: the header and the heading are separate, and the button never sits tight under the body copy (decided 2026-11-11). Inside a group: `tight` (date + place) or `group` (supporting line + date). **Between groups: one gap, the same everywhere, at least 2 × `section`** (96 on square and portrait, 128 on story and wide), never closer than the largest gap inside a group ([`guidelines/layout/`](layout/)). Only when the content doesn't fit may it drop toward 1 × `section` (rule 11). Leftover space is placed by rule 7 (the groups spread, or sit on the bottom margin, 2026-12-16), never inside a group. The reading order must be obvious at a glance.
10. **Must: the button goes in one of three places,** at its own size, never full width ([`brand-components/button/`](../brand-components/button/)):
   - last in the text block, aligned with the text;
   - top-right, level with the logo and **the same height as the logo** (never taller), when there isn't room at the bottom or the visual needs it, like the [Hybrid Cloud ad](https://www.figma.com/design/EXDtNCOBfmPCWabNex7sSJ/Campaigns?node-id=2760-5635); or
   - **bottom-left or bottom-right**, on the bottom margin, when the details run in a row along the bottom (e.g. a long heading on the left with the details below it); bottom-right when the bottom-left holds the details (visual designer, 2026-11-16).

   **Must: the button always sits in a corner, never in the middle of the layout:** bottom-left, top-right or bottom-right, never in a column in the middle of the canvas (visual designer, 2026-11-16). Top-right beside the logo only when the text block spans the full width, so the button lands on the right margin, or on a red pattern (section 3). When the text block takes only part of the width (e.g. wide and ultra-wide with Qbot or a visual in the right half), the button goes **last in the text block, after the supporting text**, so logo, title, supporting text and button read as one vertical, left-aligned column (decided 2026-11-11).
11. **Must: nothing outside the margins or safe zones** (visual designer, 2026-11-16). Any text, logo, button or headshot across a margin or a story safe zone is a hard stop, never shown. **When the content doesn't fit, in this order:**
    1. tighten the gaps between groups, on the 8 px grid, down to 1 × `section` (never closer than the largest gap inside a group). **Exception, story with headshot cards:** make the cards smaller first and keep the bigger gaps (visual designer, 2026-11-16);
    2. move the button top-right, beside the logo (rule 10), when the groups would still sit closer than 1 × `section` (visual designer, 2026-12-10);
    2a. **when the person keeps long copy** (section 9): on wide with Qbot, widen the text block up to 9 of 12 columns, and Qbot moves under the heading, beside the body, as big as that space allows with the face whole (a Peek or Close-up, section 6). In print, the QR code moves to the bottom-right corner beside the body (rule 10's third place), the body on 4 of 6 columns (visual designer, 2026-12-11);
    3. make the headshot cards smaller (they stay 5:7);
    4. switch to [`headshot-circle`](../brand-components/headshot-circle/);
    5. **Ask** the person to cut copy, or drop the date line on a display ad (see [`guidelines/layout/`](layout/), "Display ads"). If they already said they keep it (section 9), don't ask again: offer once what doesn't cut copy (another size or shape, two sides in print, the piece without Qbot), and never show a piece that fails (visual designer, 2026-12-11).

    **The button never changes size to make room.** Never shrink text below the type scale.
12. **Must: icons follow [`brand-assets/icons/`](../brand-assets/icons/).** Lucide only, outline, one color: a 400 on dark, a 600 on light, white on a pattern (masked or not), 3:1 or more (white on the standard mask: visual designer, 2026-11-16). **Suggest: several detail lines on wide** (a roadshow's city and date lines): run them **across, in one row**, when they fit in the text block; otherwise in **two rows**. Widen the text block to 7 or 8 columns if it needs room (Qbot gets smaller), instead of stacking every line (visual designer, 2026-11-16). **Suggest: put one before each date, time and place line by default** (calendar, clock, map pin; decided 2026-11-11). Next to supporting text (mostly the date / time / place row), the same height as that text, a `tight` gap away. Never in buttons, under any circumstance. Icons don't count as a text size (decided 2026-11-11). **An icon on a tile** (a container, as on the website) is the other approved way: a tile when the icon leads a feature or benefit with its own heading (feature cards, or a feature list on a pattern-only creative), bare when it labels a detail (date, time, place, address), when there's no room for tiles (small display ads, or any size where they'd push something out of the margins), or when the creative already has a hero. One set is all tiles or all bare. Sizes, colors and the rule in [`brand-assets/icons/`](../brand-assets/icons/), "Icon tiles" (visual designer, 2026-12-16).

## 12. Color

**Proposed by the design lead (2026-11-30), for the visual designer's review.** These are the creatives' part of the color guidelines ([`primitives/colors/`](../primitives/colors/), "Using color", where every rule has its reasons, and the studio's Color page, Guidelines tab, where each has a visual). Until the visual designer says yes, the rules in sections 2a to 11 hold where they differ.

- **A neutral brand with two accents.** Amaranth is the brand color: the brandmark and the button, the exclamation mark on the piece. Indigo is the secondary color and carries most patterns. Teal, blue, purple, green, orange and pink are supporting colors, never a pattern or a background, except teal, which is also a pattern colorway since 2026-12-08 (visual designer, Sci-Fi direction, section 3).
- **One family carries the piece,** through the pattern's colorway. Measured on 16 approved creatives (2026-11-25 to 11-30): on an indigo pattern about 80% indigo, 14% neutral, 4% white text and 2% amaranth (the brandmark and the button); on dark neutral 90% neutral; on amaranth (with a yes) about 72% amaranth; with space imagery about 45% image and 37% neutral; the light card about 40% of the canvas. Across creatives, about 7 in 10 indigo, 2 in 10 dark neutral, 1 in 10 amaranth.
- **Light: a card, plain, or a light pattern when asked.** A white card on a dark pattern, a plain light background for documents and print, or a light neutral pattern when the person asks for a light creative (section 4, visual designer, 2026-12-11).
- **Docs pages: plain solid colors** from the brand system, never a pattern. Patterns are for marketing assets (visual designer, 2026-12-11).
- **On a pattern, text, marks and icons are white.** Never indigo on an indigo pattern, never amaranth on amaranth (section 3). The logo follows section 8: White on a pattern at full strength, never the red brandmark on amaranth.
- **Small text on a tint, never a title on a solid.** A label on its family's soft tint, in its text color; a button label on a 600 solid. Titles and supporting text sit on neutrals, a dark pattern or the light card.
- **Gradients stay in one family:** the patterns' colorways (indigo 975 to 800, amaranth 975 to 800, neutral 1000 to 800) and the headshot backgrounds (975 to 700 of the pattern's family, visual designer, 2026-11-25). `gradient.brand` (amaranth into indigo) is unused and is dropped. Never a gradient on text.
- **Illustration, icons and charts** use indigo or any supporting color, with neutrals, never amaranth. Charts take one order: teal, blue, orange, purple, green. In a comparison, Qdrant is indigo and the others neutral.
- **Never by color alone,** and a contrast fail is a hard stop ([`layout/checks.md`](layout/checks.md)).

## Changing these rules

Ask the visual designer first. Add the date and what changed next to the rule.
