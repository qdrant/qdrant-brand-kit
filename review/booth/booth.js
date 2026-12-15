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
// The base is Gradient 1 in the look's own family: its 950 at the top, 800 in the middle, 600 at the bottom, top to
// bottom (booths.tokens.json background.base, visual designer, 2026-12-15; was one solid 800, 2026-12-10). It's drawn
// on a <canvas class="qd-booth-base">, the piece's one raster layer: print.py paints it small, enlarges it to the
// background's dpi and adds the grain there, so the gradient doesn't band. The look has sharp edges, so it's vector
// and stays sharp at any size. Nothing here paints a full-size high-resolution image, so a 10 ft wall renders in seconds.

const REPO = "/repo/brand-assets/patterns";
const BOOTH_TOKENS = "/repo/guidelines/print/booths.tokens.json";

// A rule broken in the page stops the build: the message goes on <html data-qd-booth-error>, where print.py
// reads it and stops, so a wrong color never ships as an empty or silently changed wall.
// OKLab, so the blend stays clean between stops, with no grey dip (booths.tokens.json background.base.blend).
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function toOklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromOklab([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193665 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(255 * gam(Math.max(0, Math.min(1, c)))));
}
// The base gradient on a canvas covering the piece (bleed included): evenly spaced stops, top to bottom, eased with
// smoothstep, no grain (print.py adds it at the delivered resolution).
function paintBase(cv, W, H, hexes) {
  const c = document.createElement("canvas");
  c.className = "qd-booth-base"; c.width = W; c.height = H;
  Object.assign(c.style, { position: "absolute", left: 0, top: 0, width: W + "px", height: H + "px", zIndex: 0 });
  const ctx = c.getContext("2d"), stops = hexes.map(toOklab), seg = stops.length - 1;
  for (let y = 0; y < H; y++) {
    let t = H > 1 ? y / (H - 1) : 0; t = t * t * (3 - 2 * t);
    const k = Math.min(seg - 1, Math.floor(t * seg)), f = t * seg - k, a = stops[k], b = stops[k + 1];
    const [r, g, bl] = fromOklab([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
    ctx.fillStyle = `rgb(${r},${g},${bl})`; ctx.fillRect(0, y, W, 1);
  }
  cv.prepend(c);
  return c;
}

// Motion Streaks on the gradient (booths.md section 3, visual designer, 2026-12-15): Motion-Streaks-Pattern-A's
// streaks, at its approved values, in the family's `background.streaks.step` (400), composited onto the base canvas,
// so they're part of the one raster image and get the grain and the banding check with it. They fade out softly
// around the content (smoothstep over `fadeShare` of the piece's short side), with no hard edge, so text, the logo
// and the QR code always sit on the calm gradient.
async function paintStreaks(base, family, conf, contentEls, cv) {
  const ms = await import(REPO + "/patterns/motion-streaks-pattern.js");
  const { makeFrame } = await import(REPO + "/patterns/effects.js");
  const preset = await (await fetch(`${REPO}/presets/${conf.preset.$value}.json`)).json();
  const W = base.width, H = base.height;
  const hex = getComputedStyle(document.documentElement).getPropertyValue(`--qd-color-${family.toLowerCase()}-${conf.step.$value}`).trim();
  if (!/^#[0-9a-f]{6}$/i.test(hex)) fail(`booth: no streak color ${family} ${conf.step.$value} in colors.css`);
  // The recipe paints streaks over a flat color; on black and on white it gives each pixel's streak alpha and color.
  const draw = (bg) => { const c = document.createElement("canvas"); ms.render(c, {}, preset, { from: bg, to: bg, streak: hex }, makeFrame(W, H));
    return c.getContext("2d").getImageData(0, 0, W, H).data; };
  const k0 = draw("#000000"), k1 = draw("#ffffff");
  const cr = cv.getBoundingClientRect(), sx = W / cr.width, sy = H / cr.height;
  const boxes = contentEls.map((e) => e.getBoundingClientRect())
    .map((r) => [(r.left - cr.left) * sx, (r.top - cr.top) * sy, (r.right - cr.left) * sx, (r.bottom - cr.top) * sy]);
  const R = conf.fadeShare.$value * Math.min(W, H);
  const ctx = base.getContext("2d"), img = ctx.getImageData(0, 0, W, H), g = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let d = Infinity;
    for (const [x0, y0, x1, y1] of boxes) d = Math.min(d, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)));
    const t = Math.min(1, d / R), f = t * t * (3 - 2 * t), i = (y * W + x) * 4;
    if (f <= 0) continue;
    for (let c = 0; c < 3; c++) {
      const a0 = 1 - (k1[i + c] - k0[i + c]) / 255; if (a0 <= 0) continue;
      const top = k0[i + c] / a0, a = a0 * f;
      g[i + c] = Math.round(g[i + c] * (1 - a) + top * a);
    }
  }
  ctx.putImageData(img, 0, 0);
}

