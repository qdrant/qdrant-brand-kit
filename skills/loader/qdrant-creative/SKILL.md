---
name: "qdrant-creative"
description: "Make on-brand Qdrant marketing creatives (social posts, ads, banners, event and speaker announcements, blog heroes, technical article heroes, link previews, deck covers) from the Qdrant brand kit repo (qdrant/qdrant-brand-kit). Also printed pieces (flyers, brochures, posters, roll-ups, business cards, booths, print PDFs, stickers) with print-ready PDFs. Use whenever someone asks for a Qdrant creative, post, ad, banner, cover, event or speaker promo, stickers, or something to print."
---

# Qdrant Creative

This skill is a loader. The full instructions live in the brand kit repo, so they're always current in Claude and Codex alike.

1. Before anything else, clone the repo fresh from GitHub into a temporary folder in your workspace, every chat, so it's always the latest `main`. The repo is public: no GitHub account or connector is needed, and connecting GitHub is optional (visual designer, 2026-12-11).
   `git clone --depth 1 --filter=blob:none --no-checkout --branch main https://github.com/qdrant/qdrant-brand-kit.git <tmp>`, then `git -C <tmp> sparse-checkout set --no-cone '/skills/' '/AGENTS.md'` and `git -C <tmp> checkout main`.
   If that fails, use a plain `git clone --depth 1 --branch main https://github.com/qdrant/qdrant-brand-kit.git <tmp>`.
2. **If both fail, stop.** Never continue from memory, an earlier download or any other copy: only GitHub's `main` is current. The cause is almost always that code here can't reach github.com, which the workspace admin controls. Ask in the pop-up, in one short line: 'I can't reach the Qdrant brand kit on GitHub from here. Ask your Claude admin to allow internet access for code (Codex: network access for this environment).' Options: 'Try again' and 'I need help'. On 'Try again', clone again.
3. Read `<tmp>/skills/qdrant-creative/SKILL.md` in full and follow it exactly, starting at its section 1, reusing this clone (widen the sparse checkout as it says). It replaces this file.
