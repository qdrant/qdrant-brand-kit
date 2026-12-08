// Assembles the Sci-Fi prompt and the ordered reference list from scifi.config.json.
// Pure function, no network. This is the request Claude sends to Design Lab, which only
// forwards it to Sunburst: every rule lives here, in the repo.
//
//   node scripts/build-prompt.mjs --scene "floating in an anti-gravity environment, facing the camera" \
//     --element "planets:a large planet behind him" --color indigo
//
// Options:
//   --scene     what happens, in the person's words (required)
//   --element   board:what[:REF-ID], repeatable (up to the limit). The ref is picked if left out.
//   --character CHR-03,CHR-02 (default from the config) or "none" for a scene without him
//   --color     indigo | amaranth | teal. Leave out to pick by ratio (pass --counts)
//   --counts    indigo=30,amaranth=10,teal=8: approved Sci-Fi images so far, for the automatic pick
//   --style     a style ref of the chosen color (picked if left out)
//   --aspect    16:9 (default), 4:3, 1:1, 4:5, 9:16
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { findRef } from "./refs.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(path.join(ROOT, "scifi.config.json"), "utf8"));

// The color furthest below its ratio. Ties go to indigo, then amaranth, then teal.
export function pickColor(counts = {}) {
  const { options, ratio } = config.color;
  const total = options.reduce((s, c) => s + (counts[c] ?? 0), 0);
  if (total === 0) return options[0];
  return options
    .map((c) => ({ c, gap: ratio[c] - (counts[c] ?? 0) / total }))
    .reduce((best, x) => (x.gap > best.gap ? x : best)).c;
}

// Rotates through a board so repeated requests don't always send the same image.
function pickFrom(refsObj, seed = Date.now()) {
  const ids = Object.keys(refsObj);
  return ids[Math.abs(seed) % ids.length];
}

export function buildRequest({ scene, elements = [], character, color, counts, style, aspect, seed } = {}) {
  if (!scene) throw new Error("scene is required");
  const { limits, prompt: p, boards } = config;

  const chosenColor = color ?? pickColor(counts);
  if (!config.color.options.includes(chosenColor)) throw new Error(`Unknown color "${chosenColor}". Options: ${config.color.options.join(", ")}`);

  const charIds = character === "none" ? [] : (character ?? boards.character.default_refs);
  if (charIds.length > limits.character[1]) throw new Error(`At most ${limits.character[1]} character references`);
  if (elements.length > limits.elements[1]) throw new Error(`At most ${limits.elements[1]} element references`);

  const styleBoard = boards.style[chosenColor];
  const styleId = style ?? pickFrom(styleBoard.refs, seed);
  if (!styleBoard.refs[styleId]) throw new Error(`${styleId} is not on the ${chosenColor} board: never mix colors`);

  // Reference order: character, elements, style (always last).
  const refs = [];
  const push = (id, role) => { refs.push({ n: refs.length + 1, id, role, path: findRef(config, id).path }); return refs.length; };

  const charNums = charIds.map((id) => push(id, "character"));
  const elementPhrases = elements.map(({ board, what, ref }) => {
    const b = boards.elements[board];
    if (!b?.refs) throw new Error(`Unknown element board "${board}". Options: ${Object.keys(boards.elements).filter((k) => boards.elements[k].refs).join(", ")}`);
    const id = ref ?? pickFrom(b.refs, seed);
    if (!b.refs[id]) throw new Error(`${id} is not on the ${board} board`);
    const n = push(id, `element:${board}`);
    return b.phrase.replace("{what}", what ?? b.label.toLowerCase()).replace("{n}", n);
  });
  const styleNum = push(styleId, `style:${chosenColor}`);

  if (refs.length > limits.max_references) throw new Error(`At most ${limits.max_references} references (got ${refs.length})`);

  const charText = charNums.length === 2 ? `image ${charNums[0]} and ${charNums[1]}` : `image ${charNums[0]}`;
  const tpl = charNums.length ? p.template : p.template_no_character;
  const text = tpl
    .replace("{character_refs}", charText)
    .replace("{scene}", scene)
    .replace("{element_phrases}", elementPhrases.map((e) => `, ${e}`).join(""))
    .replace("{style_ref}", `image ${styleNum}`)
    .replace("{color}", chosenColor);

  const m = config.model;
  return {
    prompt: text.charAt(0).toUpperCase() + text.slice(1),
    references: refs,
    color: chosenColor,
    settings: { model: m.image, quality: m.quality, resolution: m.resolution, aspect_ratio: aspect ?? m.default_aspect_ratio, output_format: m.output_format, n: m.options_per_run },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const get = (k) => { const i = argv.indexOf(`--${k}`); return i > -1 ? argv[i + 1] : undefined; };
  const all = (k) => argv.flatMap((a, i) => (a === `--${k}` ? [argv[i + 1]] : []));
  const elements = all("element").map((s) => { const [board, what, ref] = s.split(":"); return { board, what, ref }; });
  const counts = get("counts") ? Object.fromEntries(get("counts").split(",").map((kv) => { const [k, v] = kv.split("="); return [k, Number(v)]; })) : undefined;
  const character = get("character") === "none" ? "none" : get("character")?.split(",");
  console.log(JSON.stringify(buildRequest({ scene: get("scene"), elements, character, color: get("color"), counts, style: get("style"), aspect: get("aspect"), seed: 0 }), null, 2));
}
