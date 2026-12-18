// Builds the Qdrant Design System artifact's files (the Design System type on claude.ai) from this repo,
// so the two stay in step. The repo is the source: the artifact is read-only ("editing": "code") and is
// refreshed by running this script and publishing what it writes. See design-system-sync/README.md.
//
//   node --experimental-strip-types design-system-sync/sync.mjs [--out <dir>]
//
// (Node 23.6+ needs no flag; it's only there to read web/guidelines.ts.) No dependencies.
// Writes <out>/project/... (the artifact's files) and <out>/sync.json (what to upload, the commit, the file list).
// It never writes inside the repo outside <out>, and never touches the artifact itself.

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync, copyFileSync } from "node:fs";
import { dirname, join, relative, posix, extname, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const args = process.argv.slice(2);
const OUT = args.includes("--out") ? args[args.indexOf("--out") + 1] : join(HERE, "out");
const P = join(OUT, "project");
const REPO = "qdrant/qdrant-brand-kit";
const TITLE = "Qdrant Design System";

const read = (rel) => readFileSync(join(ROOT, rel), "utf8");
const readJson = (rel) => JSON.parse(read(rel));
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const written = [];
function write(rel, content) {
  const file = join(P, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  written.push(rel);
}
function copy(fromRel, toRel) {
  const file = join(P, toRel);
  mkdirSync(dirname(file), { recursive: true });
  copyFileSync(join(ROOT, fromRel), file);
  written.push(toRel);
}
const git = (cmd) => { try { return execSync(`git ${cmd}`, { cwd: ROOT, encoding: "utf8" }).trim(); } catch { return ""; } };
const SHA = git("rev-parse --short HEAD") || "unknown";
const BRANCH = git("rev-parse --abbrev-ref HEAD") || "main";
const TODAY = new Date().toISOString().slice(0, 10);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(P, { recursive: true });

// ---------------------------------------------------------------------------------------------------------
// 1. CSS variables, per theme
// ---------------------------------------------------------------------------------------------------------

// Reads `--name: value;` declarations from top-level rule blocks, with the comment on the line or just above.
// Skips @theme, @media and other at-rules (Tailwind's layer, not the tokens).
function cssBlocks(text) {
  const blocks = [];
  let i = 0, depth = 0, start = 0, sel = "", skipDepth = -1;
  const src = text;
  let buf = "";
  for (i = 0; i < src.length; i++) {
    const ch = src[i];
    if (src.startsWith("/*", i)) { const end = src.indexOf("*/", i + 2); buf += src.slice(i, end + 2); i = end + 1; continue; }
    if (ch === "{") {
      if (depth === 0) { sel = buf.replace(/\/\*[\s\S]*?\*\//g, "").trim(); start = i + 1; if (sel.startsWith("@")) skipDepth = 0; }
      depth++; buf = ""; continue;
    }
    if (ch === "}") {
      depth--;
      if (depth === 0) { if (skipDepth !== 0) blocks.push({ sel, body: src.slice(start, i) }); skipDepth = -1; }
      buf = ""; continue;
    }
    if (ch === ";" && depth === 0) { buf = ""; continue; }
    buf += ch;
  }
  return blocks;
}
function cssDecls(body) {
  const out = [];
  let pending = "";
  const re = /\/\*([\s\S]*?)\*\/|--([A-Za-z0-9_-]+)\s*:\s*([^;]+);([ \t]*\/\*([\s\S]*?)\*\/)?/g;
  let m;
  while ((m = re.exec(body))) {
    if (m[1] !== undefined) { pending = m[1].replace(/\s+/g, " ").trim(); continue; }
    out.push({ name: m[2], value: m[3].trim(), note: (m[5] ?? "").replace(/\s+/g, " ").trim() || pending });
    if (m[5] === undefined) { /* a block comment above covers the following lines until a blank break */ }
  }
  return out;
}
const THEMES = ["dark", "light"];
const vars = { dark: new Map(), light: new Map() };
const notes = new Map();
function themesFor(sel) {
  const parts = sel.split(",").map((s) => s.trim());
  const t = new Set();
  for (const s of parts) {
    if (s === ":root" || s === "[data-theme]" || s === '[data-theme="dark"]' || s === '[data-context="product"]' || s === "[data-context]") { t.add("dark"); t.add("light"); }
    if (s === '[data-theme="light"]') t.add("light");
  }
  // A block for dark only (":root, [data-theme=dark]" in a file that also has a light block) still seeds light,
  // and the light block, read later, overrides it.
  return [...t];
}
function loadCss(rel) {
  for (const { sel, body } of cssBlocks(read(rel))) {
    if (/data-context="marketing"/.test(sel) && !/:root/.test(sel)) continue;
    const themes = themesFor(sel);
    if (!themes.length) continue;
    for (const d of cssDecls(body)) {
      for (const t of themes) vars[t].set(d.name, d.value);
      if (d.note && !notes.has(d.name)) notes.set(d.name, d.note);
    }
  }
}
const CSS_SOURCES = [
  "primitives/colors/colors.css",
  "primitives/typography/typography.css",
  "primitives/spacing/spacing.css",
  "primitives/radius/radius.css",
  "primitives/border-width/border-width.css",
  "primitives/breakpoints/breakpoints.css",
  "design-system/styles/globals.css",
];
CSS_SOURCES.forEach(loadCss);

// Descriptions from the .tokens.json sources, by CSS name.
const descriptions = new Map();
{
  const c = readJson("primitives/colors/colors.tokens.json");
  for (const [family, steps] of Object.entries(c.color)) {
    if (family.startsWith("$")) continue;
    for (const [step, tok] of Object.entries(steps)) {
      if (step.startsWith("$")) continue;
      const label = `${family[0].toUpperCase()}${family.slice(1)} ${step}.`;
      descriptions.set(`qd-color-${family}-${step}`, [label, tok.$description].filter(Boolean).join(" "));
    }
  }
  const walk = (node, path, inherited) => {
    if (!node || typeof node !== "object") return;
    const desc = node.$description ?? inherited;
    if ("$value" in node) {
      const p = [...path];
      if (p.length >= 2 && p[p.length - 1] === p[p.length - 2]) p.pop();
      descriptions.set(`qd-color-${p.join("-")}`, node.$description ?? inherited ?? "");
      return;
    }
    for (const [k, v] of Object.entries(node)) if (!k.startsWith("$")) walk(v, [...path, k], desc);
  };
  walk(c.semantic?.color, [], c.semantic?.$description);
  for (const [k, v] of Object.entries(c.brand ?? {})) if (!k.startsWith("$") && v.$description) descriptions.set(`qd-color-brand-${k}`, v.$description);
  for (const [rel, prefix, group] of [
    ["primitives/spacing/spacing.tokens.json", "qd-spacing", "spacing"],
    ["primitives/spacing/spacing.tokens.json", "qd-layout", "layout"],
    ["primitives/radius/radius.tokens.json", "qd-radius", "radius"],
    ["primitives/border-width/border-width.tokens.json", "qd-border-width", "border-width"],
    ["primitives/breakpoints/breakpoints.tokens.json", "qd-breakpoint", "breakpoint"],
  ]) {
    const doc = readJson(rel)[group] ?? {};
    for (const [k, v] of Object.entries(doc)) if (!k.startsWith("$") && v?.$description) descriptions.set(`${prefix}-${k}`, v.$description);
    if (doc.$description) descriptions.set(`${prefix}*`, doc.$description);
  }
}

// ---------------------------------------------------------------------------------------------------------
// 2. tokens.json
// ---------------------------------------------------------------------------------------------------------

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const varRef = (v) => /^var\(--([A-Za-z0-9_-]+)\)$/.exec(v.trim())?.[1];
function resolve(theme, value, depth = 0) {
  if (depth > 20) return null;
  const ref = varRef(value);
  if (ref) { const next = vars[theme].get(ref); return next == null ? null : resolve(theme, next, depth + 1); }
  const mix = /^color-mix\(in oklab,\s*(.+?)\s+(\d+(?:\.\d+)?)%,\s*transparent\)$/.exec(value.trim());
  if (mix) {
    const base = resolve(theme, mix[1], depth + 1);
    if (!base || !HEX.test(base)) return null;
    const a = Math.round((Number(mix[2]) / 100) * 255).toString(16).padStart(2, "0");
    return expandHex(base).slice(0, 7) + a;
  }
  return value.trim();
}
const expandHex = (h) => { h = h.toLowerCase(); return h.length === 4 || h.length === 5 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h; };
const isColor = (v) => v != null && (HEX.test(v) || /^(rgb|rgba|hsl|hsla|oklch|oklab)\(/.test(v));

// Which variables are tokens. Component internals (--qd-ui-button-*, --qd-code-*), gradients and
// Tailwind's own names stay out: the sections describe them.
const COLOR_NAME = /^(qd-color-|qd-ui-(page|card|popover|highlight|hover|accent|accent-hover|accent-muted)$)|^(background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|destructive|border|input|ring|chart-[1-5]|sidebar(-[a-z-]+)?)$/;
const colorNames = [...new Set([...vars.dark.keys(), ...vars.light.keys()])].filter((n) => COLOR_NAME.test(n));
const colorTokens = [];
const emitted = new Set();
const skipped = [];
for (const name of colorNames) {
  const value = {};
  for (const t of THEMES) {
    const raw = vars[t].get(name);
    if (raw == null) continue;
    const ref = varRef(raw);
    if (ref && colorNames.includes(ref) && isColor(resolve(t, raw))) value[t] = `{${ref}}`;
    else { const r = resolve(t, raw); if (isColor(r)) value[t] = HEX.test(r) ? expandHex(r) : r; }
  }
  if (!value.dark && !value.light) { skipped.push(`${name}: ${vars.dark.get(name)}`); continue; }
  emitted.add(name);
  const mixOf = /^color-mix\(in oklab,\s*var\(--([\w-]+)\)\s+(\d+)%/.exec(vars.dark.get(name) ?? "");
  const isStep = /^qd-color-[a-z]+-\d+$/.test(name);
  const usage = [descriptions.get(name), !isStep && notes.get(name), mixOf && `${mixOf[1]} at ${mixOf[2]}% on dark (see the light value for light).`].filter((s) => s && !/^[a-z]+-\d+$/.test(s)).join(" ").slice(0, 1000)
    || (varRef(vars.dark.get(name) ?? "") ? `Alias of ${varRef(vars.dark.get(name))}.` : "");
  colorTokens.push({ name, value: value.dark === value.light || !value.light ? value.dark ?? value.light : value, ...(usage && { usage }) });
}
// Aliases must point at tokens that exist: drop any that don't resolve inside the set.
for (const tok of colorTokens) {
  const fix = (v) => { const m = /^\{(.+)\}$/.exec(v); return m && !emitted.has(m[1]) ? resolve("dark", `var(--${m[1]})`) : v; };
  if (typeof tok.value === "string") tok.value = fix(tok.value); else for (const t of THEMES) if (tok.value[t]) tok.value[t] = fix(tok.value[t]);
}

const lengthFamily = (prefix, fallback) => [...vars.dark.entries()]
  .filter(([n]) => n.startsWith(prefix + "-"))
  .map(([name, value]) => ({ name, value: value.trim(), usage: descriptions.get(name) || notes.get(name) || descriptions.get(prefix + "*") || fallback }));

// Type: the styles from typography.css (--qd-type-<style>-*), grouped as the typography README groups them.
const tv = (n) => { const v = vars.dark.get(n); return v == null ? null : resolve("dark", v); };
const familyKey = (n) => { const raw = vars.dark.get(n); const ref = raw && varRef(raw); return ref ? ref.replace("qd-font-family-", "") : null; };
const styleNames = [...new Set([...vars.dark.keys()].map((n) => /^qd-type-(.+)-size$/.exec(n)?.[1]).filter(Boolean))];
const GROUPS = [
  ["Display", /^display-\d$/, "display"],
  ["Display condensed", /^display-condensed-\d$/, "condensed"],
  ["Headings", /^h\d$/, "display"],
  ["Text", /^text-/, "sans"],
  ["Mono headings", /^mono-h\d$/, "mono"],
  ["Mono text", /^mono-(xl|lg|md|sm|xs)$/, "mono"],
];
const typeDocs = readJson("primitives/typography/typography.tokens.json");
const styleDesc = new Map();
(function walk(node, key) {
  if (!node || typeof node !== "object") return;
  if (node.$description && key && styleNames.includes(key)) styleDesc.set(key, node.$description);
  for (const [k, v] of Object.entries(node)) if (!k.startsWith("$")) walk(v, k);
})(typeDocs);
const num = (v) => (v != null && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v);
const groups = GROUPS.map(([gname, re, fam]) => ({
  name: gname,
  family: fam,
  styles: styleNames.filter((s) => re.test(s)).map((s) => ({
    name: s,
    ...(familyKey(`qd-type-${s}-family`) && familyKey(`qd-type-${s}-family`) !== fam && { family: familyKey(`qd-type-${s}-family`) }),
    fontSize: tv(`qd-type-${s}-size`),
    lineHeight: num(tv(`qd-type-${s}-line-height`)),
    fontWeight: num(tv(`qd-type-${s}-weight`)),
    ...(tv(`qd-type-${s}-letter-spacing`) && { letterSpacing: tv(`qd-type-${s}-letter-spacing`) }),
    ...(styleDesc.get(s) && { usage: styleDesc.get(s).slice(0, 1000) }),
  })),
})).filter((g) => g.styles.length);
const families = Object.fromEntries(["sans", "display", "condensed", "mono"].map((k) => [k, tv(`qd-font-family-${k}`).replace(/\s*\/\*.*$/, "")]));

// Fonts. The repo ships Mona Sans as variable fonts (fonts.css), which tokens.json can't describe (no
// font-variation-settings or a pinned width). The artifact keeps the static cuts of the same v2.0.27
// release: Mona Sans (from the repo), Display (the opsz 72 cut), Display Condensed (75% width at opsz 72)
// and Mono. Bold is retired for titles (2026-11-17) but the files stay for completeness.
const FONT_FILES = [
  ["Mona Sans", "MonaSans", "ttf", true],
  ["Mona Sans Display", "MonaSansDisplay", "otf", false],
  ["Mona Sans Display Condensed", "MonaSansDisplayCondensed", "otf", false],
  ["Mona Sans Mono", "MonaSansMono", "otf", false],
];
const WEIGHTS = [["Regular", "400"], ["Medium", "500"], ["SemiBold", "600"], ["Bold", "700"]];
const fonts = [];
for (const [family, stem, ext, fromRepo] of FONT_FILES) for (const [cut, weight] of WEIGHTS) {
  const file = `fonts/${stem}-${cut}.${ext}`;
  fonts.push({ family, file, weight, style: "normal", ...(family !== "Mona Sans Mono" && { features: '"ss05" 1, "ss06" 1' }) });
  if (fromRepo && existsSync(join(ROOT, "primitives/typography/fonts", `${stem}-${cut}.${ext}`))) copy(`primitives/typography/fonts/${stem}-${cut}.${ext}`, file);
}

const tokens = {
  name: TITLE,
  version: 1,
  meta: {
    source: "github",
    repo: REPO,
    ref: `${BRANCH}@${SHA}`,
    generator: "design-system-sync/sync.mjs",
    paths: { tokens: CSS_SOURCES, fonts: ["primitives/typography/fonts/"], assets: ["brand-assets/logo/", "brand-assets/mascot/3d/references/", "brand-assets/mascot/2d/references/", "brand-assets/patterns/"], docs: "see README.md, Sections" },
    synced: TODAY,
  },
  color: { themes: [{ id: "dark", name: "Dark" }, { id: "light", name: "Light" }], tokens: colorTokens },
  type: { fonts, families, groups },
  spacing: { tokens: lengthFamily("qd-spacing", "On the 4px grid: only these steps.") },
  radius: { tokens: lengthFamily("qd-radius", "Corner radius.") },
  layout: { note: "Web page layout constants, designed at a 1440px viewport.", tokens: lengthFamily("qd-layout", "Web page layout.") },
  borderWidth: { tokens: lengthFamily("qd-border-width", "Border width.") },
  breakpoint: { note: "Minimum widths. CSS variables can't be used inside @media: use the px values there.", tokens: lengthFamily("qd-breakpoint", "Breakpoint.") },
};
write("tokens.json", JSON.stringify(tokens, null, 1) + "\n");

// ---------------------------------------------------------------------------------------------------------
// 3. tokens.css, compiled the way the Design System page compiles tokens.json
// ---------------------------------------------------------------------------------------------------------
{
  const cv = (v) => { const m = /^\{(.+)\}$/.exec(v); return m ? `var(--${m[1]})` : v; };
  const lines = [`/* ${TITLE} — generated from tokens.json */`, "", ':root, [data-theme="dark"] {'];
  for (const t of colorTokens) { const v = typeof t.value === "string" ? t.value : t.value.dark ?? t.value.light; lines.push(`  --${t.name}: ${cv(v)};`); }
  lines.push("}", '[data-theme="light"] {');
  for (const t of colorTokens) if (typeof t.value === "object" && t.value.light) lines.push(`  --${t.name}: ${cv(t.value.light)};`);
  else if (typeof t.value === "string" && t.value.startsWith("{")) lines.push(`  --${t.name}: ${cv(t.value)};`);
  lines.push("}", ":root {");
  for (const fam of ["spacing", "radius", "layout", "borderWidth", "breakpoint"]) for (const t of tokens[fam].tokens) lines.push(`  --${t.name}: ${t.value};`);
  for (const [k, v] of Object.entries(families)) lines.push(`  --font-${k}: ${v};`);
  lines.push("}");
  for (const g of groups) for (const s of g.styles) {
    lines.push(`.${s.name} { font-family: var(--font-${s.family ?? g.family}); font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight}; }`);
  }
  for (const f of fonts) {
    const fmt = f.file.endsWith(".otf") ? "opentype" : "truetype";
    lines.push(`@font-face { font-family: "${f.family}"; src: url("${f.file}") format("${fmt}"); font-weight: ${f.weight}; font-style: normal; font-display: swap;${f.features ? ` font-feature-settings: ${f.features};` : ""} }`);
  }
  write("tokens.css", lines.join("\n") + "\n");
}

// ---------------------------------------------------------------------------------------------------------
// 4. Sections: repo documents, word for word
// ---------------------------------------------------------------------------------------------------------

const BLOB = `https://github.com/${REPO}/blob/${BRANCH === "HEAD" ? "main" : BRANCH}/`;
const TREE = `https://github.com/${REPO}/tree/${BRANCH === "HEAD" ? "main" : BRANCH}/`;
// Relative links point at the repo on GitHub; images become links (they aren't in this system).
function rewrite(md, rel) {
  const base = posix.dirname(rel);
  const fix = (href) => {
    if (/^(https?:|mailto:|#|data:)/.test(href)) return href;
    const [path, hash] = href.split("#");
    const target = posix.normalize(posix.join(base, path || posix.basename(rel)));
    const isDir = path.endsWith("/") || (existsSync(join(ROOT, target)) && statSync(join(ROOT, target)).isDirectory());
    return (isDir ? TREE : BLOB) + target.replace(/\/$/, "") + (hash ? `#${hash}` : "");
  };
  return md
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, href) => `[Image: ${alt || posix.basename(href)}](${fix(href)})`)
    .replace(/\]\(([^)\s]+)\)/g, (_, href) => `](${fix(href)})`);
}
const demote = (md) => md.replace(/^(#{1,5}) /gm, "#$1 ");
const banner = (paths) => `> Mirrored from ${paths.map((p) => `[\`${p}\`](${BLOB}${p})`).join(", ")} at \`${SHA}\`, word for word. Change it in the repo, not here.\n`;

async function webGuidelines() {
  const mod = await import(pathToFileURL(join(ROOT, "web/guidelines.ts")).href);
  const out = [];
  for (const g of mod.guidelines) {
    out.push(`## ${g.title}`, "", g.intro, "");
    for (const r of g.rules) {
      out.push(`### ${r.title}`, "", r.text, "");
      const meta = [r.decided && `Decided: ${r.decided}.`, r.source && `Source: \`${r.source}\`.`].filter(Boolean).join(" ");
      if (meta) out.push(`*${meta}*`, "");
    }
  }
  return out.join("\n");
}

const SECTIONS = [
  ["01-creatives.md", "Creatives", ["guidelines/README.md"]],
  ["02-creative-layout.md", "Creative layout", ["guidelines/layout/README.md", "guidelines/layout/checks.md"]],
  ["03-colors.md", "Colors", ["primitives/colors/README.md"]],
  ["04-typography.md", "Typography", ["primitives/typography/README.md"]],
  ["05-spacing-radius-borders.md", "Spacing, radius, borders and breakpoints", ["primitives/spacing/README.md", "primitives/radius/README.md", "primitives/border-width/README.md", "primitives/breakpoints/README.md"]],
  ["06-logo.md", "Logo", ["brand-assets/logo/README.md"]],
  ["07-icons.md", "Icons", ["brand-assets/icons/README.md"]],
  ["08-patterns.md", "Patterns", ["brand-assets/patterns/README.md"]],
  ["09-qbot.md", "Qbot", ["brand-assets/mascot/README.md", "brand-assets/mascot/3d/README.md"]],
  ["10-brand-components.md", "Brand components", ["brand-components/README.md"]],
  ["11-web.md", "Web", ["web/guidelines.ts"]],
  ["12-product-ui.md", "Product UI and the design system", ["design-system/AGENTS.md", "design-system/DESIGN.md", "product/AGENTS.md"]],
  ["13-diagrams.md", "Diagrams", ["diagrams/README.md", "diagrams/AGENTS.md"]],
  ["14-decks.md", "Decks", ["guidelines/decks/README.md"]],
];
for (const [file, title, paths] of SECTIONS) {
  const parts = [];
  for (const p of paths) {
    if (p === "web/guidelines.ts") { parts.push(await webGuidelines()); continue; }
    let md = rewrite(read(p), p);
    if (paths.length > 1) md = demote(md); // each document keeps its own title, one level down
    else md = md.replace(/^# .*\n+/, ""); // the section title replaces the document's
    parts.push(md.trim());
  }
  write(file, `# ${title}\n\n${banner(paths)}\n${parts.join("\n\n---\n\n")}\n`);
}

// ---------------------------------------------------------------------------------------------------------
// 5. README: the intro (design-system-sync/intro.md) and the section index
// ---------------------------------------------------------------------------------------------------------
{
  const index = SECTIONS.map(([file, title, paths]) => `| ${title} | \`${file}\` | ${paths.map((p) => `[\`${p}\`](${BLOB}${p})`).join(", ")} |`).join("\n");
  write("README.md", `${read("design-system-sync/intro.md").trim()}

## Sections

| Section | File | From the repo |
| --- | --- | --- |
${index}

Components: the **Patterns** card (the pattern engine, live), the **brand components** for creatives (Creative button, Code block, Headshot card, Headshot circle, Partner lockup, live from the repo's CSS), and the static UI component cards. Assets: **Logos**, **Qbot** (3D, the main style) and **Qbot 2D**.

## Source

Synced from [${REPO}](https://github.com/${REPO}) at \`${SHA}\` on ${TODAY} by \`design-system-sync/sync.mjs\`. ${skipped.length ? `${skipped.length} CSS variables weren't colors this format can hold and stay out: ${skipped.map((s) => `\`${s.split(":")[0]}\``).join(", ")}.` : ""}
`);
}

// ---------------------------------------------------------------------------------------------------------
// 6. Assets: uploads the publisher compares and sends (the store holds them, not files)
// ---------------------------------------------------------------------------------------------------------
const uploads = [];
const assetGroup = (group, dir, files, tile) => {
  for (const f of files) {
    const rel = `${dir}/${f}`;
    const buf = readFileSync(join(ROOT, rel));
    uploads.push({ group, name: f, repoPath: rel, size: buf.length, sha256: sha256(buf), type: f.endsWith(".svg") ? "image/svg+xml" : "image/png", tile });
  }
};
const LOGO_ORDER = ["qdrant-logo-dark.svg", "qdrant-logo-light.svg", "qdrant-logo-white.svg", "qdrant-logo-black.svg", "qdrant-brandmark-primary.svg", "qdrant-brandmark-white.svg", "qdrant-brandmark-black.svg"];
assetGroup("Logos", "brand-assets/logo", LOGO_ORDER.filter((f) => existsSync(join(ROOT, "brand-assets/logo", f))), "m");
const poses = (dir) => readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".png")).sort((a, b) => (a === "master.png" ? -1 : b === "master.png" ? 1 : a.localeCompare(b)));
assetGroup("Qbot", "brand-assets/mascot/3d/references", poses("brand-assets/mascot/3d/references"), "s");
assetGroup("Qbot 2D", "brand-assets/mascot/2d/references", poses("brand-assets/mascot/2d/references"), "s");
write("assets/Logos/README.md", `# Logos\n\n${banner(["brand-assets/logo/README.md"])}\nWhich logo on which background, sizes, clear space and placement: the **Logo** section. In short: the Dark logo (red brandmark, white wordmark) on plain dark, the White logo on any full-strength pattern, the Light logo on light. Never the monochrome Black logo in a creative, never the Dark logo on red, never the red brandmark on a red pattern. The brandmark alone isn't used in creatives.\n`);
write("assets/Qbot/README.md", `# Qbot (3D)\n\n${banner(["brand-assets/mascot/README.md", "brand-assets/mascot/3d/README.md"])}\nThe approved 3D poses, transparent PNGs, the main mascot. Use them as they are: no glow or drop shadow, never drawn into a generated image or scene, never with headshots, a generated image or a product screen. Happy is the default; sad and angry only when named. Rules: the **Qbot** section, and **Creatives** section 6.\n`);
write("assets/Qbot 2D/README.md", `# Qbot (2D)\n\n${banner(["brand-assets/mascot/README.md"])}\nThe cartoon Qbot, the second style: the master and the approved 2D poses. Never mix it with the 3D style. New poses are made in 3D only.\n`);

// ---------------------------------------------------------------------------------------------------------
// 7. Patterns, live: the repo's engine, presets and tokens, with a preview that renders them
// ---------------------------------------------------------------------------------------------------------
{
  const src = "brand-assets/patterns";
  for (const dir of ["patterns", "presets", "tokens"]) for (const f of readdirSync(join(ROOT, src, dir))) {
    if (!/\.(js|json)$/.test(f)) continue;
    let text = read(`${src}/${dir}/${f}`);
    // The engine finds its fonts three folders up, in primitives/; here they sit next to it.
    if (dir === "patterns" && f === "index.js") text = text.replace('new URL("../../../primitives/typography/fonts/", import.meta.url)', 'new URL("../fonts/", import.meta.url)');
    write(`components/Patterns/kit/${dir}/${f}`, text);
  }
  for (const f of ["MonaSansVF[wdth,wght,opsz,ital].ttf", "MonaSansMonoVF[wght].ttf"]) copy(`primitives/typography/fonts/${f}`, `components/Patterns/kit/fonts/${f}`);
  write("components/Patterns/preview.html", read("design-system-sync/previews/patterns.html"));
  write("components/Patterns/README.md", `# Patterns\n\nBrand background patterns, drawn as code by the repo's own pattern engine from the color tokens, at any size and shape: never images.\n\n${banner(["brand-assets/patterns/"])}\n## What's here\n\n- \`kit/patterns/\`: the engine (\`index.js\` is the one entry point: \`loadTokens\`, \`loadPatterns\`, \`usableColorways\`, \`renderPattern\` for a canvas, \`renderPatternSvg\` for an SVG, \`loadPatternFonts\`).\n- \`kit/presets/\`: every approved pattern, with its colorways.\n- \`kit/tokens/placeholder.tokens.json\`: the colors the engine reads, generated from the color tokens.\n- \`kit/fonts/\`: the variable Mona Sans fonts the letter patterns draw with.\n\n## Use\n\n- **Pick, don't invent.** Only presets and colorways that \`usableColorways(preset)\` returns. The booth looks (Look-1 to Look-6) are for booths only and return none here.\n- **Which pattern for which tone, how it covers the canvas, the mask, red backgrounds and the 60/20/20 color cycle:** Creatives sections 2 to 4, and the Patterns section.\n- **In a canvas or a page:** copy \`components/Patterns/kit/\` into it as files and import \`kit/patterns/index.js\` as a module, then \`renderPattern(canvas, tokens, preset, { colorway, width, height })\`. The card shows the code it runs.\n- **One pattern per piece**, never with a generated image, and never two patterns.\n`);
}

// ---------------------------------------------------------------------------------------------------------
// 8. Brand components for creatives: README word for word, CSS from the repo, a small live preview
// ---------------------------------------------------------------------------------------------------------
{
  // Inline @import chains and repo-relative url()s, so each preview loads one stylesheet.
  function bundleCss(rel, seen = new Set()) {
    if (seen.has(rel)) return "";
    seen.add(rel);
    let css = read(rel);
    css = css.replace(/@import\s+(?:url\()?["']([^"')]+)["']\)?[^;]*;/g, (_, href) => {
      const target = posix.normalize(posix.join(posix.dirname(rel), href));
      return existsSync(join(ROOT, target)) ? `/* ${target} */\n${bundleCss(target, seen)}` : `/* skipped: ${href} */`;
    });
    return css.replace(/url\(["']?(?!data:|https?:|#)([^"')]+)["']?\)/g, (m, href) => {
      const target = posix.normalize(posix.join(posix.dirname(rel), href));
      if (!existsSync(join(ROOT, target)) || statSync(join(ROOT, target)).size > 200_000) return m;
      const mime = { ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf" }[extname(target)] ?? "application/octet-stream";
      return `url("data:${mime};base64,${readFileSync(join(ROOT, target)).toString("base64")}")`;
    });
  }
  const BASE_CSS = ["primitives/colors/colors.css", "primitives/typography/typography.css", "guidelines/layout/layout.css", "brand-assets/logo/logo.css"];
  const logo = (f) => `data:image/svg+xml;base64,${readFileSync(join(ROOT, "brand-assets/logo", f)).toString("base64")}`;
  const COMPONENTS = [
    ["CreativeButton", "button"],
    ["CodeBlock", "code-block"],
    ["HeadshotCard", "headshot-card"],
    ["HeadshotCircle", "headshot-circle"],
    ["PartnerLockup", "partner-lockup"],
  ];
  for (const [name, dir] of COMPONENTS) {
    const rel = `brand-components/${dir}`;
    if (!existsSync(join(ROOT, rel))) continue;
    // typography.css pulls fonts.css (the 1.4 MB variable font): skip it, the system's fonts are already loaded.
    const css = [...BASE_CSS, `${rel}/${dir}.css`].map((f) => bundleCss(f, new Set(["primitives/typography/fonts/fonts.css"]))).join("\n");
    write(`components/${name}/${dir}.css`, `/* Generated by design-system-sync from ${BASE_CSS.join(", ")} and ${rel}/${dir}.css at ${SHA}. */\n${css}`);
    const tpl = read(`design-system-sync/previews/${dir}.html`)
      .replaceAll("{{css}}", `./${dir}.css`)
      .replace(/\{\{logo:([a-z-]+\.svg)\}\}/g, (_, f) => logo(f));
    write(`components/${name}/preview.html`, tpl);
    const readme = rewrite(read(`${rel}/README.md`), `${rel}/README.md`).replace(/^# .*\n+/, "");
    write(`components/${name}/README.md`, `# ${name}\n\nFor creatives only (social posts, ads, banners, event graphics): sized by the creative canvas, not a web or product component.\n\n${banner([`${rel}/README.md`, `${rel}/${dir}.css`])}\n${readme}`);
  }
}

// ---------------------------------------------------------------------------------------------------------
// 9. What the publisher needs
// ---------------------------------------------------------------------------------------------------------
writeFileSync(join(OUT, "sync.json"), JSON.stringify({
  title: TITLE, repo: REPO, ref: `${BRANCH}@${SHA}`, synced: TODAY,
  files: written.sort(),
  uploads,
  assetGroups: ["Logos", "Qbot", "Qbot 2D"],
  // Files the generator owns. Any other file under these paths in the artifact is stale and is removed.
  owns: ["README.md", "tokens.json", "tokens.css", /^\d\d-.*\.md$/.source, "components/Patterns/", "components/CreativeButton/", "components/CodeBlock/", "components/HeadshotCard/", "components/HeadshotCircle/", "components/PartnerLockup/", "assets/"],
  skipped,
}, null, 1));
console.log(`Wrote ${written.length} files and ${uploads.length} uploads to ${relative(process.cwd(), OUT) || "."} (${REPO}@${SHA}).`);
if (skipped.length) console.log(`Skipped (not colors the format holds): ${skipped.join("; ")}`);
