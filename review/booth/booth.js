// Booth background and guides (guidelines/print/booths.md, visual designer, 2026-11-27, 2026-12-09 and 2026-12-10).
//
//   <svg class="qd-booth-look"></svg>            first child of the .qd-canvas: the look, vector, drawn as a layer
//   <script type="module">
//     import { boothBackground } from "/review/booth/booth.js";
//     await boothBackground({ booth: BOOTH, look: { preset: "Look-1", colorway: "Indigo" },
//                             content: ["logo", "heading", ...] });
//   </script>
//
// BOOTH is the piece's trim in inches, for drawing the look. The keep-clear zones go separately into the page, in mm
// from the top left of the trim, from the vendor's spec, as
// <script type="application/json" id="qd-booth">{ "stands": true, "zones": [{ "name", "x", "y", "w", "h" }] }:
// print.py reads it to draw the guides and run the booth checks (review/README.md, Booths).
//
// The base is one solid color, the 800 of the look's own family (booths.tokens.json background.base, 2026-12-10),
// set on the .qd-canvas: no gradient and no Motion Streaks (2026-12-09). The look has sharp edges, so it's vector and stays sharp at any
// size. Nothing here paints a full-size high-resolution image, so a 10 ft wall renders in seconds.

const REPO = "/repo/brand-assets/patterns";
const BOOTH_TOKENS = "/repo/guidelines/print/booths.tokens.json";

// A rule broken in the page stops the build: the message goes on <html data-qd-booth-error>, where print.py
// reads it and stops, so a wrong color never ships as an empty or silently changed wall.
function fail(msg) {
  document.documentElement.setAttribute("data-qd-booth-error", msg);
  throw new Error(msg);
}

// Every hexagon that touches a content block (the logo, text, partner logos, the QR code and its line) is deleted:
// no clear space around it and no fade, so text never sits on a busy background and the rest stays at full
// strength (booths.md section 3; visual designer, 2026-12-10, replacing the 2.5 in clear space and 8 in fade).
function clearUnder(group, blocks) {
  const els = Array.from(group.querySelectorAll("circle, polygon, line, text, rect, path"));
  for (const el of els) {
    const b = el.getBBox();
    const cx = b.x + b.width / 2 + (group.__dx || 0), cy = b.y + b.height / 2 + (group.__dy || 0);
    const radius = Math.max(b.width, b.height) / 2;
    for (const r of blocks) {
      const dx = Math.max(r.left - cx, 0, cx - r.right), dy = Math.max(r.top - cy, 0, cy - r.bottom);
      if (Math.hypot(dx, dy) < radius) { el.remove(); break; }
    }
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

  // 1. Base: one solid color (booths.tokens.json background.base), no gradient, no streaks: the 800 of the look's
  //    own family, set by its colorway (visual designer, 2026-12-10; was the dark page color). The page can't pick
  //    another base: any base.color is an error, never drawn.
  if (base.color) fail(`booth: the base follows the look's colorway (booths.md section 3); don't pass base.color`);
  const baseFamily = look.preset === null ? "Indigo" : (look.colorway || "Indigo");
  const baseToken = (await (await fetch(BOOTH_TOKENS)).json()).background.base.color[baseFamily];
  if (!baseToken) fail(`booth: no base color for "${baseFamily}" in booths.tokens.json background.base`);
  cv.style.background = `var(--qd-color-${baseToken.replace(/[{}]/g, "").replace(/^color\./, "").replace(/\./g, "-")})`;

  // 2. Look: one of the six fixed booth looks, vector, as a layer with no background. Its values, colors and
  //    placement are fixed in its preset (booths.md section 3, 2026-12-10): it's centred at the preset's
  //    settings.booth.center (% of the piece), which may be behind the TV, and drawn on a frame big enough to
  //    cover the whole piece from there, so it fills the full height with no cut edge.
  const svg = cv.querySelector("svg.qd-booth-look");
  Object.assign(svg.style, { position: "absolute", left: 0, top: 0, zIndex: 0, overflow: "hidden" });
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  if (look.preset !== null) {
    const preset = by(look.preset || "Look-1");
    // The six fixed booth looks only (booths.md section 3, 2026-12-10): any other pattern stops the build, and
    // so does any change to a look's values or placement.
    const allowed = (await (await fetch(BOOTH_TOKENS)).json()).background.looks.$value;
    if (!allowed.includes(preset.name.toLowerCase()))
      fail(`booth: ${preset.name} isn't a booth look; use one of: ${allowed.join(", ")} (booths.md section 3)`);
    if (look.look != null || look.variant != null || look.center != null)
      fail(`booth: the booth looks are fixed: no look, variant or center options (booths.md section 3)`);
    // Pattern color (booths.md section 3): indigo by default; amaranth or teal only with the requester's yes; one
    // family per booth. A name the preset doesn't have is an error, never a silent indigo.
    const want = look.colorway || "Indigo";
    const lcw = preset.colorways.findIndex((c) => c.name === want);
    if (lcw < 0) fail(`booth: colorway "${want}" is not in ${preset.name}`);
    if (!/\b(Indigo|Amaranth|Teal)\b/.test(want))
      fail(`booth: "${want}" isn't a booth color: indigo, amaranth or teal (booths.md section 3)`);
    const [px, py] = preset.settings.booth.center;
    const cx = B + booth.trim[0] * px / 100 * inch, cy = B + booth.trim[1] * py / 100 * inch;
    const fw = 2 * Math.max(cx, W - cx), fh = 2 * Math.max(cy, H - cy);
    let g;
    try {
      g = renderPatternSvg(svg, tokens, preset, { layer: true, colorway: lcw, width: fw, height: fh,
        offsetX: cx - fw / 2, offsetY: cy - fh / 2 });
    } catch (e) { fail("booth: " + e.message); }
    g.__dx = cx - fw / 2; g.__dy = cy - fh / 2;
    g.classList.add("qd-booth-look__shapes");
    const blocks = content.map((id) => document.getElementById(id)).filter(Boolean).map((el) => el.getBoundingClientRect());
    const cvr = cv.getBoundingClientRect();
    clearUnder(g, blocks.map((r) => ({ left: r.left - cvr.left, right: r.right - cvr.left, top: r.top - cvr.top, bottom: r.bottom - cvr.top })));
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
