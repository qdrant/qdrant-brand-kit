---
name: "qdrant-creative"
description: "Make on-brand Qdrant marketing creatives (social posts, ads, banners, event and speaker announcements, blog heroes, link previews, deck covers) from the Qdrant brand kit repo (qdrant/qdrant-brand-kit). Also printed pieces (flyers, brochures, posters, roll-ups, business cards, booths, print PDFs, stickers) with print-ready PDFs. Use whenever someone asks for a Qdrant creative, post, ad, banner, cover, event or speaker promo, stickers, or something to print."
---

# Qdrant Creative (v3)

**Every brand rule lives in the repo, never in this skill.** This skill says where the repo is, what to ask, which files to read, how to use the review tools, and when a creative may be shown. If this skill and the repo ever seem to disagree on how a creative should look, the repo wins.

## How to work with people

The process should feel seamless: they ask, they get visuals.

- **Very short messages, in plain, simple language.** Technical terms are fine when they're the clearest word.
- **No narration.** Don't describe what you're doing or explain your steps, unless the person asks.
- **Stop only for these:**
  1. GitHub isn't connected or can't open the repo (section 0).
  2. The channel or size can't be worked out from the request (section 4).
  3. The main visual: space imagery, Qbot, pattern only, or headshots (section 3). Always asked, unless the request names it.
  4. The color: indigo, or amaranth or teal only if the person picks them (section 3), unless the request names it.
  5. Copy is missing (section 4).
  6. A speaker photo, name or role is missing (section 4).
  7. Printed pieces only, not stickers or booths: the printer's spec and the look (section 3).
  8. Stickers only: where they're printed (Europe or US), when neither the request nor the vendor says (section 9).
  9. Booths only: the questions in `guidelines/print/booths.md` section 1 (section 10).
- **Take everything else from the repo's rules:** tone, pattern, layout, mask and every fix. Don't ask design questions or ask the person to confirm your choices.
- **Where the repo offers options** (small display units, a `both` or unset `textMask`), the person picks: show every option together, with the recommended one marked (section 7).
- **The output is the contact sheet and the images.** At most one short line, like: 'Here's your LinkedIn post.' Don't explain your choices or say what you'd change: the person decides, and asks for changes if they want any.
- **Fix problems quietly.** Only mention a problem if it needs the person.
- **Never mention cost or money.**

**How to ask: in the pop-up, with as few pop-ups as possible.**
- Use your question pop-up tool: `AskUserQuestion` in Claude, `request_user_input` in Codex (or whichever question tool your app has). One pop-up can hold up to 4 questions, and the person answers them one after another, so put every question you can ask now into the same pop-up. Only start a new pop-up for questions that depend on an earlier answer.
- Work out everything you need first. Usually that's:
  - **Pop-up 1:** channel, main visual, copy, color (each only if missing).
  - **Pop-up 2, only if needed:** speakers (if they picked headshots).
- Skip any question the request already answers.
- Give 2 to 4 useful options when you can (for example the channels in section 5, or 'Write it for me' for copy). The pop-up always lets them type their own answer.
- **Photos can't be sent through the pop-up.** For a speaker photo, ask in one short chat line to attach it, and wait.
- If the pop-up isn't available, ask the same questions in one short chat message.

**References give content, not design.** If someone shares a reference creative, take only its content (copy, facts, what it promotes). The design always follows the repo, never the reference.

## 0. GitHub first, before anything else

Do this before anything else: no questions about the creative, no image search, no building.

1. Check that you can read `qdrant/qdrant-brand-kit` by cloning it (section 1). In Claude this goes through the GitHub connector; in Codex, through the git or `gh` sign-in on the machine (or the GitHub account linked to Codex cloud).
2. **If it fails, stop** and ask in the pop-up:
   - Not connected: in Claude, 'To make this, connect GitHub first: Claude settings > Connectors > GitHub, signed in with your Qdrant account.' In Codex, 'To make this, sign in to GitHub first: run `gh auth login` with your Qdrant account (or connect GitHub in Codex cloud settings).' Options: 'Done, it's connected' and 'I need help'.
   - Connected but access refused: 'Your GitHub account can't open qdrant/qdrant-brand-kit. Ask a Qdrant GitHub admin for read access.' Options: 'Done, I have access' and 'I need help'.
3. Don't do anything else until it works: no workaround, no other source, nothing from memory. When they answer 'Done', check again.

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
- Channel names: `linkedin-post`, `linkedin-ad`, `linkedin-banner`, `google-responsive`, `google-banner`, `square`, `story`, `blog-hero`, `article-hero`, `link-preview`, `deck`. For any other channel, a short lowercase name.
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

