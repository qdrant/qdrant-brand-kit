import { BrandMark } from "@qdrant/diagrams/brandmark"
import { brands, type BrandName } from "@qdrant/diagrams/kit"

// The brandmarks diagrams put before a tool's name, by group, each with the labels that call it up and its source
// (diagrams/kit/brands.ts, built by diagrams/brands.mjs). One color: the text's; Qdrant's in amaranth.
export function BrandCollection() {
  const groups = new Map<string, BrandName[]>()
  for (const key of Object.keys(brands) as BrandName[]) {
    const g = brands[key].group
    groups.set(g, [...(groups.get(g) ?? []), key])
  }
  return (
    <div className="flex flex-col gap-8">
      {[...groups].map(([group, keys]) => (
        <section key={group} className="flex flex-col gap-3">
          <h3 className="font-mono text-xs text-muted-foreground uppercase">
            {group} · {keys.length}
          </h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2">
            {keys.map((key) => (
              <li
                key={key}
                title={`${brands[key].aliases.join(", ")} · ${brands[key].source}`}
                className="flex items-center gap-3 rounded-md border px-3 py-2"
              >
                <span className="flex size-5 shrink-0 items-center justify-center">
                  <BrandMark
                    name={key}
                    size={20}
                    className={
                      key === "qdrant"
                        ? "text-(--qd-color-amaranth-500)"
                        : "text-foreground"
                    }
                  />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm">{brands[key].title}</span>
                  <span className="truncate font-mono text-[11px] text-muted-foreground uppercase">
                    {brands[key].aliases.join(" · ")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
