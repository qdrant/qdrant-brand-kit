// Booth background and guides (guidelines/print/booths.md, visual designer, 2026-11-27 and 2026-12-09).
//
//   <svg class="qd-booth-look"></svg>            first child of the .qd-canvas: the look, vector, drawn as a layer
//   <script type="module">
//     import { boothBackground } from "/review/booth/booth.js";
//     await boothBackground({ booth: BOOTH, look: { preset: "Generative-Cluster-Pattern" },
//                             content: ["logo", "heading", ...] });
//   </script>
//
// BOOTH is the piece's trim in inches, for drawing the look. The keep-clear zones go separately into the page, in mm
// from the top left of the trim, from the vendor's spec, as
// <script type="application/json" id="qd-booth">{ "stands": true, "zones": [{ "name", "x", "y", "w", "h" }] }:
// print.py reads it to draw the guides and run the booth checks (review/README.md, Booths).
//
// The base is one solid color, the dark theme's page color (any other base.color is an error), set on the .qd-canvas: no
// gradient and no Motion Streaks (2026-12-09). The look has sharp edges, so it's vector and stays sharp at any
// size. Nothing here paints a full-size high-resolution image, so a 10 ft wall renders in seconds.

const REPO = "/repo/brand-assets/patterns";
const BOOTH_TOKENS = "/repo/guidelines/print/booths.tokens.json";

// A rule broken in the page stops the build: the message goes on <html data-qd-booth-error>, where print.py
// reads it and stops, so a wrong color never ships as an empty or silently changed wall.
function fail(msg) {
  document.documentElement.setAttribute("data-qd-booth-error", msg);
  throw new Error(msg);
}

// Opacity of each look element from its distance to the nearest content block: 0 inside the clear space,
// rising linearly to 1 over the fade distance. The look never sits behind text (booths.md section 3).
function fadeAround(group, blocks, clearPx, fadePx) {
  const els = Array.from(group.querySelectorAll("circle, polygon, line, text, rect, path"));
  for (const el of els) {
    const b = el.getBBox();
    const cx = b.x + b.width / 2 + (group.__dx || 0), cy = b.y + b.height / 2 + (group.__dy || 0);
    let d = Infinity;
    for (const r of blocks) {
      const dx = Math.max(r.left - cx, 0, cx - r.right), dy = Math.max(r.top - cy, 0, cy - r.bottom);
      d = Math.min(d, Math.hypot(dx, dy));
    }
    const a = Math.max(0, Math.min(1, (d - clearPx) / fadePx));
    if (a <= 0.02) el.remove();
    else if (a < 1) el.setAttribute("opacity", String(Math.round(a * (parseFloat(el.getAttribute("opacity") || "1")) * 100) / 100));
  }
}

