// Runs tests/examples.json through the Qbot builder: approved poses, built requests and refusals.
// Run before changing the config or the builder.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { buildRequest, approvedPose } from "./build-prompt.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ex = JSON.parse(readFileSync(path.join(ROOT, "tests/examples.json"), "utf8"));
let pass = 0, total = 0;
const check = (label, ok, why) => { total++; if (ok) pass++; else console.log(`FAIL ${label}: ${why}`); };

for (const a of ex.approved) {
  const out = approvedPose(a.name);
  check(`approved ${a.name}`, out.approved && out.path === a.expect_path, JSON.stringify(out));
}
for (const b of ex.built) {
  const label = JSON.stringify(b.args);
  try {
    const out = buildRequest(b.args);
    const ids = out.references.map((r) => r.id);
    const missing = b.expect_prompt.filter((t) => !out.prompt.includes(t));
    const s = out.settings;
    const ok = JSON.stringify(ids) === JSON.stringify(b.expect_refs) && !missing.length && out.style === "mascot" && s.background === "transparent" && s.n === 1;
    check(label, ok, `refs ${ids.join(", ")}; missing ${missing.join(" | ")}`);
  } catch (err) { check(label, false, err.message); }
}
for (const r of ex.refused) {
  const label = JSON.stringify(r.args);
  try { buildRequest(r.args); check(label, false, "built, expected a refusal"); }
  catch (err) { check(label, err.message.startsWith(r.expect_error), err.message); }
}
console.log(`${pass}/${total} pass`);
process.exit(pass === total ? 0 : 1);
