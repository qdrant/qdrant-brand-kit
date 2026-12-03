import { cn } from "@qdrant/design-system/lib/utils"

import { Code, languageOf, type CodeLanguage } from "./code"
import { CopyButton } from "./copy-button"

// A code sample in a window frame: a title bar with the file or language, then the code in mono, in the website's
// syntax colors (lib/code.tsx). The language comes from `language` or the title's file name. A copy button sits at
// the title bar's right, or in the code's top-right corner without a title (design lead, 2026-12-02).
export function CodePanel({ title, code, language, className }: { title?: string; code: string; language?: CodeLanguage; className?: string }) {
  return (
    <figure className={cn("relative overflow-hidden rounded-xl border border-border bg-card text-left", className)}>
      {title && (
        <figcaption className="flex items-center gap-2 border-b border-(--web-line) px-4 py-2.5 font-mono text-xs text-muted-foreground">
          <span className="flex gap-1.5" aria-hidden>
            <span className="web-window-dot size-2.5 rounded-full" />
            <span className="web-window-dot size-2.5 rounded-full" />
            <span className="web-window-dot size-2.5 rounded-full" />
          </span>
          <span className="ml-2">{title}</span>
          <CopyButton text={code} label="Copy code" className="-my-1.5 -mr-2 ml-auto" />
        </figcaption>
      )}
      {!title && <CopyButton text={code} label="Copy code" className="absolute top-2 right-2" />}
      {/* Without a title the copy button sits in the corner, so the code keeps clear of it. */}
      <pre className={cn("web-code p-5 font-mono text-[13px] leading-relaxed text-foreground", !title && "pr-12")}>
        <Code code={code} language={language ?? languageOf(title)} block />
      </pre>
    </figure>
  )
}

// The search from Qdrant's quickstart (qdrant.tech/documentation/quickstart), for heroes and code sections.
export const quickstartQuery = `from qdrant_client import QdrantClient

client = QdrantClient(url="http://localhost:6333")

search_result = client.query_points(
    collection_name="test_collection",
    query=[0.2, 0.1, 0.9, 0.7],
    with_payload=False,
    limit=3,
).points`
