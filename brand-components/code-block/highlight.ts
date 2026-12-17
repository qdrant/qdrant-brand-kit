// Syntax colors for code in creatives (visual designer, 2026-12-17): the website's own tokenizer (web/lib/code.tsx),
// so code in a post is colored exactly as on qdrant.tech. Built into highlight.js by build.mjs; load that file after
// the code, with a plain <script>. It colors every .qd-code-block with data-lang (python, typescript, rust, go, java,
// csharp, json, shell, http, or a file name like search.py), line by line, and leaves a block without one plain.
// The colors are set in code-block.css (.qd-code-tok--*). Re-run it after changing the code: window.qdHighlight().
import { languageOf, tokenize } from "../../web/lib/code"

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

export function highlight(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".qd-code-block[data-lang]").forEach((block) => {
    const language = languageOf(block.dataset.lang)
    if (language === "text") return
    const lines = [...block.querySelectorAll<HTMLElement>(".qd-code-block__line")]
    if (!lines.length) return
    // The whole excerpt at once, so a string or comment over several lines keeps its color, then split by line.
    const tokens = tokenize(lines.map((l) => l.textContent ?? "").join("\n"), language)
    const html: string[] = [""]
    for (const t of tokens) {
      // The property role keeps the text color, as on the website: no class.
      const cls = t.role && t.role !== "property" ? `qd-code-tok qd-code-tok--${t.role}` : ""
      t.text.split("\n").forEach((part, i) => {
        if (i > 0) html.push("")
        if (part) html[html.length - 1] += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part)
      })
    }
    // One inner span per line, so a numbered line (a grid) keeps its code as one piece.
    lines.forEach((line, i) => (line.innerHTML = `<span>${html[i] || " "}</span>`))
  })
}

;(window as unknown as { qdHighlight: typeof highlight }).qdHighlight = highlight
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => highlight())
else highlight()