export async function boothBackground({ booth, base = {}, look = {}, content = [], tokensFile } = {}) {
  const { loadTokens, loadPatterns, renderPatternSvg } = await import(REPO + "/patterns/index.js");
  const tokens = await loadTokens(tokensFile || REPO + "/tokens/placeholder.tokens.json");
  const patterns = await loadPatterns(REPO + "/presets");
  const by = (name) => { const p = patterns.find((x) => x.name === name); if (!p) fail("booth: no pattern named " + name); return p; };
  await document.fonts.ready;
  const q = new URLSearchParams(location.search);
  const W = +q.get("w") || innerWidth, H = +q.get("h") || innerHeight;   // the window print.py opened
  const P = JSON.parse(q.get("qd-print") || "{}");
  const inch = (P.pxPerMm || W / (booth.trim[0] * 25.4)) * 25.4, B = P.bleedPx || 0;
  const cv = document.querySelector(".qd-canvas");

  // 1. Base: one solid color (booths.tokens.json background.base), no gradient, no streaks.
  //    Dark only (2026-12-09): any other base color is an error, never drawn.
  if (base.color && base.color !== "var(--qd-color-background-default)")
    fail(`booth: the base is the dark page color only (booths.md section 3), not ${base.color}`);
  cv.style.background = "var(--qd-color-background-default)";

  // 2. Look: one hexagon look, vector, as a layer with no background. Centred where the wall feels balanced
  //    (look.center, in inches; default: the middle of the right third), which may be behind the TV, and drawn
  //    on a frame big enough to cover the whole piece from there, so it fills the full height with no cut edge.
  const svg = cv.querySelector("svg.qd-booth-look");
  Object.assign(svg.style, { position: "absolute", left: 0, top: 0, zIndex: 0, overflow: "hidden" });
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  if (look.preset !== null) {
    const preset = by(look.preset || "Generative-Cluster-Pattern");
    // Hexagon looks only, for now (booths.md section 3, 2026-12-09): any other pattern stops the build.
    // Their values may change inside each look's ranges (look.look), checked by renderPatternSvg.
    const allowed = (await (await fetch(BOOTH_TOKENS)).json()).background.looks.$value;
    if (!allowed.includes(preset.name.toLowerCase()))
      fail(`booth: ${preset.name} isn't a booth look; use a hexagon look: ${allowed.join(", ")} (booths.md section 3)`);
    // Pattern color (booths.md section 3, 2026-12-09): indigo by default; amaranth or teal only with the requester's
    // yes; one family per booth. A name the preset doesn't have is an error, never a silent indigo.
    const want = look.colorway || "Background → Indigo 900";
    const lcw = preset.colorways.findIndex((c) => c.name === want);
    if (lcw < 0) fail(`booth: colorway "${want}" is not in ${preset.name}`);
    if (!/\b(Indigo|Amaranth|Teal)\b/.test(want))
      fail(`booth: "${want}" isn't a booth color: indigo, amaranth or teal (booths.md section 3)`);
    const cx = B + (look.center ? look.center[0] : booth.trim[0] * 5 / 6) * inch;
    const cy = B + (look.center ? look.center[1] : booth.trim[1] / 2) * inch;
    const fw = 2 * Math.max(cx, W - cx), fh = 2 * Math.max(cy, H - cy);
    let g;
    try {
      g = renderPatternSvg(svg, tokens, preset, { layer: true, colorway: lcw, variant: look.variant, look: look.look,
        width: fw, height: fh, offsetX: cx - fw / 2, offsetY: cy - fh / 2 });
    } catch (e) { fail("booth: " + e.message); }   // a value outside the look's ranges stops the build
    g.__dx = cx - fw / 2; g.__dy = cy - fh / 2;
    g.classList.add("qd-booth-look__shapes");
    const blocks = content.map((id) => document.getElementById(id)).filter(Boolean).map((el) => el.getBoundingClientRect());
    const cvr = cv.getBoundingClientRect();
    fadeAround(g, blocks.map((r) => ({ left: r.left - cvr.left, right: r.right - cvr.left, top: r.top - cvr.top, bottom: r.bottom - cvr.top })),
      (look.clearIn ?? 2.5) * inch, (look.fadeIn ?? 8) * inch);
  }
  document.documentElement.dataset.boothReady = "1";   // print.py waits for this before it photographs
  return { W, H, inch, B };
}

// The heading at the largest booth step (booths.tokens.json type.titleSteps) whose longest word fits its
// column; never below the smallest step. Returns the size in pt and whether it fit.
export function fitHeading(el, columnPx, stepsPt, ptToPx) {
  const words = el.textContent.split(/\s+/).filter(Boolean);
  const keep = el.textContent, ws = el.style.whiteSpace;
  el.style.whiteSpace = "nowrap";
  const widest = (px) => { el.style.fontSize = px + "px"; let m = 0; for (const w of words) { el.textContent = w; m = Math.max(m, el.getBoundingClientRect().width); } return m; };
  const steps = [...stepsPt].sort((a, b) => b - a);
  let pick = steps[steps.length - 1], fit = false;
  for (const s of steps) if (widest(s * ptToPx) <= columnPx) { pick = s; fit = true; break; }
  el.textContent = keep; el.style.whiteSpace = ws; el.style.fontSize = pick * ptToPx + "px";
  return { pt: pick, fit };
}
