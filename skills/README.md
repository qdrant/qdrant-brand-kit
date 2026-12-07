# Skills

The source of truth for the Qdrant agent skills, shared by Claude and Codex.

- `qdrant-creative/SKILL.md`: the full creative skill. Edit it here only.

Claude (claude.ai org skill) and Codex (`~/.agents/skills/qdrant-creative/`) each install a short loader skill once. The loader clones this repo's `main` at the start of every chat and follows `qdrant-creative/SKILL.md`, so a change merged here reaches both apps in their next chat, with no re-upload.

The loader is in `loader/qdrant-creative/SKILL.md`. Change it only if the repo URL or this file's path changes, then upload it again in claude.ai and copy it again for Codex.
