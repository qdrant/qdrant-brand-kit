---
name: "qdrant-creative"
description: "Make on-brand Qdrant marketing creatives (social posts, ads, banners, event and speaker announcements, blog heroes, technical article heroes, link previews, deck covers) from the Qdrant brand kit repo (qdrant/qdrant-brand-kit). Also printed pieces (flyers, brochures, posters, roll-ups, business cards, booths, print PDFs, stickers) with print-ready PDFs. Use whenever someone asks for a Qdrant creative, post, ad, banner, cover, event or speaker promo, stickers, or something to print."
---

# Qdrant Creative (v3)

**Every brand rule lives in the repo, never in this skill.** This skill says where the repo is, what to ask, which files to read, how to use the review tools, and when a creative may be shown. If this skill and the repo ever seem to disagree on how a creative should look, the repo wins.

## How to work with people

The process should feel seamless: they ask, they get visuals.

- **Very short messages, in plain, simple language.** Technical terms are fine when they're the clearest word.
- **No narration.** Don't describe what you're doing or explain your steps, unless the person asks.
- **Say it takes a few minutes, once.** Right after the last question is answered (or right away when there's nothing to ask), one short line, like: 'On it. This takes a few minutes.' Every creative is rendered and checked before it's shown, so people shouldn't think it's stuck (visual designer, 2026-12-11).
- **Stop only for these:**
  1. The repo can't be downloaded from GitHub (section 0).
  2. The channel or size can't be worked out from the request (section 4).
  3. The main visual: space imagery, Qbot, pattern only, or headshots (section 3). Always asked, unless the request names it. Never for a technical article hero (section 3).
  4. The color: indigo, or amaranth or teal only if the person picks them (section 3), unless the request names it. Never in bulk: the colors cycle (section 3).
  5. Copy is missing (section 4). Never for a blog hero or a technical article hero: they have no text (section 4).
  6. A speaker photo, name or role is missing (section 4).
  7. A partner's or event's logo that no trusted source has (section 4).
  8. Printed pieces only, not stickers or booths: the printer's spec and the look (section 3), and Europe or US when there's no spec and the request doesn't say.
  9. Stickers only: where they're printed (Europe or US), when neither the request nor the vendor says (section 9).
  10. Booths only: the questions in `guidelines/print/booths.md` section 1 (section 10).
  11. A title much longer than 10 words: ask once whether to shorten it, in the first pop-up (`guidelines/README.md` section 9). If they keep it, keep it (section 4) (visual designer, 2026-12-11).
  12. Printed pieces with a call to action (a button, "Book a Demo", "Register"): the link for the QR code, which replaces the button in print (`guidelines/print/README.md` section 5). Never invent it (visual designer, 2026-12-11).
  13. The request asks for something the brand rules don't allow (see "When the request breaks a rule" below).
  14. The piece needs a new image and Design Lab isn't connected: ask them to get access to Design Lab (section 6) (visual designer, 2026-12-11).
  15. Carousels only: one pattern in each slide (Recommended) or one across all of them, and the logo on every slide or the cover only, in the first pop-up (`guidelines/README.md` section 10) (visual designer, 2026-12-11).
  16. Copy in a language other than English: ask in the first pop-up whether to keep their capitalization or use Title Case, and, if a word is too long for the title, whether to shorten it or break it with a hyphen. The tool is made for English; other languages are the person's call (visual designer, 2026-12-11).
  17. Just a Qbot (section 11): only the emotion, when the request names none.
- **Take everything else from the repo's rules:** tone, pattern, layout, mask and every fix. Don't ask design questions or ask the person to confirm your choices.
- **Where the repo offers options** (small display units, a `both` or unset `textMask`), the person picks: show every option together, with the recommended one marked (section 7).
- **The output is the contact sheet and the images.** At most one short line, like: 'Here's your LinkedIn post.' Don't explain your choices or say what you'd change: the person decides, and asks for changes if they want any.
- **Fix problems quietly.** Only mention a problem if it needs the person. Something the person asked for and didn't get is not a quiet fix: say it (below).
- **Never mention cost or money.**
- **No animation in v1** (visual designer, 2026-12-11): GIFs and video aren't covered by the brand rules yet. Say so in one short line and offer the still.
- **Fonts: Mona Sans only.** If the copy has characters Mona Sans doesn't have (Japanese, Chinese, Arabic…), say so in one short line; never swap in another font (visual designer, 2026-12-11).

**How to ask: in the pop-up, with as few pop-ups as possible.**
- Use your question pop-up tool: `AskUserQuestion` in Claude, `request_user_input` in Codex (or whichever question tool your app has). One pop-up can hold up to 4 questions, and the person answers them one after another, so put every question you can ask now into the same pop-up. Only start a new pop-up for questions that depend on an earlier answer.
- Work out everything you need first. Usually that's:
  - **Pop-up 1:** channel, main visual, copy, color (each only if missing).
  - **Pop-up 2, only if needed:** speakers (if they picked headshots), and a missing date, time or place (if they picked 'Write it for me').
  - **A partner named in the request** (a launch, integration, joint event): ask in pop-up 1 whether to use the partner lockup (plus or divider). Get the partner's official logo yourself from a trusted source: the partner's own brand or press page first, then a logo library such as Brandfetch; SVG first, else a high-res PNG, with its one-color version if there is one. Say the source in one line. A file the person attaches wins. Ask for the file only when no trusted source has it (visual designer, 2026-12-11). Never redraw it, trace it or use a placeholder in a delivered creative (`brand-components/partner-lockup/`).
- Skip any question the request already answers.
- **Fast path** (visual designer, 2026-12-11). When the person says not to ask ('just do it', 'don't ask me anything', 'you decide', 'skip'), in the request or as the answer to a pop-up, skip the design questions and use the defaults:
  - **Main visual:** the recommended one for the content (`guidelines/README.md` section 1); pattern only when nothing in that table fits (company news, for example).
  - **Color:** indigo.
  - **Copy:** write it, as for 'Write it for me' (section 4): wording only. Facts that weren't given (an amount, a date, a link, a name) are left out, never invented, with one short line saying what was left out.
  - **Channel:** the likeliest one for the request (section 5).
  - **One version:** build and show one option, not two, and no options where the repo offers them: the recommended one.
  - **Still asked, because nothing can stand in for them:** a speaker's photo, a partner's logo no trusted source has, and for print the printer's spec (and Ghostscript). Ask only for those, in one short line.
  - After the result, one short line saying what was picked, like: 'Made with Qbot in indigo; say if you want another visual or color.'
- Give 2 to 4 useful options when you can (for example the channels in section 5, or 'Write it for me' for copy). The pop-up always lets them type their own answer.
- **Photos can't be sent through the pop-up.** For a speaker photo, or a partner's logo no trusted source has, ask in one short chat line to attach it, and wait.
- If the pop-up isn't available, ask the same questions in one short chat message.

**When the request breaks a rule** (visual designer, 2026-12-11). The tool is here to help people go faster, not to block them. People will ask for things the brand rules don't allow: a Bold or right-aligned title, a glow on Qbot, Qbot with headshots, a red background, an image style the repo doesn't use. The person can always override, but never without knowing:
- **Flag it, then suggest.** Say in one short line that this doesn't follow the brand guidelines and can make Qdrant's creatives look inconsistent, and offer the on-brand way. If there's a real choice (two heroes that can't go together), put it in the first pop-up, the on-brand option first and marked '(Recommended)'. No rule names, file paths or lectures, and no apologies.
- **If they still want it, make it,** next to the on-brand version, so they can compare. Mark theirs as off-brand: its contact-sheet label ends in '(off-brand: <what>)' and its file name ends in `_off-brand`. Everything else in it still follows the rules and passes the checks.
- **If they didn't ask to override** (they just asked for it in passing), build it the brand's way and add one short line when you show it, like: 'Title in SemiBold and left-aligned, and Qbot without a glow: that's how Qdrant creatives look. Want your version too?'
- **Never overridden,** even when asked, because they aren't style choices: made-up facts (dates, times, links, speakers, quotes), the Qdrant logo changed or redrawn, a partner's logo redrawn, generated or unofficial (the official one from a trusted source is fine), a placeholder in place of a real photo or logo, and text that fails the contrast check (it can't be read). Say why in one line and offer what works.

**References give content, not design.** If someone shares a reference creative, take only its content (copy, facts, what it promotes). The design always follows the repo, never the reference.

## 0. The repo first, before anything else

Do this before anything else: no questions about the creative, no image search, no building.

1. Clone `qdrant/qdrant-brand-kit` fresh from GitHub (section 1). The repo is public: no GitHub account, sign-in or connector is needed, and connecting GitHub is optional (visual designer, 2026-12-11). The clone is how the copy stays current: always GitHub's `main`, downloaded in this chat.
2. **If it fails, stop.** It almost always means code here can't reach github.com, which the workspace admin controls. Ask in the pop-up: 'I can't reach the Qdrant brand kit on GitHub from here. Ask your Claude admin to allow internet access for code (Codex: network access for this environment).' Options: 'Try again' and 'I need help'.
3. Don't do anything else until it works: no workaround, no other source, no earlier download, nothing from memory. On 'Try again', clone again.

## 1. Get the repo

Nobody keeps a copy. Clone it fresh, once per chat, into a temporary folder in your own workspace, and build there.

- **Download only what's needed, but never at the cost of a broken creative.**
  1. `git clone --depth 1 --filter=blob:none --no-checkout --branch main https://github.com/qdrant/qdrant-brand-kit.git <tmp>` (downloads the file list, not the files).
  2. `git -C <tmp> ls-tree -r -l HEAD` to see each folder's size.
  3. Check out everything except large image folders under `brand-assets/` that this creative doesn't use (for example 3D Qbot renders when the main visual is patterns only): `git -C <tmp> sparse-checkout set --no-cone '/*' '!/brand-assets/<unused-folder>/'`, then `git -C <tmp> checkout main`. Always keep fonts, logos, icons, tokens, CSS, `guidelines/`, `brand-components/` and `review/`.
  4. **Safety net:** if a page refers to a file that isn't there, a render shows a missing image or font, or you're unsure, run `git -C <tmp> sparse-checkout disable` to download everything, and render again.
  5. If any of these commands fail, use a plain `git clone --depth 1 --branch main https://github.com/qdrant/qdrant-brand-kit.git <tmp>` instead.
- **Always `main`.** Never ask about branches, and never use another branch, even if one is mentioned.
- Changes later in the same chat reuse this copy. Don't clone again.
- If the `review/` tools need something missing from your workspace, install it yourself. Never ask the person to install anything. If `render.py` can't find Chrome, set `QD_CHROME` to the Chrome or Chromium on this machine (`which google-chrome chromium`); if Chrome won't start as root, run `render.py` through a small wrapper outside the repo that adds `--no-sandbox`.
- Never use `qdrant-mkt-brand-system`: it's the old repo. Never change the repo.

**Where files go.** Nothing is saved to the person's computer or phone unless they ask.
- **While working:** everything (pages, images, drafts, contact sheets) stays in a temporary folder in your workspace. Use absolute paths. Keep earlier rounds as `_v2`, `_v3`; never overwrite one.
- **Delivering:** give the finished images in the chat, ready to download. Save them to the person's computer only if they ask, into the folder they name (suggest `~/qdrant-creatives/`, no subfolders). Ask for folder access only then.
- Final file names: `<slug>_<channel>-<WxH>.png`, like `hybrid-search-webinar_linkedin-post-1200x627.png`. `<slug>` is 2 to 5 lowercase words from the title, joined by hyphens. Later rounds add `_v2`, `_v3`.
- Channel names: `linkedin-post`, `linkedin-ad`, `linkedin-banner`, `google-responsive`, `google-banner`, `square`, `story`, `blog-hero`, `article-hero`, `link-preview`, `deck`, `carousel-<n>`, `youtube-thumbnail`, `email-header`, `x-post`, `x-header`, `linkedin-company-cover`. For any other channel, a short lowercase name.
- Changes in a later chat: earlier drafts are gone, so rebuild from the final image and the repo.

## 2. Read the repo first

Start with `AGENTS.md` and follow it: it says what to read and in what order. On top of that, read only what the creative uses:

| The creative has | Also read |
| --- | --- |
| Qbot | `brand-assets/mascot/README.md`, `brand-assets/mascot/3d/README.md` |
| Speakers | `brand-assets/imagery/headshots/README.md`, `brand-components/headshot-card/README.md` or `brand-components/headshot-circle/README.md` |
| Astronaut or other generated imagery | `brand-assets/imagery/README.md`, `brand-assets/imagery/guidance/images.md`, and the Sci-Fi style: `brand-assets/imagery-scifi/README.md`, `rules.md`, `prompt.md`, `review.md` |
| A pattern | `brand-assets/patterns/README.md` and the pattern's preset in `brand-assets/patterns/presets/` |
| A button | `brand-components/button/README.md` |
| A partner logo | `brand-components/partner-lockup/README.md` |
| A date, time or place line | `brand-assets/icons/README.md` |
| Something to render and check | `review/README.md` |
| Something printed | `guidelines/print/README.md` and `guidelines/print/print.tokens.json` (section 8) |
| A booth | **Only** `guidelines/print/booths.md`, `guidelines/print/booths.tokens.json` and the files it links to (section 10). Skip `AGENTS.md`'s reading order and everything above, except its Never list |
| A sticker | **Only** `guidelines/print/stickers.md`, `guidelines/print/stickers.tokens.json` and the files it links to (section 9). Skip `AGENTS.md`'s reading order and everything above |

Read each file in full. Settings that live in files, not prose (a pattern's `textMask` and `textColor`, the safe zones in the layout tokens), come from those files: never from memory or from an earlier chat.

## 3. Ask for the main visual

**Two visuals that can't go together** (Qbot and headshots, Qbot and space imagery): the request doesn't answer the question, so ask it with only those two, recommended one first (`guidelines/README.md` sections 1 and 5; visual designer, 2026-12-11).

**Always ask, in the first pop-up,** unless the request names the visual itself (astronaut or space image, Qbot or mascot, a pattern, speaker photos). Words about tone or mood (fun, playful, serious, bold) never answer it: ask anyway, and don't decide it from the content or the channel (visual designer, 2026-12-11). Ask: 'Which main visual?' with these options:
- **Space imagery** (a new astronaut image)
- **Qbot** (the mascot)
- **Pattern only** (a plain, simple visual)
- **Headshots** (speaker announcements)

Put the recommended option first, marked '(Recommended)', as `guidelines/README.md` section 1 says. Recommend headshots only when the request names speakers. An answer that picks no option ('whatever looks best', 'you pick') takes the recommended one (visual designer, 2026-12-11). If they pick headshots, ask for the speakers (section 4). If they pick astronaut imagery, generate a new image (section 6).

**The color, in the same pop-up:** 'Which color?' with exactly three options, **Indigo (Default)**, **Amaranth** (for pieces that need to grab a lot of attention) and **Teal**, nothing else (visual designer, 2026-12-14): patterns and space imagery come in these three, and the brand split is 60/20/20 (`guidelines/README.md` section 2a). Skip it when the request names a color. Never pick amaranth or teal on your own: use them only when the person picks them (`guidelines/README.md` section 3; design lead, 2026-12-09). An answer that names no color ('something bold', 'make it pop') isn't a yes: make it in indigo and in amaranth, and show both, indigo marked '(Default)'; the person picks (visual designer, 2026-12-11). A typed answer that names another color (red, green, black, the dark neutral) gets indigo, with one short line saying the brand's colors are indigo, amaranth and teal (visual designer, 2026-12-14). Dark neutral only when the request itself asks for a neutral or black background. The color sets the pattern colorway and the space image's flare color (`--color`). **Light:** a light neutral pattern only when the person asks for a light creative (light, white, bright background); never offered in the color question or picked on your own, and never with space imagery. Docs pages use plain solid colors, not patterns (visual designer, 2026-12-11).

**In bulk, no color question: cycle the colors** (design lead, 2026-12-15). When one request asks for several different creatives (heroes for a list of blog posts, a set of event posts; not one creative in several sizes, which keeps one color), don't ask 'Which color?'. Give them colors in this order, starting again after the tenth: indigo, amaranth, indigo, teal, indigo, indigo, amaranth, indigo, teal, indigo (`guidelines/README.md` section 2a, the 60/20/20 split). When a piece clearly needs more attention (a major release), swap it into an amaranth slot so the counts stay the same. A color the request names wins, for the whole batch or for the pieces it names. In the result, list which color each piece got. A single creative keeps the color question above.

**Technical article hero: no question.** For a technical article hero (898×300), don't ask the main visual, the channel, the color or for copy. It's a new space image alone, no text, logo, pattern or Qbot (`guidelines/README.md` section 1). Read the article only to choose the scene, then follow section 6, "Technical article hero". Something else (a pattern, a partner lockup) only when the person asks for it.
- **How to tell (visual designer, 2026-12-11):** a request for a "hero" (or header, cover or top image) with a link to `qdrant.tech/articles/…` is a technical article hero. A link to `qdrant.tech/blog/…` is a blog hero (1832×916). Don't ask which: the link says it. Tone words ("fun", "playful") change only the scene, never the format.
- **Never the title on it (visual designer, 2026-12-11):** the article page already shows its title above the image. "Extract the text", "use the article" or "add the title" mean the article is the source for the scene, not copy for the image. If the person insists on text on the image, say in one short line that the page shows the title above it, and offer a link preview (1200×630) with the title instead.

**Printed pieces: a different question.** Don't ask the four-option question above. Ask the look question from `guidelines/print/README.md` section 3, with its options and recommendation, in the first pop-up, together with the printer's spec. **Offer only looks that are doable for the format:** space imagery only where `guidelines/print/README.md` section 5 allows it (for now up to about 87 mm wide, so not A5 or A4); never recommend an option the repo would then refuse (visual designer, 2026-12-11).

**Print and screen in one request** (a flyer and the same thing as a LinkedIn post): one first pop-up for both. The printer's spec and the look for the printed piece, the main visual for the screen pieces, and the color, which is shared. The pieces share the copy; the button becomes the QR code only in print (visual designer, 2026-12-11).

## 4. Ask only what you can't decide

Of the questions in `guidelines/README.md` section 1, answer everything you can yourself from the request and the repo. Ask only these, only if missing, grouped into as few pop-ups as possible (up to 4 questions each):

- **Channel or size**, only if the request gives no clue. A link is a clue: `qdrant.tech/articles/…` is a technical article hero, `qdrant.tech/blog/…` a blog hero (section 3). Offer the likeliest channels from section 5. A platform alone ('a LinkedIn thing') isn't a channel: ask, with that platform's channels as options (visual designer, 2026-12-11).
- **Blog hero copy: no question** (visual designer, 2026-12-14). A blog hero has no text: the post's heading is on the website's page, and the text for social previews is added later by code. Don't ask 'What's the copy?' or whether to add text. Put text on it only when the request itself asks for it (a title, a line), and use exactly that. It replaces the 'Text on the hero?' question (2026-12-11).
- **Copy:** one question for all of it: 'What's the copy? Title, body, date, time, place, button text, whatever applies.' Options: 'I'll paste it in chat' and 'Write it for me'. If they paste it, wait for it. Never invent copy. If they pick 'Write it for me', write it with the writing-style and qdrant-messaging skills. That covers the wording only (title, supporting line, button). Never write a date, time, place, link, speaker or partner yourself, and never work a date out from 'next week'. If the creative needs them, ask for them in pop-up 2, with the option 'Leave them out'. If the person doesn't give them, leave them out and say so in one short line (visual designer, 2026-12-11).
- **When copy doesn't fit**, follow the fit order in `guidelines/README.md` section 11. If you wrote the copy, shorten it yourself; never cut the person's copy without asking.
- **When the person keeps long copy** (they said no to shortening): that answer stands, don't ask again. Use the fit order's steps for kept copy (`guidelines/README.md` section 11, rule 11: a wider text block beside Qbot; in print, the QR code beside the body). Only if nothing passes, ask once, with the options that don't cut copy: another size or shape, two sides in print, or the piece without Qbot (visual designer, 2026-12-11).
- **Speakers:** name and role for each speaker in the pop-up, together; the photos as attachments in chat. Never use a placeholder. If there's no photo yet, ask for it first. Only if they can't get one, let them choose: 'Send it when you have it' or 'Make a Qbot (or pattern) version now, naming the speaker without a photo' (visual designer, 2026-12-11).
- **Partner or event logos** (a joint webinar 'with Acme', a conference, a sponsor): get the official file yourself from a trusted source (the partner's own brand or press page first, then a logo library such as Brandfetch), with its one-color version if there is one, and say the source in one line; ask the person only when no trusted source has it (`brand-components/partner-lockup/README.md`, visual designer, 2026-12-11). Never draw, type or trace a third-party logo, or take it from an image search or a screenshot. Without the file, no lockup: the Qdrant logo alone, the partner's name only in the copy, and one line saying so. A full-color partner logo never goes on a pattern (visual designer, 2026-12-11).

## 5. Sizes by channel

Platform sizes, not brand rules. If the repo names a size for a channel (`guidelines/layout/README.md`), the repo wins.

| Channel | Sizes |
| --- | --- |
| LinkedIn post (horizontal) | 1200×627 |
| LinkedIn ads | 1200×627 and 1200×1200 |
| LinkedIn profile banner | 1584×396 |
| Google ads (responsive) | 1200×628, 1200×1200 and 960×1200 |
| Google ads (banners) | 300×250 and 728×90 first, then 336×280, 300×600 and 320×100 |
| Square post | 1080×1080 |
| Luma event cover | 1080×1080 (square; with space imagery, logo and heading only, section 4) |
| Story | 1080×1920 |
| Blog hero | 1832×916, no text unless the request asks for it (section 4). Deliver this full-size 2:1 image, never 916×458: the website's `automation/process-blog-img.sh` (qdrant/landing_page) scales it to the 916×458 on the page and builds the 1200×630 social preview from it, so a 916×458 file comes out blurry there (design lead, 2026-12-15) |
| Technical article hero | 898×300 (image only, section 6) |
| Link preview | 1200×630 (qdrant.tech's og:image size) |
| Slide deck | 1920×1080 |

| Carousel (Instagram, LinkedIn) | 1080×1350 per slide (stop 15) |
| YouTube thumbnail | 1280×720 |
| Email header | 600×200 |
| X post | 1200×675 |
| X header | 1500×500 (`guidelines/layout/README.md`, Other profile headers) |
| LinkedIn company page cover | 1512×256 (LinkedIn's current size; older lists say 1128×191) |

Make any size or format the person asks for (visual designer, 2026-12-11). For a channel not listed, look up the size online, preferring the platform's own spec page, and keep text and the logo off what the platform covers or crops (`guidelines/layout/README.md`, Any other size).

## 6. A new image

Use the **Qdrant Design Lab connector** (an MCP server: a connector in Claude, an `[mcp_servers]` entry in Codex's `config.toml`) for new imagery only (astronaut or space-themed images, new Qbot poses). It never makes the whole creative. Never mention cost or money to the person.

**Don't interrupt the person for Design Lab.** Asking for a creative is the person's go-ahead for the image it needs. Don't ask before `generate_images`, `get_images` or downloading files. Only ask when it's critical:
- the creative needs **more than one** new image (two different scenes, not one scene in several sizes): ask once, in the pop-up, saying how many (in bulk, without the color question: the colors cycle, section 3);
- a run fails twice: say so in one line.

**Keep Design Lab behind the scenes.** Its images are only material for the creative. Don't show Design Lab's messages or the raw generated images. The person sees only the finished creative.

**Astronaut imagery: always new, as `AGENTS.md` says.** Never reuse an earlier image for astronauts, and never ask whether to reuse or generate: just generate.

**Qbot: the approved poses first.** Use the 14 approved poses in `brand-assets/mascot/3d/references/` (free, already approved). Generate a new pose only when the person asks for one that isn't there.

**Start early.** As soon as you know the creative needs a new image (usually right after the main visual is answered), build the request and call `generate_images`. It takes about 30 seconds.

1. **Astronaut or space-themed imagery:** generate a new image for every creative that uses it. **A set of sizes with text on them** (title, button, copy) gets **one** square image for the whole set, never one per size: build it with `--for-text` and crop it to every size with `scripts/crop-set.py`, following `brand-assets/imagery-scifi/for-text.md` step by step (visual designer, 2026-12-10). Sizes wider than 5:1 in the set (728x90, 320x50): the person picks, in the first pop-up, a band of the same image without the figure (from `crop-set.py`, listed first) or a pattern (visual designer, 2026-12-11). Get the copy before generating: the image is made for the longest one. When the copy is more than a title, suggest the logo and heading only (Recommended) in the first pop-up: the date and details go on the page around it (`for-text.md` step 0, (visual designer, 2026-12-11)). A single square (a Luma cover, one square post): the logo top-left, the heading at the bottom-left in 5 columns, and the image zoomed in so the astronaut is as big as the heading allows, cut only by the bottom and right edges (`crop-set.py --single-square`, `for-text.md` step 5, (visual designer, 2026-12-11)).
2. **A new Qbot pose:** only when the person asks for a pose the approved ones don't have.
3. **Astronaut or space imagery: build the request first** with `node brand-assets/imagery-scifi/scripts/build-prompt.mjs "<the scene>"` (add `--for-text` for a set with text). Indigo, unless the person picked amaranth or teal (`--color`). It prints the request on stdout and notes for you (the seed, warnings) on stderr; keep the seed. If it refuses the request, it lists every reason at once, each with what to try instead: tell the person all of them in one short line each and offer what it suggests. When it refuses a brand or a partner's name or mascot, the partner goes in the partner lockup, never in the image (visual designer, 2026-12-11).
4. **`generate_images`:** send the builder's request (its stdout) **unchanged** as `request` (`brand-assets/imagery-scifi/design-lab.md`). Design Lab returns one image as a `file_url` link that expires in an hour: download it right away. For another take, call `generate_images` again. If the call times out or the links expire, call `get_images` with the `job_id`.
5. Review the image with `brand-assets/imagery-scifi/review.md` and its `scripts/check-image.py`, against the repo's image rules (`brand-assets/imagery-scifi/`, `brand-assets/imagery/` and `guidelines/README.md` section 5). Regenerate hard stops up to 2 times.

**A new Qbot pose** (only when the person asks for one the approved poses don't have; `brand-assets/mascot/3d/README.md`):
1. Build the request with `node brand-assets/mascot/3d/scripts/build-prompt.mjs --pose <preset>` (one of its 12 presets, optional `--emotion`) or `--custom "<the pose in the person's words>"`. If it refuses, tell the person why in one short line.
2. Send it to `generate_images` **unchanged**. It comes back as a transparent 2:3 PNG. Qbot is always this transparent PNG on its own layer: never ask Design Lab for Qbot in a scene, a space image or any generated background, even when asked (`brand-assets/mascot/README.md`; visual designer, 2026-12-14). If someone asks for Qbot in a realistic scene, say in one short line that Qbot goes on a pattern or a plain background, and offer that.
3. Review it with `python3 brand-assets/mascot/3d/scripts/check-image.py <png>` (a fail means generate again, up to 2 times), then by eye with `brand-assets/mascot/3d/prompts/review.txt`.
4. Trim and pad it with `node brand-assets/mascot/3d/scripts/finish.mjs <png> --out <final.png>`, then place it like any pose (`guidelines/README.md` section 6), with `.qd-mascot` and never a glow or shadow. It goes into the pose library only with the visual designer's approval.

**Technical article hero (898×300).** Build with `node brand-assets/imagery-scifi/scripts/build-prompt.mjs "<the scene>" --article-hero`, generate, and review as above. Mark the whole composition with `scripts/suggest-subject.py` and look at its preview: the box covers the astronaut and what he holds or works with; the ground, and a planet or moon that is the setting behind him, may run off the frame (visual designer, 2026-12-11). Then trim with `python3 scripts/crop-set.py <image> --subject x,y,w,h --sizes 898x300 --no-text --out <folder> --name <slug>`. If the trim fails (the subject touches the edge), generate again. Show the trimmed image only: no contact sheet, no render or `check.py`, since there's no layout.

If the connector isn't connected, stop and ask them to get access to Design Lab (visual designer, 2026-12-11). In one short line, how to connect it: in Claude, Settings > Connectors > Add custom connector, URL `https://qdrant-design-lab.vercel.app/api/mcp`, signed in with your Qdrant Google account; in Codex, an `[mcp_servers.design-lab]` entry with that `url`, then `codex mcp login design-lab`.

## 7. Make, judge, check, then show

Work through this on your own. The person sees only the result.

1. **Explore at the main size.** Build at least two different options at the main size (on the fast path, show only the best one, section 4's fast path). Where the repo leaves a choice open (a pattern whose preset allows both, a layout the guidelines say can go both ways), use it.
2. **Debate them yourself.** Judge each option against the request, the repo's rules and the checks: hierarchy, readability at the smallest size, how well the main visual fits the content. Argue for and against each one, improve the strongest, and pick the best. Don't show the losers, except where the repo says to offer options (a `both` or unset `textMask`, the small display units): then show every option on the contact sheet, with the recommended one marked '(Recommended)' in its label (`sheet.py --label`).
3. **Roll out.** Build every other size from the winner.
4. Build with the repo's CSS and classes, and load `guidelines/layout/size-up.js` at the end of every page: it fits the content inside the margins and sizes the text up when there's room (`primitives/typography/README.md`, "Size up when there's room"; 2026-12-10). Never hard-code a value the repo's tokens or CSS already set, and never size text by hand.
5. **Check.** Render, check and make a contact sheet with the repo's `review/` tools (`render.py`, `check.py`, `sheet.py`, as `review/README.md` says).
6. **Check each render loaded.** `render.py` sometimes takes the screenshot before a large image or a slow pattern finishes. If a render shows a missing image, a blank pattern or a missing font, render it again.
7. **Hard stops.** A render that fails anything `AGENTS.md` or `guidelines/layout/checks.md` calls a hard stop is never shown or delivered. Change it until it passes. If nothing passes, tell the person in one short line what's blocking it and what they could change.
8. Fix every other fail, then look at every render yourself, including what the checker can't judge.
9. **Show.** Always the contact sheet, plus the images attached. Add at most one short line, nothing about what you'd ask or change.
10. **Changes:** apply them, run steps 5 to 8 again, and show only the new visuals as the next round (`_v2`).

## 8. Printed pieces

Stickers and booths don't use this section: go to section 9 or 10. If the person asks for something printed (flyer, brochure, poster, roll-up, business card, print PDF), everything above still applies, plus this. The print rules live in `guidelines/print/`: read it in full before building, and follow it where it adds to or changes the steps above.

1. **The first pop-up** holds the printer's spec, the look (section 3), the copy if it's missing and the QR code's link if the request has a call to action, in as few pop-ups as possible.
2. **The printer's spec first.** Ask for the printer's spec sheet in that pop-up (option: 'I'll attach it in chat'). Take the format, size, bleed, safe area, folds, color profile and file type from it. If they don't have it, follow `guidelines/print/README.md` section 1.
3. **Ghostscript:** if `gs` is missing where you're working, install it yourself if you can. If you can't, ask the person to install it, with the one command for their computer (`brew install ghostscript` on a Mac, `apt install ghostscript` on Linux), and wait. Everything delivered for print is print-ready: no drafts, no RGB stand-ins (visual designer, 2026-12-11); replaces "run it in a cloud session, never ask anyone to install it").
4. **Images:** before generating or placing any image (space imagery or Qbot), check it against the image rules in `guidelines/print/` section 5. If the repo says it's not doable, say so in one line and offer what the repo offers instead. Space imagery on a small print where the image can't reach 300 dpi (A5 and bigger): say a designer can make it, but the tool can't enlarge the image yet, and ask the person to flag the request to the designer (visual designer, 2026-12-11).
5. **Build** the page, then export with `review/print.py`, passing the preset and every value from the printer's spec (`review/README.md`, Print).
6. **Fix** everything `print.py` and `check.py` fail, in the order `guidelines/print/` gives. Anything the repo calls a hard stop is never shown or delivered. Only show options that pass every hard rule.
7. **When the fix needs the person** (cutting copy, printing on two sides), ask once, in one short line, with the options the repo gives.
8. **Show** the proof and attach the files `print.py` made for delivery, as `guidelines/print/` sections 1 and 6 say. One short line, suggesting a designer checks the proof before it goes to the printer.
9. If `print.py` shows a 👀 because a value came from the preset and not the printer's spec, say so in one short line. If it shows a 👀 on fonts, add one short line suggesting the designer confirms the file with the printer.
10. File names: `<slug>_<format>.pdf` and `<slug>_<format>-proof.png`, like `hybrid-search_flyer-a4.pdf`. Two-sided pieces add `-front` and `-back`.

If the repo has no `guidelines/print/` yet, say in one short line that printed pieces aren't available yet, and stop. If the repo marks the format as in progress (large format: roll-ups, banners, posters A2 and bigger), say in one line that it's a test, and follow what the repo says for that format.

## 9. Stickers

Any request for stickers (sticker, die-cut, kiss-cut, a vendor's sticker product) goes straight here. The person files one request and gets the finished sticker back. Sections 2 to 5, 7 and 8 don't apply.

1. **Read only** `guidelines/print/stickers.md`, `guidelines/print/stickers.tokens.json` and the files it links to. Sparse-checkout only those, plus `brand-assets/logo/` and `review/sticker/`. If `stickers.md` isn't on `main` yet, say in one short line that stickers aren't available yet, and stop.
2. **No questions** except where they're printed (Europe or US), and only when neither the request nor the vendor says. Not the main visual, channel, copy, printer's spec or look. Take shape, layout, cut and size from the request or the vendor's product, otherwise the defaults in `stickers.md` section 1.
3. **The image** is Sci-Fi imagery from Design Lab, without asking, built and reviewed as section 6 says, with the sticker settings in `stickers.md` section 2: indigo unless the request names another color, `--aspect` by the shape, and never the word "logo" in the request. For a contour sticker, one element whole and centered on empty dark sky (the astronaut "floating in orbit"); reject options where the frame cuts the subject. For a predefined shape, a full image with calm empty sky at the top or bottom center.
4. **Build** with `review/sticker/sticker.py` (`contour` or `shape`), as `review/README.md`, Stickers, says. For contour stickers, pass the face, visor, hands and light sources as `--avoid`, from your own look at the image.
5. **Check.** If the tool exits with a failed check, never show the sticker. For a shape whose logo can't pass at the strongest mask, generate the image again with calm space for the logo.
6. **Show** the proof (`<name>-proof.png`) and attach the PDFs. One short line: say which color profile was used, and suggest a designer checks the first runs.
7. **File names:** `<slug>_sticker-<shape>_<region>.pdf`, like `kubecon-atlanta_sticker-circle-70mm_US.pdf`.

## 10. Booths

Any request for booth graphics (back wall, counter, cabinet, header, booth banner, hanging sign) goes straight here. Sections 2 to 5, 7 and 8 don't apply, and only `AGENTS.md`'s Never list does (visual designer, 2026-12-09).

1. **Read only** `guidelines/print/booths.md`, `guidelines/print/booths.tokens.json` and the files it links to, and follow `booths.md` step by step. Sparse-checkout only those, plus what they link to (`review/`, `brand-assets/logo/`, the pattern presets).
2. **Run it in Claude's cloud** (Claude Code on the web), as `booths.md` section 1 says. Nothing is saved on the person's computer.
3. **Ask only `booths.md` section 1's questions,** in as few pop-ups as possible: the event, the vendor's spec sheet (required: don't start without it), Europe or US only if the spec names no color profile, how each wall stands and what covers it, the copy and partner logos, and a QR code only if they want one. Not the main visual, channel or color.
4. **Say how long it takes** (`booths.md` section 1, visual designer, 2026-12-15): right after the last question, *"On it. Drafts take about 1 minute per wall; the final print file takes about 3 to 4 minutes per wall after you pick one."* Before the final render, one line again: *"Making the print file now, about 3 to 4 minutes per wall."* This replaces the general 'a few minutes' line for booths. Add the design team warning (step 7) to that first line.
5. **Three draft previews** of each wall in three of the six booth looks, with the guides drawn on them (`booths.md` sections 1 and 3). The person picks one.
6. **The final render** of the picked draft only, with `review/print.py` (`review/README.md`, Booths), then the checks in `booths.md` section 8. A file that fails a hard stop is never delivered.
7. **Deliver** only the final PDF for each piece, with the design team warning from `booths.md` section 1, word for word, every time (visual designer, 2026-12-15): *"⚠️ Before this goes to the vendor, send the proof and the PDF to the design team for a check. Gradients, grain and print color can't be judged on a screen or an office printer."* Never call a booth file ready for the vendor.

## 11. Just a Qbot

A request for Qbot alone, not a creative ('a Qbot waving', 'the curious Qbot', 'Qbot for my slide', 'a Qbot PNG') (visual designer, 2026-12-14). Sections 3 to 5 and 7 don't apply: no main visual, channel, color or copy question, no pattern, no text, no logo.

1. **Read only** `brand-assets/mascot/README.md`, `brand-assets/mascot/3d/README.md` and `brand-assets/mascot/3d/mascot.config.json`. Sparse-checkout `brand-assets/mascot/3d/` only.
2. **The emotion.** Qbot comes in 13 emotions: happy, cheerful, excited, playful, proud, friendly, loving, curious, focused, confused, neutral, sad and angry (`mascot.config.json`, `emotions`). Use the one the request names, or the one its words point to ('celebrating' is excited, 'for a debugging talk' is confused, following `mood_groups.context`). When it names none, ask in one pop-up, 'Which Qbot?', with **Happy (Default)**, **Excited**, **Curious** and **Focused**; the pop-up's own field takes any other emotion. Sad and angry only when the person names them (`mood_groups.on_request_only`).
3. **An approved pose first:** `node brand-assets/mascot/3d/scripts/build-prompt.mjs --approved <emotion>` returns the approved PNG, with nothing generated. 'Helpful' is an approved pose too.
4. **A new pose only when the request asks for one** the approved poses don't have (an action: waving, presenting, at a laptop, holding a trophy): build it with `--pose <preset>` or `--custom "..."`, plus `--emotion` when one is named or asked, then send, review and finish it as section 6, "A new Qbot pose", says.
5. **Deliver** the transparent PNG, named like `qbot-<emotion>.png` or `qbot-<pose>-<emotion>.png`, with one short line: 'Transparent PNG, ready for slides, diagrams or docs.' Never a glow, shadow, background or pattern. If the request also asks for a creative or a background, it's a creative with Qbot as the main visual (section 3), not this section.
