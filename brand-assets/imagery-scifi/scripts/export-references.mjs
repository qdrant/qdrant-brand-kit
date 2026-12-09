// Exports every reference in scifi.config.json from Figma into references/, in high quality:
// each board frame rendered as a lossless PNG at its full size (scale 1), with the crops and
// Figma color edits exactly as approved on the boards.
// Needs a Figma personal access token with file read access:
//   FIGMA_TOKEN=xxx node scripts/export-references.mjs            # all references
//   FIGMA_TOKEN=xxx node scripts/export-references.mjs IND-02     # only some
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { allRefs } from "./refs.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(path.join(ROOT, "scifi.config.json"), "utf8"));
const token = process.env.FIGMA_TOKEN;
if (!token) throw new Error("Set FIGMA_TOKEN");

const only = new Set(process.argv.slice(2));
const refs = allRefs(config).filter((r) => only.size === 0 || only.has(r.id));
const { scale, format } = config.references_export;

// GET /v1/images/:key?ids=...&scale=1&format=png returns { images: { <nodeId>: <url> } }
const ids = refs.map((r) => r.figma_node).join(",");
const res = await fetch(
  `https://api.figma.com/v1/images/${config.figma.file_key}?ids=${encodeURIComponent(ids)}&scale=${scale}&format=${format}`,
  { headers: { "X-Figma-Token": token } }
);
if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`);
const { images } = await res.json();

for (const r of refs) {
  const url = images[r.figma_node];
  if (!url) { console.warn(`No render for ${r.id} (${r.figma_node})`); continue; }
  const img = await fetch(url);
  if (!img.ok) { console.warn(`Download failed for ${r.id}: ${img.status}`); continue; }
  mkdirSync(path.join(ROOT, path.dirname(r.path)), { recursive: true });
  writeFileSync(path.join(ROOT, r.path), Buffer.from(await img.arrayBuffer()));
  console.log(`saved ${r.path}`);
}
