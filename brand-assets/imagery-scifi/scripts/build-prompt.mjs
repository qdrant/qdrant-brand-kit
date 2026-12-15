// Builds the Sci-Fi prompt and the ordered reference list from a plain request.
// Pure function, no network. This is what Claude sends to Design Lab, which only forwards
// it to Sunburst: every rule lives here, in the repo.
//
//   node scripts/build-prompt.mjs "an astronaut walking toward a spaceship on a planet"
//   node scripts/build-prompt.mjs "a rocket launching at night, wide shot" --color teal
//
// How it works (visual designer, 2026-12-08):
// - The subject is free. Words in the request, synonyms included, pull a reference from the
//   matching board: astronaut -> character, spaceship -> rockets, planet -> planets, and so on.
//   Only the boards the request needs are used; anything else is written with no reference.
// - The styling is not free: the last image is always one style image from the indigo,
//   amaranth or teal board, and the prompt ends "with <color> flare leaks". Indigo unless the
//   person says yes to amaranth or teal: the builder never picks them on its own (design lead,
//   2026-12-09, following guidelines/README.md section 3). In bulk, Claude cycles the colors
//   60/20/20 in the order in guidelines/README.md section 2a and passes each one with --color
//   (design lead, 2026-12-15).
// - On topic only (space, technology, data, vectors), clean and minimal: realistic proportions,
//   at most three depth layers, few elements.
// - Always an editorial crop. The angle comes from the request, otherwise it rotates.
//
// Options:
//   --color   indigo (default) | amaranth | teal. Amaranth or teal only when the person said yes,
//             or from the bulk color cycle (guidelines/README.md section 2a)
//   --style   a style ref of the chosen color (picked if left out)
//   --aspect  16:9 (default), 4:3, 1:1, 4:5, 9:16
//   --copy    heavy: with --for-text, for title + body + button: the composition smaller and further
//             into the bottom right corner (2026-12-10)
//   --size    WxH of a single size that isn't one of the ratios above (e.g. 1280x720 for YouTube):
//             generates at the closest ratio, then crop-set.py --sizes WxH trims it (2026-12-10)
//   --seed    number, to rotate which board image and angle are used
//   --article-hero  a technical article hero (898x300): the image alone, no text. A low, wide
//             composition in a band across the middle at 16:9, trimmed to 3:1 by crop-set.py --no-text
//             (visual designer, 2026-12-11). Not with --for-text.
//   --for-text  the image is for a set of creatives with text on them (title, button). Builds one
//             square image with the subject small, in the right half and low, and open sky on the left
//             and at the top, so scripts/crop-set.py can crop every size from it (visual designer,
//             2026-12-10). Not for images used on their own without text: leave it out for those.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { findRef } from "./refs.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(path.join(ROOT, "scifi.config.json"), "utf8"));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (w) => new RegExp(`\\b${esc(w)}\\b`, "i");

const pickFrom = (refsObj, seed) => { const ids = Object.keys(refsObj); return ids[Math.abs(seed) % ids.length]; };

// First keyword of a board found in the text (longest keywords first), with its position.
function match(text, keywords) {
  let best = null;
  for (const k of [...keywords].sort((a, b) => b.length - a.length)) {
    const m = wordRe(k).exec(text);
    if (m && (!best || m.index < best.index)) best = { word: m[0], index: m.index };
  }
  // Take the whole phrase: following words from the same board join it ("Kubernetes pods").
  if (best) {
    const lower = keywords.map((k) => k.toLowerCase());
    for (;;) {
      const next = /^(\s+)([\w-]+)/.exec(text.slice(best.index + best.word.length));
      if (!next || !lower.includes(next[2].toLowerCase())) break;
      best.word += next[1] + next[2];
    }
  }
  return best;
}

export function closestAspect(size) {
  const [w, h] = size.split("x").map(Number);
  const opts = config.model.aspect_ratios ?? ["16:9", "4:3", "1:1", "4:5", "9:16"];
  const r = w / h;
  return opts.reduce((best, a) => { const [x, y] = a.split(":").map(Number); return Math.abs(Math.log(x / y / r)) < Math.abs(Math.log(best[1])) ? [a, x / y / r] : best; }, ["16:9", Infinity])[0];
}

