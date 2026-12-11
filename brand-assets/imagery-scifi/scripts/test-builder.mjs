// Checks the builder against tests/examples.json: built requests keep their references,
// colors and prompts; refused requests are refused for the right reason.
//   node scripts/test-builder.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { buildRequest } from "./build-prompt.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ex = JSON.parse(readFileSync(path.join(ROOT, "tests/examples.json"), "utf8"));
let fail = 0;
const ok = (good, label, why = "") => { console.log(`${good ? "pass" : "FAIL"}  ${label}${good ? "" : `\n      ${why}`}`); if (!good) fail++; };

for (const b of ex.built) {
  try {
    const o = buildRequest(b.request, { color: b.color, seed: b.seed, forText: b.for_text, articleHero: b.article_hero });
    const refs = o.references.map((r) => r.id).join(" ");
    ok(refs === b.expect_refs.join(" ") && o.color === (b.color ?? "indigo") && o.prompt === b.expect_prompt, `built    ${b.request}`, `refs ${refs}, color ${o.color}`);
  } catch (e) { ok(false, `built    ${b.request}`, e.message); }
}
for (const r of ex.refused) {
  try { buildRequest(r.request, { seed: 0 }); ok(false, `refused  ${r.request}`, "was built"); }
  catch (e) { ok(e.message.startsWith(r.expect_error), `refused  ${r.request}`, e.message.slice(0, 120)); }
}
console.log(`\n${ex.built.length + ex.refused.length - fail}/${ex.built.length + ex.refused.length} pass`);
process.exit(fail ? 1 : 0);
