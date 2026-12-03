// JSON in the products' colors: keys in the text color (cyan until 2026-12-03, when it left the palette),
// strings in orange, numbers in green and true, false and null in indigo, the roles of the website's code colors
// (web/lib/code.tsx) at 300 on dark and 700 on light. A small colorer for the payloads the screens show, not a
// parser.

const role = {
  string: "text-(--qd-color-orange-300) light:text-(--qd-color-orange-700)",
  number: "text-(--qd-color-green-300) light:text-(--qd-color-green-700)",
  constant: "text-(--qd-color-indigo-300) light:text-(--qd-color-indigo-700)",
}

export function Json({ value }: { value: unknown }) {
  const text = JSON.stringify(value, null, 2)
  const parts = text.split(
    /("(?:[^"\\]|\\.)*"\s*:|"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?|\btrue\b|\bfalse\b|\bnull\b)/g
  )
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null
        // A key keeps the text color.
        if (/^".*"\s*:$/s.test(part)) return <span key={i}>{part}</span>
        const cls = part.startsWith('"')
          ? role.string
          : /^-?\d/.test(part)
            ? role.number
            : /^(true|false|null)$/.test(part)
              ? role.constant
              : undefined
        return cls ? (
          <span key={i} className={cls}>
            {part}
          </span>
        ) : (
          part
        )
      })}
    </>
  )
}
