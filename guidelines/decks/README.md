# Decks

Backgrounds for slide decks: which slides get space imagery, a pattern or a plain background (visual designer, 2026-12-18). Everything else about a slide follows the rest of the brand: type sizes for slides in [`primitives/typography/`](../../primitives/typography/) ("Sizes per channel"), the logo in [`brand-assets/logo/`](../../brand-assets/logo/), patterns in [`brand-assets/patterns/`](../../brand-assets/patterns/) and [`guidelines/`](../) sections 2 to 4, space imagery in [`brand-assets/imagery-scifi/`](../../brand-assets/imagery-scifi/) and [`guidelines/`](../) section 5.

Three kinds of rule, as in [`guidelines/`](../): **Must**, **Suggest**, **Ask**.

## 1. The cover

- **Ask: make two cover options and let the person pick** (visual designer, 2026-12-18):
  1. **Space imagery:** a new astronaut image, made with the Design Lab tool through the `qdrant-creative` skill, never drawn or approximated. Text on the left on neutral 950, the image on the right, fading in from the left ([`guidelines/`](../) section 5).
  2. **Pattern:** an approved pattern as the background, picked by tone ([`guidelines/`](../) section 2), masked only where the contrast score says ([`guidelines/`](../) section 4).
  Show both together. Both are recommended: the person picks.
- **A solid color cover only when the person asks for it** (visual designer, 2026-12-18): plain neutral 950, the Dark logo. Never offered as a third option unless they ask for something plain; never the default.
- **Must:** without Design Lab (no `qdrant-creative` skill or connector in the session), make the pattern cover and say in one line that the space imagery option needs the Design Lab tool. Never fake the astronaut.

## 2. Inside the deck

- **Suggest: a pattern background on these slides** (visual designer, 2026-12-18):
  - chapter and section divider slides;
  - the closing slide (thank you, questions, contact);
  - slides with a title and very little content, to make them more attractive.
- **Suggest: a plain background (neutral 950) on content slides:** text, lists, code, diagrams, tables and charts. Charts and stats never sit straight on a pattern ([`guidelines/`](../) section 5).
- **Must:** one background per slide: a pattern or a generated image, never both, and never two patterns ([`guidelines/`](../) section 5).
- **Must: the footer zone stays clear** (visual designer, 2026-12-18). On a slide with a footer (logo, copyright, tagline), nothing reaches into the 48 px above it: no card, chart, table, text or image. The slide's content area ends there, and content that doesn't fit is made to fit by shrinking it within the type scale (smaller body text, tighter card padding, a shorter chart, fewer lines), never by letting it run into the footer or the margins. Check it in the font the deck ships with: a fallback font sets a title on fewer lines and hides the overlap. It's a hard stop, like the margins in [`guidelines/layout/checks.md`](../layout/checks.md).

## Open

- Whether the cover and the pattern slides inside the deck share one pattern and colorway, or may vary.
- Slide layouts (cover, divider, content, closing) as fixed templates.
