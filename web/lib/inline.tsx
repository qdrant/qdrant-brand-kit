import * as React from "react"

// Text with `code`, **bold** and [links](href) marked, as the content files keep it: code in mono on the muted fill,
// bold in the text color, a link as a text link (web-link), always underlined since it sits in running text (design
// lead, 2026-12-03), code inside it in the link's color. For any content text that may hold them (a post's excerpt and prose, a feature row's text, a
// changelog entry's highlights). A link's text and bold text may hold the other marks ("[`turbo16`](...)", "**see [the
// docs](...)**"), and a link's text may hold brackets. A link off the site opens in a new tab.
export function Inline({ text }: { text: string }) {
  return <>{parse(text)}</>
}

function parse(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let plain = ""
  let i = 0
  const flush = () => {
    if (plain) out.push(plain)
    plain = ""
  }
  while (i < text.length) {
    const ch = text[i]
    if (ch === "`") {
      const end = text.indexOf("`", i + 1)
      if (end > i + 1) {
        flush()
        out.push(
          <code
            key={out.length}
            className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground"
          >
            {text.slice(i + 1, end)}
          </code>
        )
        i = end + 1
        continue
      }
    }
    if (text.startsWith("**", i)) {
      const end = text.indexOf("**", i + 2)
      if (end > i + 2) {
        flush()
        out.push(
          <strong key={out.length} className="font-semibold text-foreground">
            {parse(text.slice(i + 2, end))}
          </strong>
        )
        i = end + 2
        continue
      }
    }
    if (ch === "[") {
      const link = matchLink(text, i)
      if (link) {
        flush()
        const external = /^https?:\/\//.test(link.href)
        out.push(
          <a
            key={out.length}
            href={link.href}
            className="web-link underline underline-offset-4 [&_code]:text-inherit"
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {parse(link.label)}
          </a>
        )
        i = link.end
        continue
      }
    }
    plain += ch
    i++
  }
  flush()
  return out
}

// "[label](href)" from `start`: the label's brackets balanced (code spans skipped), the href with no space and its
// parentheses balanced, so ".../Foo_(bar)" stays whole.
function matchLink(text: string, start: number) {
  let depth = 0
  let i = start
  for (; i < text.length; i++) {
    const ch = text[i]
    if (ch === "`") {
      const end = text.indexOf("`", i + 1)
      if (end < 0) return null
      i = end
    } else if (ch === "[") depth++
    else if (ch === "]" && --depth === 0) break
  }
  if (depth !== 0 || text[i + 1] !== "(") return null
  let open = 0
  let j = i + 2
  for (; j < text.length; j++) {
    const ch = text[j]!
    if (/\s/.test(ch)) return null
    if (ch === "(") open++
    else if (ch === ")" && open-- === 0) break
  }
  const href = text.slice(i + 2, j)
  if (j >= text.length || !href) return null
  return { label: text.slice(start + 1, i), href, end: j + 1 }
}
