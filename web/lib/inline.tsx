import * as React from "react"

// Text with `code`, **bold** and [links](href) marked, as the content files keep it: code in mono on the muted fill,
// bold in the text color, a link as an underlined text link (web-link), as links in running text are. For any content text that may hold them (a post's excerpt
// and prose, a feature row's text, a changelog entry's highlights).
export function Inline({ text }: { text: string }) {
  const parts = text
    .split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g)
    .filter(Boolean)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`")) {
          return (
            <code
              key={i}
              className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground"
            >
              {part.slice(1, -1)}
            </code>
          )
        }
        if (part.startsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          )
        }
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
        if (link) {
          return (
            <a key={i} href={link[2]} className="web-link underline underline-offset-4">
              {link[1]}
            </a>
          )
        }
        return <React.Fragment key={i}>{part}</React.Fragment>
      })}
    </>
  )
}
