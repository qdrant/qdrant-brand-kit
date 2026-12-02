// JSON in the products' colors: keys in cyan and strings in orange, numbers in green and true, false and null in
// indigo, the roles of the website's code colors (web/lib/code.tsx) at 300 on dark and 700 on light. A small
// colorer for the payloads the screens show, not a parser.

const role = {
  key: "text-(--qd-color-cyan-300) light:text-(--qd-color-cyan-700)",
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
        if (/^".*"\s*:$/s.test(part)) {
          const colon = part.lastIndexOf(":")
          return (
            <span key={i}>
              <span className={role.key}>{part.slice(0, colon)}</span>
              {part.slice(colon)}
            </span>
          )
        }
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