**Always ask, in the first pop-up,** unless the request names the visual itself (astronaut or space image, Qbot or mascot, a pattern, speaker photos). Words about tone or mood (fun, playful, serious, bold) never answer it: ask anyway, and don't decide it from the content or the channel (visual designer, 2026-12-11). Ask: 'Which main visual?' with these options:
- **Space imagery** (a new astronaut image)
- **Qbot** (the mascot)
- **Pattern only** (a plain, simple visual)
- **Headshots** (speaker announcements)

Put the recommended option first, marked '(Recommended)', as `guidelines/README.md` section 1 says. If they pick headshots, ask for the speakers (section 4). If they pick astronaut imagery, generate a new image (section 6).

**The color, in the same pop-up:** 'Which color?' with **Indigo (Recommended)**, **Amaranth** (for pieces that need to grab a lot of attention) and **Teal**. Skip it when the request names a color. Never pick amaranth or teal on your own: use them only when the person picks them (`guidelines/README.md` section 3; design lead, 2026-12-09). The color sets the pattern colorway and the space image's flare color (`--color`).

**Technical article hero: no question.** For a technical article hero (898×300), don't ask the main visual or for copy. It's a new space image alone, no text, logo, pattern or Qbot (`guidelines/README.md` section 1). Read the article only to choose the scene, then follow section 6, "Technical article hero". Something else only when the person asks for it.

**Printed pieces: a different question.** Don't ask the four-option question above. Ask the look question from `guidelines/print/README.md` section 3, with its options and recommendation, in the first pop-up, together with the printer's spec.

## 4. Ask only what you can't decide

Of the questions in `guidelines/README.md` section 1, answer everything you can yourself from the request and the repo. Ask only these, only if missing, grouped into as few pop-ups as possible (up to 4 questions each):

