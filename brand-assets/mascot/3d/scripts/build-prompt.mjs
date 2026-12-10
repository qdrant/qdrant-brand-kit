// Builds a Qbot request for the Design Lab tool (GPT Image 2.5 Sunburst) from mascot.config.json,
// or returns an approved pose from the library. Pure function, no network. Usage:
//   node scripts/build-prompt.mjs --approved happy                    # an approved pose: no generation
//   node scripts/build-prompt.mjs --pose waving [--emotion excited]   # one of the 12 presets
//   node scripts/build-prompt.mjs --custom "kneeling and tying a bootlace" [--emotion focused]
//   [--variant hoodie] [--detail "holding a plain white coffee mug"]
// The pose phrase already describes the eyes; --emotion overrides them. The request goes to the tool
// unchanged (brand-assets/imagery-scifi/design-lab.md, section Qbot). Reference paths are relative to
// brand-assets/mascot/3d/.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(path.join(ROOT, "mascot.config.json"), "utf8"));
const approvedPoses = Object.keys(config.references).filter((k) => !k.startsWith("_") && k !== "master");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text, w) => new RegExp(`(^|[^a-z0-9])${esc(w.toLowerCase())}([^a-z0-9]|$)`).test(text.toLowerCase());

// The approved poses download as they are: no generation, nothing sent to the tool.
export function approvedPose(name) {
  if (!approvedPoses.includes(name)) throw new Error(`Unknown approved pose "${name}". Options: ${approvedPoses.join(", ")}`);
  return { style: "mascot", approved: true, id: name, path: config.references[name].path };
}

// Refuses a custom pose or detail that would change Qbot or add what the master prompt never allows.
function guard(text, what) {
  for (const [reason, words] of Object.entries(config.custom_pose.refuse)) {
    const hit = words.filter((w) => has(text, w));
    if (hit.length) throw new Error(`Refused (${reason.toLowerCase()}): "${hit.join('", "')}" in the ${what}. ${config.custom_pose._rule}`);
  }
}

export function buildRequest({ pose, custom, emotion, variant = "default", detail = "", direction }) {
  if (!pose === !custom) throw new Error("Give either --pose (a preset) or --custom (a new pose in words).");
  const e = emotion ? config.emotions[emotion] : null;
  const v = config.variants[variant];
  if (emotion && !e) throw new Error(`Unknown emotion "${emotion}". Options: ${Object.keys(config.emotions).join(", ")}`);
  if (!v) throw new Error(`Unknown variant "${variant}". Options: ${Object.keys(config.variants).join(", ")}`);
  if (detail) guard(detail, "detail");

  let posePhrase, poseRefs;
  if (pose) {
    const p = config.poses[pose];
    if (!p || pose.startsWith("_")) throw new Error(`Unknown pose "${pose}". Options: ${Object.keys(config.poses).filter((k) => !k.startsWith("_")).join(", ")}`);
    if (p.direction && !["left", "right"].includes(direction)) throw new Error(`Pose "${pose}" needs --direction left|right`);
    posePhrase = p.phrase.replace("{direction}", config.direction_phrases[direction] ?? "");
    poseRefs = p.refs;
  } else {
    guard(custom, "pose");
    posePhrase = `${custom.trim().replace(/[.\s]+$/, "")}, proportional to the character, with anatomically correct movement`;
    poseRefs = config.custom_pose.refs;
  }

  const tpl = readFileSync(path.join(ROOT, config.prompt_files.master), "utf8");
  const prompt = tpl
    .replace("{locked_character}", config.locked_character.map((l) => `- ${l}`).join("\n"))
    .replace("{emotion_phrase}", e ? e.phrase : "as described in the pose")
    .replace("{pose_phrase}", posePhrase)
    .replace("{variant_phrase}", v.phrase)
    .replace("{detail_phrase}", detail || "No props")
    .replace("{background_phrase}", config.backgrounds.transparent);

  // Reference order: master, pose refs, emotion ref, variant ref. Deduped, max 4.
  const keys = [...new Set(["master", ...poseRefs, e?.ref, v.extra_ref].filter(Boolean))].slice(0, 4);
  const references = keys.map((k, i) => ({ n: i + 1, id: k, role: k === "master" ? "character" : "pose", path: config.references[k].path }));

  const m = config.model;
  return {
    style: "mascot",
    prompt,
    references,
    settings: { model: m.image, variant: m.variant, quality: m.quality, resolution: m.resolution, aspect_ratio: m.aspect_ratio, background: m.background, output_format: m.output_format, n: m.options_per_run },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const args = Object.fromEntries(argv.reduce((acc, a, i) => (a.startsWith("--") ? [...acc, [a.slice(2), argv[i + 1]]] : acc), []));
  try {
    const out = args.approved
      ? approvedPose(args.approved)
      : buildRequest({ pose: args.pose, custom: args.custom, emotion: args.emotion, variant: args.variant, detail: args.detail, direction: args.direction });
    console.log(JSON.stringify(out, null, 2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