function fail(msg) {
  document.documentElement.setAttribute("data-qd-booth-error", msg);
  throw new Error(msg);
}

// The look goes around the content's own shapes, not its boxes (booths.md section 3; visual designer, 2026-12-15,
// replacing "every hexagon that touches a content block", 2026-12-10): each letter of the heading and supporting
// text, and the logo's own shape, is drawn into a mask, grown by `clearEm` of its own size (booths.tokens.json
// look.glyphClear), and only hexagons that touch the mask are deleted. So the pattern runs between words and lines
// and never sits behind a letter, with no box-shaped hole. The QR code and anything else that isn't text or the
// logo keep the box rule: a QR code needs its quiet zone.
function clearUnder(group, items, cvr, W, H, clearEm) {
  const scale = Math.max(1, Math.max(W, H) / 2400);           // mask px per page px, enough to follow a letter
  const mw = Math.ceil(W / scale), mh = Math.ceil(H / scale);
  const mask = document.createElement("canvas"); mask.width = mw; mask.height = mh;
  const ctx = mask.getContext("2d");
  ctx.setTransform(1 / scale, 0, 0, 1 / scale, -cvr.left / scale, -cvr.top / scale);
  ctx.fillStyle = ctx.strokeStyle = "#000"; ctx.lineJoin = "round";
  for (const el of items) {
    if (el.tagName === "IMG" && el.classList.contains("qd-logo")) {          // the logo's own shape, grown all round
      const r = el.getBoundingClientRect(), grow = clearEm * r.height;
      for (let k = 0; k < 24; k++) { const t = (k / 24) * 2 * Math.PI;
        ctx.drawImage(el, r.left + grow * Math.cos(t), r.top + grow * Math.sin(t), r.width, r.height); }
      ctx.drawImage(el, r.left, r.top, r.width, r.height);
      continue;
    }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let textSeen = false;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const cs = getComputedStyle(n.parentElement), size = parseFloat(cs.fontSize);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.lineWidth = 2 * clearEm * size;
      const range = document.createRange();
      for (let i = 0; i < n.data.length; i++) {
        const ch = n.data[i]; if (!ch.trim()) continue;
        range.setStart(n, i); range.setEnd(n, i + 1);
        const r = range.getClientRects()[0]; if (!r) continue;
        const asc = ctx.measureText(ch).fontBoundingBoxAscent;
        ctx.fillText(ch, r.left, r.top + asc); ctx.strokeText(ch, r.left, r.top + asc); textSeen = true;
      }
    }
    if (!textSeen) { const r = el.getBoundingClientRect(); ctx.fillRect(r.left, r.top, r.width, r.height); }   // QR code, partner tiles: the box
  }
  // Summed-area table of the mask, so each hexagon is one lookup.
  const a = ctx.getImageData(0, 0, mw, mh).data, sat = new Float64Array((mw + 1) * (mh + 1));
  for (let y = 0; y < mh; y++) { let row = 0;
    for (let x = 0; x < mw; x++) { row += a[(y * mw + x) * 4 + 3] > 40 ? 1 : 0; sat[(y + 1) * (mw + 1) + x + 1] = sat[y * (mw + 1) + x + 1] + row; } }
  const hit = (x0, y0, x1, y1) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(mw, Math.ceil(x1)); y1 = Math.min(mh, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return false;
    return sat[y1 * (mw + 1) + x1] - sat[y0 * (mw + 1) + x1] - sat[y1 * (mw + 1) + x0] + sat[y0 * (mw + 1) + x0] > 0;
  };
  for (const el of Array.from(group.querySelectorAll("circle, polygon, line, text, rect, path"))) {
    const b = el.getBBox(), dx = group.__dx || 0, dy = group.__dy || 0;
    if (hit((b.x + dx) / scale, (b.y + dy) / scale, (b.x + b.width + dx) / scale, (b.y + b.height + dy) / scale)) el.remove();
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

  // 1. Base: Gradient 1 in the look's own family (booths.tokens.json background.base), set by its colorway: 950 at
  //    the top, 800 in the middle, 600 at the bottom (visual designer, 2026-12-15; was one solid 800, 2026-12-10).
  //    The page can't pick another base: any base.color or base.stops is an error, never drawn.
  if (base.color || base.stops) fail(`booth: the base follows the look's colorway (booths.md section 3); don't pass base colors`);
  const baseFamily = look.preset === null ? "Indigo" : (look.colorway || "Indigo");
  const baseTokens = (await (await fetch(BOOTH_TOKENS)).json()).background.base.stops[baseFamily];
  if (!baseTokens) fail(`booth: no base gradient for "${baseFamily}" in booths.tokens.json background.base.stops`);
  const cssVar = (t) => `--qd-color-${t.replace(/[{}]/g, "").replace(/^color\./, "").replace(/\./g, "-")}`;
  const rootStyle = getComputedStyle(document.documentElement);
  const hexes = baseTokens.map((t) => {
    const v = rootStyle.getPropertyValue(cssVar(t)).trim();
    if (!/^#[0-9a-f]{6}$/i.test(v)) fail(`booth: ${t} isn't a color in colors.css (${cssVar(t)})`);
    return v;
  });
  cv.style.background = `var(${cssVar(baseTokens[Math.floor(baseTokens.length / 2)])})`;   // under the canvas, the middle stop
  const baseCanvas = paintBase(cv, W, H, hexes);
  // 1b. Motion Streaks on the gradient, faded softly around the content (booths.tokens.json background.streaks).
  const streakConf = (await (await fetch(BOOTH_TOKENS)).json()).background.streaks;
  await paintStreaks(baseCanvas, baseFamily, streakConf, content.map((id) => document.getElementById(id)).filter(Boolean), cv);

  // 2. Look: one of the six fixed booth looks, vector, as a layer with no background. Its values, colors and
  //    placement are fixed in its preset (booths.md section 3, 2026-12-10): it's centred at the preset's
  //    settings.booth.center (% of the piece), which may be behind the TV, and drawn on a frame big enough to
  //    cover the whole piece from there, so it fills the full height with no cut edge.
  const svg = cv.querySelector("svg.qd-booth-look");
  Object.assign(svg.style, { position: "absolute", left: 0, top: 0, zIndex: 0, overflow: "hidden" });
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  // Counters and cabinets carry the gradient and its streaks only, no look (booths.tokens.json pieces.counter.look,
  // visual designer, 2026-12-15): the piece type comes from the page's qd-booth block.
  const pieceType = JSON.parse(document.getElementById("qd-booth")?.textContent || "{}").piece || "backwall";
  const pieceConf = (await (await fetch(BOOTH_TOKENS)).json()).pieces[pieceType];
  if (look.preset !== null && pieceConf?.look !== false) {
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
    const items = content.map((id) => document.getElementById(id)).filter(Boolean);
    const lookTokens = (await (await fetch(BOOTH_TOKENS)).json()).look;
    clearUnder(g, items, cv.getBoundingClientRect(), W, H, lookTokens.glyphClear.$value);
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