- **Channel or size**, only if the request gives no clue. Offer the likeliest channels from section 5.
- **Copy:** one question for all of it: 'What's the copy? Title, body, date, time, place, button text, whatever applies.' Options: 'I'll paste it in chat' and 'Write it for me'. If they paste it, wait for it. Never invent copy. If they pick 'Write it for me', write it with the writing-style and qdrant-messaging skills.
- **When copy doesn't fit**, follow the fit order in `guidelines/README.md` section 11. If you wrote the copy, shorten it yourself; never cut the person's copy without asking.
- **Speakers:** name and role for each speaker in the pop-up, together; the photos as attachments in chat. Never use a placeholder.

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
| Story | 1080×1920 |
| Blog hero | 916×458 |
| Technical article hero | 898×300 (image only, section 6) |
| Link preview | 1200×630 (qdrant.tech's og:image size) |
| Slide deck | 1920×1080 |

For any other channel, look up the size online, preferring the platform's own spec page.

## 6. A new image

Use the **Qdrant Design Lab connector** (an MCP server: a connector in Claude, an `[mcp_servers]` entry in Codex's `config.toml`) for new imagery only (astronaut or space-themed images, new Qbot poses). It never makes the whole creative. Never mention cost or money to the person.

**Don't interrupt the person for Design Lab.** Asking for a creative is the person's go-ahead for the image it needs. Don't ask before `generate_images`, `get_images` or downloading files. Only ask when it's critical:
- the creative needs **more than one** new image (two different scenes, not one scene in several sizes): ask once, in the pop-up, saying how many;
- a run fails twice: say so in one line.

**Keep Design Lab behind the scenes.** Its images are only material for the creative. Don't show Design Lab's messages or the raw generated images. The person sees only the finished creative.

**Astronaut imagery: always new, as `AGENTS.md` says.** Never reuse an earlier image for astronauts, and never ask whether to reuse or generate: just generate.

**Qbot: the approved poses first.** Use the 14 approved poses in `brand-assets/mascot/3d/references/` (free, already approved). Generate a new pose only when the person asks for one that isn't there.

**Start early.** As soon as you know the creative needs a new image (usually right after the main visual is answered), build the request and call `generate_images`. It takes about 30 seconds.

1. **Astronaut or space-themed imagery:** generate a new image for every creative that uses it. **A set of sizes with text on them** (title, button, copy) gets **one** square image for the whole set, never one per size: build it with `--for-text` and crop it to every size with `scripts/crop-set.py`, following `brand-assets/imagery-scifi/for-text.md` step by step (visual designer, 2026-12-10). Get the copy before generating: the image is made for the longest one.
2. **A new Qbot pose:** only when the person asks for a pose the approved ones don't have.
3. **Astronaut or space imagery: build the request first** with `node brand-assets/imagery-scifi/scripts/build-prompt.mjs "<the scene>"` (add `--for-text` for a set with text). Indigo, unless the person picked amaranth or teal (`--color`). It prints the request on stdout and notes for you (the seed, warnings) on stderr; keep the seed. If it refuses the request, tell the person its reason in one short line and offer what it suggests.
4. **`generate_images`:** send the builder's request (its stdout) **unchanged** as `request` (`brand-assets/imagery-scifi/design-lab.md`). Design Lab returns one image as a `file_url` link that expires in an hour: download it right away. For another take, call `generate_images` again. If the call times out or the links expire, call `get_images` with the `job_id`.
5. Review the image with `brand-assets/imagery-scifi/review.md` and its `scripts/check-image.py`, against the repo's image rules (`brand-assets/imagery-scifi/`, `brand-assets/imagery/` and `guidelines/README.md` section 5). Regenerate hard stops up to 2 times.

**A new Qbot pose** (only when the person asks for one the approved poses don't have; `brand-assets/mascot/3d/README.md`):
1. Build the request with `node brand-assets/mascot/3d/scripts/build-prompt.mjs --pose <preset>` (one of its 12 presets, optional `--emotion`) or `--custom "<the pose in the person's words>"`. If it refuses, tell the person why in one short line.
2. Send it to `generate_images` **unchanged**. It comes back as a transparent 2:3 PNG.
3. Review it with `python3 brand-assets/mascot/3d/scripts/check-image.py <png>` (a fail means generate again, up to 2 times), then by eye with `brand-assets/mascot/3d/prompts/review.txt`.
4. Trim and pad it with `node brand-assets/mascot/3d/scripts/finish.mjs <png> --out <final.png>`, then place it like any pose (`guidelines/README.md` section 6), with `.qd-mascot` and never a glow or shadow. It goes into the pose library only with the visual designer's approval.

**Technical article hero (898×300).** Build with `node brand-assets/imagery-scifi/scripts/build-prompt.mjs "<the scene>" --article-hero`, generate, and review as above. Mark the whole composition with `scripts/suggest-subject.py`, then trim with `python3 scripts/crop-set.py <image> --subject x,y,w,h --sizes 898x300 --no-text --out <folder> --name <slug>`. If the trim fails (the subject touches the edge), generate again. Show the trimmed image only: no contact sheet, no render or `check.py`, since there's no layout.

If the connector isn't connected, say in one short line how to connect it: in Claude, Settings > Connectors > Add custom connector, URL `https://qdrant-design-lab.vercel.app/api/mcp`, signed in with your Qdrant Google account; in Codex, an `[mcp_servers.design-lab]` entry with that `url`, then `codex mcp login design-lab`.

## 7. Make, judge, check, then show

Work through this on your own. The person sees only the result.

1. **Explore at the main size.** Build at least two different options at the main size. Where the repo leaves a choice open (a pattern whose preset allows both, a layout the guidelines say can go both ways), use it.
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

1. **The first pop-up** holds the printer's spec, the look (section 3) and the copy if it's missing, in as few pop-ups as possible.
2. **The printer's spec first.** Ask for the printer's spec sheet in that pop-up (option: 'I'll attach it in chat'). Take the format, size, bleed, safe area, folds, color profile and file type from it. If they don't have it, follow `guidelines/print/README.md` section 1.
3. **Ghostscript:** if `gs` is missing where you're working, run the export in a cloud session (Claude Code on the web or a Codex cloud task). Never ask anyone to install it on their computer.
4. **Images:** before generating or placing any image (space imagery or Qbot), check it against the image rules in `guidelines/print/` section 5. If the repo says it's not doable, say so in one line and offer what the repo offers instead.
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
4. **Three draft previews** of each wall in three of the six booth looks, with the guides drawn on them (`booths.md` sections 1 and 3). The person picks one.
5. **The final render** of the picked draft only, with `review/print.py` (`review/README.md`, Booths), then the checks in `booths.md` section 8. A file that fails a hard stop is never delivered.
6. **Deliver** only the final PDF for each piece, with one short line. For the first five booths, or a new vendor, or a 👀 in the checks, ask the person to have a designer check the proof before it goes to the vendor (`booths.md` section 1).
