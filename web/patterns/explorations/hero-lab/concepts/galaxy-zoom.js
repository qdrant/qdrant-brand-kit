// Galaxy zoom — three.js points on a flat stage, nothing in 3D.
//
// The spiral galaxy of data points from "Quantized Galaxy", with a different lens. The cursor is a magnifier:
// a small patch of the galaxy is enlarged about 3.5 times inside a small circle, and the points just outside are
// squeezed into a thin band around it, like the curve of real glass, so nothing jumps. Under the glass, some of the
// points show what they are: numbers, the values of the vectors, which change now and then. A few at a time, picked
// so they never overlap and drawn at a readable size (2026-11-27). A readout beside the
// lens gives the zoom and the lens's position in the galaxy. Hovering the primary button zooms in further.
//
// Config (window.BG_CONFIG): { background: "#0B0F19", zoom: 3.5, lens: 36 (radius, CSS px), numbers: 5 (most at once) }
//
// Usage: const scene = mount(heroElement, options); ... scene.destroy();
import { createKit, responsive } from "../kit.js";

export const defaults = {"background": "#0B0F19", "zoom": 3.5, "lens": 42, "numbers": 5, "interactive": true, "clicks": true, "idleMotion": true, "boostOn": null, "labels": true, "pauseButton": false, "quietZone": null, "galaxy": {"x": 0.5, "y": 0.8, "size": 0.55}, "breakpoints": [{"maxWidth": 699, "galaxy": {"y": 0.93, "size": 1.05}, "lens": 36}]};

