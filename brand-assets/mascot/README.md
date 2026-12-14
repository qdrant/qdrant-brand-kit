# Mascot

Qbot, the Qdrant mascot. Two styles, each a handoff package with its own README.

| Style | Folder | What it is |
| --- | --- | --- |
| 3D | [`3d/`](3d/) | The main mascot, used most often. 14 approved poses, prompt pack and scripts. Shared with the head of Growth & DevRel on 2026-10-21, updated to the 2026-10-23 routing decisions. |
| 2D | [`2d/`](2d/) | The cartoon Qbot as a second style. 5 approved poses, 2D-only references so it never drifts toward 3D. Shared with the head of Growth & DevRel on 2026-10-29. Start with `2d/docs/brief-2d.md`. |

## Shared rules

- **Transparent PNG only.** One generation per new pose. Approved poses are free to download.
- **Must: Qbot is always the transparent PNG** (visual designer, 2026-12-14): an approved pose, or a new pose made with the mascot's prompt pack, placed as its own layer. Never put Qbot into an AI-generated image or scene (a space image, a realistic environment, a background generated around it), and never ask an image tool to draw Qbot somewhere.
- **Anywhere a transparent PNG fits** (visual designer, 2026-12-14): creatives on a pattern or a plain background, decks and presentations, diagrams, docs. The approved poses and new poses alike.
- **Just the PNG, when that's all that's asked** (visual designer, 2026-12-14): the agent sends the transparent PNG alone, with no pattern, text or logo. Qbot comes in 13 emotions (`3d/mascot.config.json`, `emotions`); happy is the default, sad and angry only when named. An approved pose first, a new pose only when the request asks for an action the approved ones don't have ([`skills/qdrant-creative/SKILL.md`](../../skills/qdrant-creative/SKILL.md), section 11).
- **Never mix styles.** 3D generations use 3D references only, 2D generations use 2D references only.

## Notes

- The Design Lab tool makes new 3D poses only (visual designer, 2026-12-10); the 2D style isn't in it. See `3d/README.md`.
- **No glow or drop shadow on Qbot, ever** (visual designer, 2026-12-10).
- `3d/tool/` keeps the old Design Lab app's mascot files for reference.
- Unlike the other primitives, the mascot needs images: `references/` are model inputs. `previews/` and `samples/` are only for checking the look.
