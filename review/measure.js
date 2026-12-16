// Measures a rendered creative for review/check.py. review/render.py adds this script to every page.
// It only records what is on the page (positions, sizes, fonts, colors, files). Mechanics only:
// every rule and brand value is applied later by check.py, from the repo's own files.
(function () {
  // ?qd-bg=1: hide all text, so render.py can photograph what sits behind it (contrast check).
  if (new URLSearchParams(location.search).get("qd-bg")) {
    var st = document.createElement("style");
    st.textContent = "*{color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0!important}" +
      "svg.qd-icon{visibility:hidden!important}";
    document.head.appendChild(st);
  }
  function rect(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  function textRect(el) {
    // The box of the glyphs themselves, not the element (which may be wider).
    var range = document.createRange(), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    el.childNodes.forEach(function (n) {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      range.selectNodeContents(n);
      Array.prototype.forEach.call(range.getClientRects(), function (r) {
        if (!r.width) return;
        x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
        x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
      });
    });
    return x1 < x0 ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function visible(el) {
    var s = getComputedStyle(el), r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && +s.opacity > 0 && r.width > 0 && r.height > 0;
  }
  function role(el) {
    if (el.closest(".qd-button")) return "button";
    if (el.closest(".qd-book__card")) return "book";
    if (el.closest(".qd-headshot-card__name, .qd-headshot-circle__name")) return "speaker-name";
    if (el.closest(".qd-headshot-card__role, .qd-headshot-circle__role")) return "speaker-role";
    if (el.closest(".qd-card-body")) return "card-body"; // one step below supporting, in cards (visual designer, 2026-12-11)
    return "text";
  }
  function src(img) {
    try { return decodeURIComponent(new URL(img.currentSrc || img.src, location.href).pathname); }
    catch (e) { return img.getAttribute("src"); }
  }
  function run() {
    var canvas = document.querySelector(".qd-canvas");
    var out = { canvas: null, texts: [], images: [], logos: [], buttons: [], cards: [], circles: [], icons: [], books: [], blocks: [], code: [], fonts: {} };
    if (canvas) {
      out.canvas = rect(canvas);
      out.canvas.shape = canvas.dataset.shape || null;
      out.canvas.theme = canvas.closest("[data-theme]") ? canvas.closest("[data-theme]").dataset.theme : "dark";
      out.canvas.onPattern = !!canvas.closest(".qd-on-pattern") || canvas.classList.contains("qd-on-pattern");
      var scope = canvas;
      scope.querySelectorAll("*").forEach(function (el) {
        if (!visible(el)) return;
        var own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
        if (own && !["SCRIPT", "STYLE", "PRE"].includes(el.tagName)) {
          var s = getComputedStyle(el), tr = textRect(el);
          if (tr) out.texts.push({
            text: el.textContent.trim().replace(/\s+/g, " "), tag: el.tagName.toLowerCase(), cls: el.className || "",
            role: role(el), rect: tr, box: rect(el),
            nested: !!(el.parentElement && el.parentElement.closest("p, h1, h2, h3, h4, h5, h6, li, span, a, strong, em") && el.parentElement.closest(".qd-canvas")),
            inBox: !!el.closest(".qd-box--card, .qd-box--outline"),
            inCode: !!el.closest(".qd-code-block"), // code: checked as one block (brand-components/code-block)
            fontSize: parseFloat(s.fontSize), family: s.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
            weight: +s.fontWeight, stretch: s.fontStretch, transform: s.textTransform, align: s.textAlign,
            color: s.color, letterSpacing: s.letterSpacing, lineHeight: s.lineHeight
          });
        }
        if (el.tagName === "IMG") {
          var holder = el.closest(".qd-headshot-card__photo, .qd-headshot-circle__photo");
          // A headshot is cropped by its card or circle: measure what's visible, not the whole photo.
          var info = { src: src(el), rect: rect(holder || el), loaded: el.complete && el.naturalWidth > 0,
                       naturalWidth: el.naturalWidth, naturalHeight: el.naturalHeight, shown: rect(el),
                       cls: holder ? "headshot" : (el.className || ""), inBook: !!el.closest(".qd-book"),
                       inQr: !!el.closest(".qd-qr"), inLockup: !!el.closest(".qd-partner-lockup"),
                       filter: getComputedStyle(el).filter, boxShadow: getComputedStyle(el).boxShadow };
          // Source pixels across the shown width, for the print resolution check: an object-view-box crop
          // (Qbot) or object-fit: cover shows only part of the file (visual designer, 2026-11-20).
          var st = getComputedStyle(el), srcW = el.naturalWidth, srcH = el.naturalHeight;
          var vb = /inset\(([^)]*)\)/.exec(st.objectViewBox || "");
          if (vb) {
            var v = vb[1].trim().split(/\s+/).map(parseFloat);
            if (v.length === 1) v = [v[0], v[0], v[0], v[0]]; else if (v.length === 2) v = [v[0], v[1], v[0], v[1]]; else if (v.length === 3) v = [v[0], v[1], v[2], v[1]];
            srcW -= (v[1] || 0) + (v[3] || 0); srcH -= (v[0] || 0) + (v[2] || 0);
          }
          var r0 = el.getBoundingClientRect();
          if (st.objectFit === "cover" && r0.width && r0.height && srcW && srcH) {
            var k = Math.max(r0.width / srcW, r0.height / srcH);
            srcW = Math.min(srcW, r0.width / k);
          }
          info.sourceWidth = srcW;
          out.images.push(info);
          if (el.classList.contains("qd-logo") || /brand-assets\/logo\//.test(info.src)) out.logos.push(info);
        }
        if (el.classList.contains("qd-button")) out.buttons.push({ rect: rect(el), cls: el.className, text: el.textContent.trim(), inBook: !!el.closest(".qd-book") });
        if (el.classList.contains("qd-book__card")) out.books.push({ rect: rect(el), slide: !!el.closest(".qd-book--slide") });
        // The booth look (svg.qd-booth-look) is a pattern, not an icon (guidelines/print/booths.md section 3).
        if (el.tagName.toLowerCase() === "svg" && el.closest(".qd-canvas") === canvas && !el.closest("svg:not(:scope)") && !el.classList.contains("qd-booth-look")) {
          // Every inline SVG that isn't inside another one: icons should be svg.qd-icon (brand-assets/icons/).
          var s2 = getComputedStyle(el), shapes = el.querySelectorAll("path, circle, rect, line, polyline, polygon, ellipse");
          var filled = Array.prototype.some.call(shapes, function (p) {
            var f = getComputedStyle(p).fill; return f && f !== "none" && !/rgba\(.*,\s*0\)$/.test(f);
          });
          var nonScaling = Array.prototype.some.call(shapes, function (p) { return getComputedStyle(p).vectorEffect === "non-scaling-stroke"; });
          // An icon on a tile (.qd-icon-tile, 2026-12-16): its text is the card heading next to the tile, not inside it.
          var tile = el.closest(".qd-icon-tile");
          var row = tile ? tile.parentElement : el.parentElement, near = null;
          if (row) Array.prototype.forEach.call(row.querySelectorAll("*"), function (t) {
            if (near || t === el || el.contains(t) || (tile && tile.contains(t))) return;
            if (Array.prototype.some.call(t.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }))
              near = parseFloat(getComputedStyle(t).fontSize);
          });
          out.icons.push({
            rect: rect(el), cls: el.getAttribute("class") || "", isIcon: el.classList.contains("qd-icon"),
            viewBox: el.getAttribute("viewBox"), strokeWidth: el.getAttribute("stroke-width"),
            stroke: s2.stroke, color: s2.color, filled: filled, nonScaling: nonScaling,
            transform: s2.transform, filter: s2.filter, boxShadow: s2.boxShadow,
            inButton: !!el.closest(".qd-button"), onLightCard: !!el.closest(".qd-box--light-card"), textSize: near,
            inCode: !!el.closest(".qd-code-block"),
            tile: tile ? { rect: rect(tile), cls: tile.getAttribute("class") || "" } : null,
            inCard: !!el.closest(".qd-box--card"), inRow: !!el.closest(".qd-icon-row")
          });
        }
        // A code window, or a code block outside one: the piece checked for margins and the grid.
        if (el.classList.contains("qd-code-window") || (el.classList.contains("qd-code-block") && !el.closest(".qd-code-window")))
          out.code.push({ rect: rect(el), window: el.classList.contains("qd-code-window"), clip: rect(el.closest(".qd-code-window") ? el.closest(".qd-code-window") : el) });
        if (el.classList.contains("qd-headshot-card__photo")) out.cards.push({ rect: rect(el) });
        if ((el.classList.contains("qd-box--card") || el.classList.contains("qd-box--outline")) && !el.parentElement.closest(".qd-box--card, .qd-box--outline"))
          (out.boxes = out.boxes || []).push({ rect: rect(el) });
        if (el.classList.contains("qd-headshot-circle__photo")) out.circles.push({ rect: rect(el) });
      });
      Array.prototype.forEach.call(canvas.children, function (el) {
        if (visible(el)) out.blocks.push({ tag: el.tagName.toLowerCase(), cls: el.className || "", id: el.id || "", rect: rect(el) });
      });
    }
    out.fonts = {
      "Mona Sans": document.fonts.check('600 40px "Mona Sans"'),
      "Mona Sans Display": document.fonts.check('600 40px "Mona Sans Display"'),
      "Mona Sans Display Condensed": document.fonts.check('600 40px "Mona Sans Display Condensed"'),
      "Mona Sans Mono": document.fonts.check('400 40px "Mona Sans Mono"')
    };
    out.fontsUsed = Array.from(new Set(out.texts.map(function (t) { return t.family; })));
    var tag = document.createElement("script");
    tag.type = "application/json"; tag.id = "qd-measure";
    tag.textContent = JSON.stringify(out).replace(/</g, "\\u003c");
    document.body.appendChild(tag);
  }
  // A page that sizes its layout in script (guidelines/layout/book.js) sets data-qd-layout="pending" on <html>
  // and "done" when it finishes: wait for it, up to 10 s, so the measurement never runs mid-layout.
  function whenLaid(fn) {
    var t0 = Date.now();
    (function poll() {
      if (document.documentElement.dataset.qdLayout !== "pending" || Date.now() - t0 > 10000) fn();
      else setTimeout(poll, 100);
    })();
  }
  function start() { document.fonts.ready.then(function () { setTimeout(function () { whenLaid(run); }, 1500); }); }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
