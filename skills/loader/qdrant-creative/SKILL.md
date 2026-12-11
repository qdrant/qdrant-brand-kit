---
name: "qdrant-creative"
description: "Make on-brand Qdrant marketing creatives (social posts, ads, banners, event and speaker announcements, blog heroes, technical article heroes, link previews, deck covers) from the Qdrant brand kit repo (qdrant/qdrant-brand-kit). Also printed pieces (flyers, brochures, posters, roll-ups, business cards, booths, print PDFs, stickers) with print-ready PDFs. Use whenever someone asks for a Qdrant creative, post, ad, banner, cover, event or speaker promo, stickers, or something to print."
---

# Qdrant Creative

This skill is a loader. The full instructions live in the brand kit repo, so they're always current in Claude and Codex alike.

1. Before anything else, clone the repo fresh into a temporary folder in your workspace:
   `git clone --depth 1 --filter=blob:none --no-checkout --branch main https://github.com/qdrant/qdrant-brand-kit.git <tmp>`, then `git -C <tmp> sparse-checkout set --no-cone '/skills/' '/AGENTS.md'` and `git -C <tmp> checkout main`.
   If that fails, use a plain `git clone --depth 1 --branch main https://github.com/qdrant/qdrant-brand-kit.git <tmp>`.
2. **If the clone fails, stop** and tell the person in one short line:
   - In Claude: 'To make this, connect GitHub first: Claude settings > Connectors > GitHub, signed in with your Qdrant account.'
   - In Codex: 'To make this, sign in to GitHub first: run `gh auth login` with your Qdrant account.'
   - If GitHub is connected but access is refused: 'Your GitHub account can't open qdrant/qdrant-brand-kit. Ask a Qdrant GitHub admin for read access.'
   Don't continue from memory or any other source.
3. Read `<tmp>/skills/qdrant-creative/SKILL.md` in full and follow it exactly, starting at its section 1, reusing this clone (widen the sparse checkout as it says). It replaces this file.