function mountOnce(hero, options) {
  const SpaceKit = createKit(hero, options);
  const ready = (async () => {
    const CFG = Object.assign({ background: "#0B0F19", zoom: 3.5, lens: 36, numbers: 5 }, options);
    const { hero } = SpaceKit;
    let THREE;
    try {
      THREE = await SpaceKit.loadThree();
      if (!SpaceKit.alive) return;
    } catch (err) {
      console.warn("Galaxy zoom: static fallback.", err);
      return SpaceKit.fallback();
    }
    const renderer = SpaceKit.renderer(THREE, { maxDpr: 2 });
    if (!renderer) return SpaceKit.fallback();

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);

    // ---- Background: the core's glow, the lens's glass and rim, grain ----------------------------------------
    const U = SpaceKit.baseUniforms(THREE, CFG.background);
    Object.assign(U, {
      u_mouse: { value: new THREE.Vector2(-999, -999) },
      u_lensR: { value: CFG.lens },
      u_zoom: { value: CFG.zoom },
      u_lens: { value: 0 },
      u_center: { value: new THREE.Vector2() },
      u_scale: { value: 600 },
    });
    const bg = SpaceKit.quad(THREE, U, /* glsl */ `
      ${SpaceKit.FS_HEAD}
      uniform vec2 u_mouse; uniform float u_lensR; uniform float u_lens; uniform vec2 u_center; uniform float u_scale;
      void main() {
        vec2 p = cssPos();
        float t = u_time;
        vec2 g = (p - u_center) / u_scale;
        g = mat2(cos(.16), -sin(.16), sin(.16), cos(.16)) * g;
        float e = length(vec2(g.x, g.y / .36));
        // The core's glow is the galaxy's, so the data's color; the stars are the space's (tone, 2026-11-27).
        // In Real the core's glow is warm, as a real galaxy's bulge of old stars (D_CORE, 2026-11-29).
        vec3 col = (mix(D_DEEP, D_CORE * .55, D_CORE_MIX) * (exp(-e * 3.) * .5 + exp(-e * 1.1) * .12) + mix(D_MAIN, D_CORE, D_CORE_MIX) * exp(-e * 9.) * .25) * D_GAIN;
        col += stars(p, 7., .08, 5., t, .3);
        // The glass: darker inside, so the numbers read; a fine rim and a faint outer halo.
        float d = length(p - u_mouse);
        float R = u_lensR;
        col *= mix(1., .32, smoothstep(R + 1., R - 1., d) * u_lens);
        col += D_HOT * exp(-pow((d - R) / .9, 2.)) * .55 * u_lens;
        col += D_MAIN * exp(-pow((d - R * 1.6) / 1., 2.)) * .12 * u_lens;
        // Four ticks on the rim, like a loupe's reticle.
        vec2 dd = p - u_mouse;
        float tick = (exp(-dd.x * dd.x / .5) + exp(-dd.y * dd.y / .5)) * step(R + 3., d) * step(d, R + 9.);
        col += D_HOT * tick * .5 * u_lens;
        gl_FragColor = finish(col, p, .5);
      }`);
    bg.renderOrder = 0;
    scene.add(bg);

    // ---- Numbers: an atlas of 64 short values in the mono font ------------------------------------------------
    // Drawn at 44px in 256 x 64 cells and shown at NUM_SIZE px wide, so the text reads at about 12px and stays sharp
    // at 2x (2026-11-27; it was 22px in 128 x 32 cells shown 46px wide, about 8px).
    const COLS = 8, ROWS = 8, CW = 256, CH = 64, FONT = 44, NUM_SIZE = 70;
    const NUM_W = 46, NUM_H = 16; // the space one number takes on screen, CSS px, for the overlap test
    const MAX_NUMS = 8; // slots in the shader; CFG.numbers can ask for fewer
    function atlas() {
      const c = document.createElement("canvas");
      c.width = COLS * CW;
      c.height = ROWS * CH;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `500 ${FONT}px ${SpaceKit.monoFont}`;
      let seed = 41;
      const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < COLS * ROWS; i++) {
        const v = (rand() - 0.42) * (rand() < 0.15 ? 2.4 : 1.2);
        const text = (v < 0 ? "−" : "") + Math.abs(v).toFixed(rand() < 0.5 ? 3 : 2);
        g.fillText(text, (i % COLS) * CW + CW / 2, Math.floor(i / COLS) * CH + CH / 2 + 1);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.flipY = false;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.anisotropy = 4;
      return tex;
    }
    const PU = {
      u_time: U.u_time, u_dpr: { value: 1 }, u_mouse: U.u_mouse, u_lensR: U.u_lensR, u_zoom: U.u_zoom, u_lens: U.u_lens,
      u_center: U.u_center, u_scale: U.u_scale, u_copy: U.u_copy, u_bg: U.u_bg, u_atlas: { value: null },
      u_pick: { value: new Float32Array(MAX_NUMS).fill(-1) }, u_pickA: { value: new Float32Array(MAX_NUMS) },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: PU,
      transparent: true,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aData;   // radius, angle, seed, arm
        attribute float aMag;
        attribute float aIdx;
        uniform float u_time; uniform float u_dpr; uniform vec2 u_mouse; uniform float u_lensR; uniform float u_zoom;
        uniform float u_lens; uniform vec2 u_center; uniform float u_scale; uniform vec4 u_copy;
        uniform float u_pick[${MAX_NUMS}]; uniform float u_pickA[${MAX_NUMS}];
        ${SpaceKit.DATA_GLSL}
        varying float vA; varying float vMag; varying float vNum; varying float vGlyph; varying float vIn; varying float vCore;
        void main() {
          float r = aData.x;
          float ang = aData.y + u_time * (.03 / (.12 + r));
          vec2 pos = vec2(cos(ang), sin(ang) * .36) * r * u_scale;
          float c = cos(-.16), s = sin(-.16);
          pos = vec2(c * pos.x - s * pos.y, s * pos.x + c * pos.y) + u_center;

          // The magnifier. Inside R / Z: enlarged Z times. From R / Z to R2: squeezed into the band from R to R2.
          float Z = mix(1., u_zoom, u_lens);
          float R = u_lensR, R2 = u_lensR * 1.6;
          vec2 d = pos - u_mouse;
          float L = length(d);
          float inner = R / Z;
          float inside = step(L, inner) * step(.02, u_lens);
          if (L < inner) pos = u_mouse + d * Z;
          else if (L < R2) pos = u_mouse + d / max(L, 1e-3) * (R + (L - inner) * (R2 - R) / (R2 - inner));

          // Under the glass, the points picked in JavaScript (pickNumbers) become numbers: a few, apart, inside the glass.
          float pickA = 0.;
          for (int k = 0; k < ${MAX_NUMS}; k++) pickA = max(pickA, step(abs(aIdx - u_pick[k]), .5) * u_pickA[k]);
          float num = inside * step(.001, pickA);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0., 1.);
          float calm = mix(.3, 1., smoothstep(.45, 1.2, length((pos - u_copy.xy) / u_copy.zw)));
          calm = mix(calm, 1., inside);
          float tw = .85 + .15 * sin(u_time * (.7 + aData.z) + aData.z * 50.);
          float base = (.16 + .84 * aMag) * tw * (.55 + .7 * smoothstep(1.1, .05, r));
          vA = mix(base, mix(.5 + .5 * aMag, pickA, num), inside) * calm;
          vMag = aMag;
          vNum = num;
          vIn = inside;
          vCore = D_CORE_MIX * smoothstep(.32, .04, r); // the bulge's points, warm in Real
          // Each number changes now and then, out of step with the others.
          vGlyph = mod(floor(aData.z * 977. + floor(u_time * .4 + aData.z * 13.)), 64.);
          float dotSize = (1.5 + aMag * 2.8) * mix(1., 1.6, inside);
          gl_PointSize = mix(dotSize, ${NUM_SIZE}., num) * u_dpr;
        }`,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D u_atlas; uniform vec3 u_bg;
        varying float vA; varying float vMag; varying float vNum; varying float vGlyph; varying float vIn; varying float vCore;
        ${SpaceKit.INK_GLSL}
        ${SpaceKit.DATA_GLSL}
        void main() {
          vec2 uv = gl_PointCoord;
          if (vNum > .5) {
            // The sprite is square; the number's cell is 4:1, centred vertically.
            float ty = (uv.y - .5) * 4. + .5;
            if (ty < 0. || ty > 1.) discard;
            float col = mod(vGlyph, 8.), row = floor(vGlyph / 8.);
            float a = texture2D(u_atlas, vec2((col + uv.x) / 8., (row + ty) / 8.)).a;
            // White, so they read over the galaxy in either tone (2026-11-27): neutral-50, the website's text color in
            // dark; in light, where white wouldn't show, neutral-900, kept where it's darker (blend "min").
          #ifdef HS_LIGHT
            gl_FragColor = vec4(mix(u_bg, vec3(20., 27., 37.) / 255., clamp(a * vA * 1.1, 0., 1.)), 1.);
          #else
            gl_FragColor = vec4(vec3(243., 243., 245.) / 255. * a * vA * 1.1, 1.);
          #endif
            return;
          }
          float m = smoothstep(.5, .12, length(uv - .5));
          vec3 c = mix(mix(D_DEEP, D_MAIN, .45 + .55 * vMag), D_HOT, clamp(vMag * .35 + vIn * .3, 0., 1.)) * D_GAIN;
          c = mix(c, D_CORE * D_GAIN * (.7 + .5 * vMag), vCore);
          gl_FragColor = vec4(hsInkOver(u_bg, c * m * vA * mix(1., .5, vIn)), 1.); // dots under the glass step back
        }`,
    });

    SpaceKit.blend(material, "min");
    let points = null, pData = null, pOrder = null, pR = null;
    const slots = Array.from({ length: MAX_NUMS }, () => ({ i: -1, a: 0, on: false, x: 0, y: 0 }));

    // ---- Which points show as numbers (2026-11-27) ------------------------------------------------------------
    // The same sums as the vertex shader, for the few points near the lens only (found by radius): a point under the
    // glass can become a number if its number fits inside the glass and clear of the others. The ones shown stay while
    // they fit; free slots take the points nearest the lens's center. Each fades in and out.
    const lerp = (a, b, k) => a + (b - a) * k;
    function magnified(i, t, mx, my, Z) {
      const r = pData[i * 4], ang = pData[i * 4 + 1] + t * (0.03 / (0.12 + r));
      const sc = U.u_scale.value, c = U.u_center.value;
      const x0 = Math.cos(ang) * r * sc, y0 = Math.sin(ang) * 0.36 * r * sc;
      const co = Math.cos(-0.16), si = Math.sin(-0.16);
      const dx = co * x0 - si * y0 + c.x - mx, dy = si * x0 + co * y0 + c.y - my;
      return [dx, dy];
    }
    const fits = (dx, dy, R) => Math.hypot(Math.abs(dx) + NUM_W / 2, Math.abs(dy) + NUM_H / 2) < R - 2;
    const apart = (s, x, y) => Math.abs(s.x - x) < NUM_W + 4 && Math.abs(s.y - y) < NUM_H + 2;
    function pickNumbers(t, dt) {
      if (!pData) return;
      const lens = U.u_lens.value, Z = lerp(1, U.u_zoom.value, lens), R = U.u_lensR.value, inner = R / Z;
      const mx = U.u_mouse.value.x, my = U.u_mouse.value.y;
      const want = lens > 0.02 ? Math.min(MAX_NUMS, Math.max(0, Math.round(CFG.numbers))) : 0;
      // The ones shown: still under the glass, still fitting, still clear of the earlier ones.
      slots.forEach((s, k) => {
        if (s.i < 0) return;
        const [dx, dy] = magnified(s.i, t, mx, my, Z);
        const L = Math.hypot(dx, dy);
        s.x = dx * Z; s.y = dy * Z;
        s.on = k < want && L < inner && fits(s.x, s.y, R) && !slots.some((o, j) => j < k && o.on && apart(o, s.x, s.y));
      });
      // Free slots take new points, nearest the center first.
      let free = slots.filter((s) => !s.on && s.a < 0.02).length;
      if (free && want && slots.filter((s) => s.on).length < want) {
        const c = U.u_center.value, sc = U.u_scale.value;
        const gx0 = (mx - c.x) / sc, gy0 = (my - c.y) / sc;
        const gx = Math.cos(0.16) * gx0 - Math.sin(0.16) * gy0, gy = (Math.sin(0.16) * gx0 + Math.cos(0.16) * gy0) / 0.36;
        const rm = Math.hypot(gx, gy), reach = inner / (0.36 * sc) + 0.01;
        let lo = 0, hi = pR.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (pR[m] < rm - reach) lo = m + 1; else hi = m; }
        const found = [];
        for (let n = lo; n < pR.length && pR[n] <= rm + reach; n++) {
          const i = pOrder[n];
          if (slots.some((s) => s.i === i)) continue;
          const [dx, dy] = magnified(i, t, mx, my, Z);
          const L = Math.hypot(dx, dy);
          if (L < inner && fits(dx * Z, dy * Z, R)) found.push([L, i, dx * Z, dy * Z]);
        }
        found.sort((a, b) => a[0] - b[0]);
        for (const [, i, x, y] of found) {
          if (!free || slots.filter((s) => s.on).length >= want) break;
          if (slots.some((s) => (s.on || s.a > 0.02) && apart(s, x, y))) continue;
          const s = slots.find((o) => !o.on && o.a < 0.02);
          Object.assign(s, { i, a: 0, on: true, x, y });
          free -= 1;
        }
      }
      const k = 1 - Math.exp(-dt * 9);
      slots.forEach((s, j) => {
        s.a += ((s.on ? 1 : 0) - s.a) * k;
        if (!s.on && s.a < 0.02) { s.i = -1; s.a = 0; }
        PU.u_pick.value[j] = s.i;
        PU.u_pickA.value[j] = s.a * 0.95;
      });
    }
    function build(W, H) {
      let seed = 11;
      const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand());
      const N = W * H > 700000 ? 52000 : 22000;
      const data = new Float32Array(N * 4), mags = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const u = rand();
        let r, a, arm = 0;
        if (u < 0.12) { r = Math.abs(gauss()) * 0.1; a = rand() * Math.PI * 2; }
        else if (u < 0.9) {
          arm = Math.floor(rand() * 3);
          r = 0.07 + Math.pow(rand(), 0.85) * 0.98;
          a = (arm * Math.PI * 2) / 3 + r * 5.2 + gauss() * (0.16 + 0.14 * (1 - r));
          r += gauss() * 0.02;
        } else { r = rand() * 1.15; a = rand() * Math.PI * 2; }
        data.set([Math.max(0, r), a, rand(), arm], i * 4);
        mags[i] = Math.pow(rand(), 4) * (u < 0.12 ? 1.4 : 1);
      }
      // Kept for pickNumbers: the points' data, and their indices sorted by radius.
      pData = data;
      pOrder = Uint32Array.from({ length: N }, (_, i) => i).sort((a, b) => data[a * 4] - data[b * 4]);
      pR = Float32Array.from(pOrder, (i) => data[i * 4]);
      slots.forEach((s) => { s.i = -1; s.a = 0; });
      if (points) { scene.remove(points); points.geometry.dispose(); }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute("aData", new THREE.BufferAttribute(data, 4));
      g.setAttribute("aMag", new THREE.BufferAttribute(mags, 1));
      g.setAttribute("aIdx", new THREE.BufferAttribute(Float32Array.from({ length: N }, (_, i) => i), 1));
      points = new THREE.Points(g, material);
      points.frustumCulled = false;
      points.renderOrder = 1;
      scene.add(points);
    }

    // The readout beside the lens.
    const readout = document.createElement("div");
    readout.className = "gz-readout";
    let readoutHtml = "";
    readout.setAttribute("aria-hidden", "true");
    SpaceKit.append(readout);

    let W = 1, H = 1, built = "";
    function layout() {
      ({ W, H } = SpaceKit.resize(THREE, renderer, U));
      PU.u_dpr.value = U.u_dpr.value;
      camera.right = W; camera.bottom = H; camera.updateProjectionMatrix();
      // Position: galaxy.x / galaxy.y place the core, galaxy.size is the disc's radius as a share of the width.
      U.u_center.value.set(W * CFG.galaxy.x, H * CFG.galaxy.y);
      U.u_scale.value = Math.min(W * CFG.galaxy.size, H * 1.05);
      U.u_lensR.value = CFG.lens;
      const key = W * H > 700000 ? "large" : "small";
      if (key !== built) { build(W, H); built = key; }
    }

    const pointer = SpaceKit.pointer((t) => [W * (CFG.galaxy.x + 0.3 * Math.sin(t * 0.08)), H * (CFG.galaxy.y + 0.06 * Math.sin(t * 0.13))]);
    const cta = SpaceKit.ctaHover();
    function render(t, dt) {
      pointer.update(t, dt);
      cta.update(dt);
      U.u_time.value = t;
      U.u_mouse.value.set(pointer.x, pointer.y);
      // The lens stays clear of the copy: it fades while the pointer is over the headline.
      const cp = U.u_copy.value;
      const overCopy = Math.hypot((pointer.x - cp.x) / cp.z, (pointer.y - cp.y) / cp.w) < 0.9;
      U.u_lens.value += ((overCopy ? 0 : 1) - U.u_lens.value) * (1 - Math.exp(-dt * 6));
      U.u_zoom.value = CFG.zoom + 2 * cta.v;
      // Readout: zoom and the lens's position in galaxy coordinates.
      const c = U.u_center.value, sc = U.u_scale.value;
      const dx = (pointer.x - c.x) / sc, dy = (pointer.y - c.y) / sc;
      const gx = Math.cos(0.16) * dx - Math.sin(0.16) * dy, gy = (Math.sin(0.16) * dx + Math.cos(0.16) * dy) / 0.36;
      const sign = (v) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(3);
      const html = `<b>×${U.u_zoom.value.toFixed(1)}</b><span>X ${sign(gx)}</span><span>Y ${sign(-gy)}</span>`;
      if (html !== readoutHtml) readout.innerHTML = readoutHtml = html; // only when it changes (performance, 2026-11-27)
      const R = U.u_lensR.value;
      readout.style.transform = `translate(${pointer.x + R * 1.6 + 8}px, ${pointer.y + R * 0.6}px)`;
      readout.style.opacity = U.u_lens.value.toFixed(2);
      pickNumbers(t, dt);
      renderer.render(scene, camera);
    }

    // The atlas waits for Geist Mono, so the numbers are drawn in it.
    try { await Promise.race([document.fonts.load(`500 ${FONT}px ${SpaceKit.monoFont}`), new Promise((r) => setTimeout(r, 2500))]); } catch {}
    if (!SpaceKit.alive) return;
    PU.u_atlas.value = atlas();
    layout();
    const loop = SpaceKit.run(render, { start: 40 });
    SpaceKit.observe(() => { layout(); loop.redraw(); });
    document.fonts?.ready.then(() => { if (!SpaceKit.alive) return; layout(); loop.redraw(); });
})();
  return { destroy: SpaceKit.destroy, setBoost: SpaceKit.setBoost, ready };
}

/** mount(container, options) -> { destroy(), setBoost(0..1), ready }. See README for every option. */
export const mount = responsive(mountOnce, defaults);