export function buildRequest(request, { color, style, aspect, seed, forText, size, copy, articleHero } = {}) {
  // A technical article hero: the image alone, a low, wide composition trimmed to 3:1 (2026-12-11).
  const ah = articleHero ? config.prompt.article_hero : null;
  if (ah && forText) throw new Error("An article hero carries no text: leave out --for-text.");
  if (ah) { aspect = ah.aspect_ratio; size = undefined; }
  if (size && !aspect && !forText) aspect = closestAspect(size);
  // A banner (wider than 2.5:1, up to 5:1): a tiny subject in the right third, trimmed later by crop-set.py.
  let banner = null;
  if (size) {
    const [bw, bh] = size.split("x").map(Number);
    const bn = config.prompt.banner;
    if (bn && bw / bh > bn.max_ratio) throw new Error(`${size} is wider than ${bn.max_ratio}:1: a figure would be too small to read. In a set with text, leave it out here: crop-set.py gives it a band of the set's image without the figure (visual designer, 2026-12-11). On its own, use a pattern.`);
    if (bn && bw / bh > bn.min_ratio) banner = bn;
  }
  seed ??= Date.now();
  if (!request) throw new Error("request is required");
  const { limits, prompt: p, boards } = config;
  const ft = forText ? p.for_text : null;
  if (ft && aspect && aspect !== ft.aspect_ratio) throw new Error(`An image for creatives with text is always ${ft.aspect_ratio}: one square image, cropped to every size by scripts/crop-set.py. Leave out --aspect.`);

  const chosenColor = color ?? config.color.default;
  if (!config.color.options.includes(chosenColor)) throw new Error(`Unknown color "${chosenColor}". Options: ${config.color.options.join(", ")}`);
  const styleBoard = boards.style[chosenColor];
  const styleId = style ?? pickFrom(styleBoard.refs, seed);
  if (!styleBoard.refs[styleId]) throw new Error(`${styleId} is not on the ${chosenColor} board: never mix colors`);

  let scene = request.trim().replace(/[.\s]+$/, "");
  const notes0 = [];

  // Light mode: imagery is for dark creatives only.
  const lm = p.light_mode;
  if (lm && lm.words.some((w) => wordRe(w).test(scene))) throw new Error(lm.message);

  // Words about what the image is for (a post, a banner) aren't part of the scene: drop them.
  const pw = p.purpose_words;
  if (pw) {
    const lead = pw.lead_in.map(esc).join("|");
    for (const w of [...pw.words].sort((a, b) => b.length - a.length)) {
      const re = new RegExp(`(?:\\b(?:${lead})\\s+)?(?:(?:a|an|the|our)\\s+)?\\b${esc(w)}\\b`, "gi");
      if (re.test(scene)) { notes0.push(`Dropped "${w}": it says what the image is for, not what's in it.`); scene = scene.replace(re, " "); }
    }
    scene = scene.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").replace(/^[\s,]+|[\s,]+$/g, "");
  }
  // For creatives with text the composition is fixed: drop placement and close-up words.
  if (ft) {
    for (const w of [...ft.drop_words].sort((a, b) => b.length - a.length)) {
      const re = new RegExp(`(?:\\b(?:a|an|the)\\s+)?\\b${esc(w)}\\b(?:\\s+(?:shot\\s+)?of\\b)?`, "gi");
      if (re.test(scene)) { notes0.push(`Dropped "${w}": with --for-text the subject always sits small in the bottom right.`); scene = scene.replace(re, " "); }
    }
    scene = scene.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").replace(/^[\s,]+|[\s,]+$/g, "");
  }

  // On topic only: space, technology, data or vectors. Nothing unrelated, even next to the astronaut.
  // Every refusal is collected and given at once, off-topic and jester words included, so a rephrase never
  // hits a second refusal it wasn't told about (visual designer, 2026-12-11).
  const refusals = [];
  const offBrand = [];
  const off = p.topic.off_topic.filter((w) => wordRe(w).test(scene));
  offBrand.push(...off);
  const boardWords = [boards.character, ...Object.values(boards.elements)].flatMap((b) => b?.keywords ?? []);
  if (!off.length && ![...p.topic.keywords, ...boardWords].some((w) => wordRe(w).test(scene))) throw new Error(`Not clearly about space, technology, data or vectors. ${p.topic.rule}`);

  // No text, no logos or brands, never Qbot or another character, no other style, no recoloring.
  // Every refusal is collected and given at once, each with what to try instead, so the person
  // can fix the request in one go (visual designer, 2026-12-11).
  const say = (msg, g) => refusals.push(g?.suggest ? `${msg} ${g.suggest}` : msg);
  for (const g of [p.no_text, p.no_brands, p.no_qbot, p.no_other_characters]) {
    if (!g) continue;
    const hit = g.words.filter((w) => (/^\W$/.test(w) ? scene.includes(w) : wordRe(w).test(scene)));
    // Partner names count as brands only when capitalized, not at the very start: "Snowflake", not "a snowflake".
    const partners = (g.partner_words ?? []).filter((w) => new RegExp(`(?<!^)\\b${esc(w)}\\b`).test(scene));
    if (hit.length) say(`Refused: "${hit.join('", "')}". ${g.rule}`, g);
    if (partners.length) say(`Refused: "${partners.join('", "')}". ${g.partner_rule}`, g);
  }

  const st = p.styling;
  const restyle = st.restyle_words.filter((w) => wordRe(w).test(scene));
  if (restyle.length) say(`Restyling: "${restyle.join('", "')}". ${st.rule}`, st);
  let colorCheck = scene;
  for (const a of st.allowed_phrases) colorCheck = colorCheck.replace(new RegExp(esc(a), "gi"), "");
  const colors = st.color_words.filter((w) => wordRe(w).test(colorCheck));
  if (colors.length) say(`Recoloring: "${colors.join('", "')}". Colors come only from the indigo, amaranth or teal style (pick one with --color). ${st.rule}`);
  if (match(scene, boards.character.keywords) || /\bastronauts\b/i.test(scene)) {
    const changes = st.character_changes.filter((w) => wordRe(w).test(scene));
    if (changes.length) say(`Character change: "${changes.join('", "')}". The astronaut is used exactly as on the character board: one, masculine, same suit and helmet. ${st.rule}`);
  }
  // Tone: an explorer, never a jester. With the astronaut, also a space or technology setting.
  const tn = p.tone;
  offBrand.push(...tn.jester_words.filter((w) => wordRe(w).test(scene) && !offBrand.includes(w)));
  if (offBrand.length) refusals.unshift(`Off brand: "${offBrand.join('", "')}". ${tn.rule} ${tn.suggest}`);
  if (refusals.length) throw new Error(refusals.join("\n"));
  if (match(scene, boards.character.keywords)) {
    const settingWords = [...p.topic.keywords, ...Object.values(boards.elements).flatMap((b) => b?.keywords ?? [])];
    let rest = scene;
    for (const k of boards.character.keywords) rest = rest.replace(wordRe(k), "");
    if (!settingWords.some((w) => wordRe(w).test(rest))) throw new Error(`No setting. ${tn.setting_needed}`);
  }

  const refs = [];
  const push = (id, role) => { refs.push({ n: refs.length + 1, id, role, path: findRef(config, id).path }); return refs.length; };

  // 1. Character: only when the request has him. His words leave the scene: the references describe him.
  //    Gear words (helmet, spacesuit) stay, and "the astronaut's helmet" becomes "his helmet".
  const hasCharacter = !!match(scene, boards.character.keywords);
  const charNums = hasCharacter ? boards.character.default_refs.slice(0, limits.character[1]).map((id) => push(id, "character")) : [];
  if (hasCharacter) {
    const keep = (boards.character.keep_in_scene ?? []).map((k) => k.toLowerCase());
    for (const k of [...boards.character.keywords].filter((k) => !keep.includes(k.toLowerCase())).sort((a, b) => b.length - a.length)) {
      scene = scene.replace(new RegExp(`\\b(?:(?:an?|the)\\s+)?${esc(k)}(?:'s|\u2019s)\\b`, "gi"), " his ");
      scene = scene.replace(new RegExp(`\\b(?:(?:an?|the)\\s+)?${esc(k)}\\b`, "gi"), " ");
    }
    scene = scene.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").replace(/^[\s,]+/, "").replace(/^(is|are|who is|that is)\s+/i, "").trim();
  }

  // 2. Elements: each board the request mentions, in the order the words appear, up to what is left.
  const room = (limits.hard_max_references ?? limits.max_references) - refs.length - 1;
  const found = Object.entries(boards.elements)
    .filter(([, b]) => b?.refs)
    .map(([name, b]) => ({ name, b, m: match(scene, b.keywords) }))
    .filter((x) => x.m)
    .sort((a, b) => a.m.index - b.m.index)
    .slice(0, room);
  // Inline from the end so earlier positions stay valid; numbers follow reading order.
  const nums = found.map(({ name, b }) => push(pickFrom(b.refs, seed), `element:${name}`));
  // A board's suffix ("with no text ... on them") goes after the last word of that board in the same
  // clause (before a comma or the next board's word), so "a dashboard on screens" reads "a dashboard like image 1 on screens with no text".
  [...found.keys()].reverse().forEach((i) => {
    const { m, b } = found[i];
    const end = m.index + m.word.length;
    const comma = scene.indexOf(",", end);
    const stop = Math.min(i + 1 < found.length ? found[i + 1].m.index : scene.length, comma === -1 ? scene.length : comma);
    let suffixAt = end;
    for (const k of b.keywords) {
      const re = new RegExp(`\\b${esc(k)}\\b`, "gi");
      re.lastIndex = end;
      for (let x; (x = re.exec(scene)) && x.index < stop; ) suffixAt = Math.max(suffixAt, x.index + x[0].length);
    }
    const suffix = b.inline_suffix ?? "";
    scene = scene.slice(0, suffixAt) + suffix + scene.slice(suffixAt);
    scene = scene.slice(0, m.index) + p.inline_phrase.replace("{word}", m.word).replace("{n}", nums[i]) + scene.slice(end);
  });

  // 3. Style, always last.
  const styleNum = push(styleId, `style:${chosenColor}`);

  // Angle: the request's own, otherwise rotate.
  const hasAngle = p.angle_words.some((w) => wordRe(w).test(request));
  const angles = ft ? ft.angles : ah ? ah.angles : p.angles;
  const angle = hasAngle && !ft && !ah ? "" : angles[Math.abs(seed) % angles.length];
  // For creatives with text: the subject small, right and low, open sky where the text goes.
  if (ah) {
    const els = found.map(({ m }) => m.word);
    const group = [hasCharacter ? "the astronaut" : null, ...els.map((w) => `the ${w}`)].filter(Boolean);
    scene += ah.phrase.replace("{group}", group.length ? group.join(" and ") : "the main subject");
  }
  if (banner && !ft) {
    const els = found.map(({ m }) => m.word);
    const group = [hasCharacter ? "the astronaut" : null, ...els.map((w) => `the ${w}`)].filter(Boolean);
    scene += banner.phrase.replace("{group}", group.length ? group.join(" and ") : "the main subject");
  }
  if (ft) {
    // Name only what the request has: the astronaut and the board elements it matched.
    const els = found.map(({ m }) => m.word);
    const group = [hasCharacter ? ft.group_character : null, ...els.map((w) => `the ${w}`)].filter(Boolean);
    const groupText = group.length ? group.join(" and ") : ft.group_none;
    const place = p.indoor_words.some((w) => wordRe(w).test(request)) ? ft.indoor : ft.outdoor;
    const hv = copy === "heavy" ? ft.heavy : null;
    scene += ft.phrase.replace("{area}", hv ? hv.area : ft.area).replace(" together", group.length > 1 ? " together" : "").replace("{group}", groupText).replace("{size}", hasCharacter ? (hv ? hv.size_character : ft.size_character) : ft.size_none)
      .replace("{empty}", place.empty).replace("{light}", place.light).replace("{edge}", place.edge);
  }

  const charText = charNums.length === 2 ? `image ${charNums[0]} and ${charNums[1]}` : `image ${charNums[0]}`;
  let text = p.template
    .replace("{character}", hasCharacter ? p.character_lead.replace("{character_refs}", charText) : "")
    .replace("{scene}", scene)
    .replace("{angle}", angle)
    .replace("{sky}", p.indoor_words.some((w) => wordRe(w).test(request)) ? "" : p.sky)
    .replace("{composition}", p.composition)
    .replace("{energy}", hasCharacter ? p.energy : "")
    .replace("{style_ref}", `image ${styleNum}`)
    .replace("{color}", chosenColor)
    .replace(", , ", ", ");

  const m = config.model;
  const notes = [...notes0, `seed ${seed}: pass --seed ${seed} to build this request again`];
  if (refs.length > limits.max_references) notes.push(`${refs.length} references, above the usual ${limits.max_references}: fine when the request needs it; drop one if a board element is not essential.`);
  if (found.length > p.trim.warn_above) notes.push(`${found.length} board elements: ${p.trim.rule}`);
  // The request is exactly what design-lab.md defines, so it's sent unchanged. The notes are for Claude
  // only: kept on the object but left out of its JSON, and printed apart by the CLI (2026-12-11).
  const out = {
    style: "scifi",
    prompt: text.charAt(0).toUpperCase() + text.slice(1),
    references: refs,
    color: chosenColor,
    settings: { model: m.image, variant: m.variant, quality: m.quality, resolution: m.resolution, aspect_ratio: ft ? ft.aspect_ratio : aspect ?? m.default_aspect_ratio, output_format: m.output_format, n: m.options_per_run },
  };
  Object.defineProperty(out, "notes", { value: notes, enumerable: false });
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const get = (k) => { const i = argv.indexOf(`--${k}`); return i > -1 ? argv[i + 1] : undefined; };
  const flags = ["--for-text", "--article-hero"];
  const request = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--") && !flags.includes(argv[i - 1]))).join(" ");
  try {
    const out = buildRequest(request, { color: get("color"), style: get("style"), aspect: get("aspect"), size: get("size"), copy: get("copy"), forText: argv.includes("--for-text"), articleHero: argv.includes("--article-hero"), seed: get("seed") === undefined ? undefined : Number(get("seed")) });
    // stdout: the request, to send to Design Lab unchanged. stderr: notes for Claude (the seed and warnings).
    console.log(JSON.stringify(out, null, 2));
    for (const n of out.notes) console.error(`note: ${n}`);
  } catch (e) {
    // A refusal is an answer for the person, not a crash: print the reason only.
    console.error(e.message);
    process.exit(1);
  }
}
