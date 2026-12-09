// JSON in the Web UI's colors, as its payload shows them (design lead, 2026-12-03): keys in red, strings in blue,
// braces and brackets in yellow (the palette's orange), numbers in green and true, false and null in indigo. The 400
// steps on dark and the 700 steps on light, so every color passes AA on the panel: keys at 7.2:1 on dark (the
// reference's red, about our 500, reaches only 5.4:1) and 6.5:1 on light. A small colorer for the payloads the
// screens show, not a parser.

const role = {
  key: "text-(--qd-color-red-400) light:text-(--qd-color-red-700)",
  string: "text-(--qd-color-blue-400) light:text-(--qd-color-blue-700)",
  number: "text-(--qd-color-green-400) light:text-(--qd-color-green-700)",
  constant: "text-(--qd-color-indigo-400) light:text-(--qd-color-indigo-700)",
  bracket: "text-(--qd-color-orange-400) light:text-(--qd-color-orange-700)",
}

export function Json({ value }: { value: unknown }) {
  const text = JSON.stringify(value, null, 2)
  const parts = text.split(
    /("(?:[^"\\]|\\.)*"(?=\s*:)|"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?|\btrue\b|\bfalse\b|\bnull\b|[{}[\]])/g
  )
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null
        // A key is a string followed by its colon, which stays in the text color.
        const isKey = part.startsWith('"') && /^\s*:/.test(parts[i + 1] ?? "")
        const cls = isKey
          ? role.key
          : part.startsWith('"')
            ? role.string
            : /^-?\d/.test(part)
              ? role.number
              : /^(true|false|null)$/.test(part)
                ? role.constant
                : /^[{}[\]]$/.test(part)
                  ? role.bracket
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
