# Design system sync

Keeps the **Qdrant Design System** artifact on claude.ai in step with this repo. That artifact is what Claude reads when anyone at Qdrant makes a Design canvas (posts, ads, landing pages, screens), Slides, a Data dashboard or a Motion piece in Claude. This repo is its only source: the artifact is read-only (`"editing": "code"`), and every change goes through here.

## What it builds

`sync.mjs` reads the repo and writes the artifact's files to `design-system-sync/out/project/`:

| Artifact file | From |
| --- | --- |
| `tokens.json`, `tokens.css` | `primitives/*/*.css` and `design-system/styles/globals.css`, both themes, with the `.tokens.json` descriptions as usage notes |
| `README.md` | `intro.md` (this folder) and the section index |
| `01-…md` to `13-…md` | Repo documents, word for word, links pointed at GitHub. `web/guidelines.ts` is turned into Markdown |
| `components/Patterns/` | The pattern engine, presets and tokens from `brand-assets/patterns/`, with a live preview |
| `components/CreativeButton/`, `CodeBlock/`, `HeadshotCard/`, `HeadshotCircle/`, `PartnerLockup/` | `brand-components/`: README word for word, CSS bundled from the repo, a preview from `previews/` |
| Logos, Qbot, Qbot 2D (uploads) | `brand-assets/logo/`, `brand-assets/mascot/3d/references/`, `brand-assets/mascot/2d/references/`. Listed in `out/sync.json` with their hashes |

It leaves alone what it doesn't own: the cover, the static UI component cards (`components/Alert/` … `Textarea/`, `bundle.css`) and the static font cuts.

Left out on purpose: generated imagery (Design Lab and the `qdrant-creative` skill), print (`guidelines/print/`, the `qdrant-creative` skill), the booth looks, repo tooling (`review/`, the studio) and the web and product page code.

## Running a sync

After a merge to `main` that touches anything above:

1. In Claude (Cowork or Claude Code), with this repo checked out, say: **"Sync the Qdrant Design System from the brand kit."**
2. Claude runs `node --experimental-strip-types design-system-sync/sync.mjs`, compares `out/` with the artifact, uploads changed assets, publishes the changed files, removes files the generator owns that are gone, and writes the index last with `lastChange` set to the commit.

Running the script alone is safe: it only writes `out/` (ignored by git).

## Changing what syncs

- **A rule, a token or an asset:** change it where it lives in the repo, then sync. Never edit the artifact.
- **The intro or a preview:** edit `intro.md` or `previews/*.html` here, then sync.
- **A new section or component:** add it to `SECTIONS` or `COMPONENTS` in `sync.mjs`.
