// Fit and size up (guidelines section 11, rules 7, 10 and 11; primitives/typography/README.md, "Size up when
// there's room"; visual designer, 2026-12-10). Load it after canvas.js, at the end of the page. For every .qd-canvas:
//   1. Fit: when anything crosses the margins or safe zones, the gaps between groups (.qd-stack--between) tighten
//      from 2 x section toward 1 x section, then the button moves top-right beside the logo (rule 10; add
//      data-button-move="off" to the canvas to keep it in place). If it still doesn't fit, ask the person to cut copy.
//   2. Wide and ultrawide: supporting text 56 (H2), or 48 (H3) if 56 doesn't fit or the title would be less than
//      1.6 x the supporting size (an 11+ word title at 80).
//   3. Square, portrait and story, pattern-only creatives (data-size-up="on" on the canvas), only when the groups
//      kept their 2 x section gaps:
//      a. the title one step up (data-title-step="up"): 104 -> 128, 80 -> 104, 64 -> 80;
//      b. then the supporting text at 64 (H1), then 56 (H2), from 48 (H3).
//      A step is kept only if: nothing crosses the margins or safe zones; the title gains no line (story may gain
//      one); no title or paragraph ends with one word on its own line; the title stays at least 1.6 x the
//      supporting size. Never more than one title step.
// It writes the result on the canvas (data-title-step, data-supporting, --qd-between-k), so the sizes stay in
// typography.css and layout.css, and sets data-qd-layout on <html> ("pending", then "done") for review/measure.js.
// Re-run it after changing the content: window.qdSizeUp().
(function () {
  var TALL = { square: 1, portrait: 1, story: 1 };
  document.documentElement.dataset.qdLayout = "pending";

  function inside(canvas) {
    var c = canvas.getBoundingClientRect(), cs = getComputedStyle(canvas);
    var box = {
      top: c.top + parseFloat(cs.paddingTop), bottom: c.bottom - parseFloat(cs.paddingBottom),
      left: c.left + parseFloat(cs.paddingLeft), right: c.right - parseFloat(cs.paddingRight)
    };
    var els = canvas.querySelectorAll(".qd-title, .qd-supporting, .qd-button, .qd-icon, .qd-logo, [data-qd-keep-inside]");
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (r.bottom > box.bottom + 0.5 || r.right > box.right + 0.5 || r.top < box.top - 0.5 || r.left < box.left - 0.5) return false;
    }
    return true;
  }
  function lines(el) {
    var range = document.createRange(); range.selectNodeContents(el);
    var tops = {}, rects = range.getClientRects();
    for (var i = 0; i < rects.length; i++) tops[Math.round(rects[i].top)] = 1;
    return Object.keys(tops).length;
  }
  function widow(el) { // the last line holds a single word
    var tops = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = walk.nextNode())) {
      var re = /\S+/g, m;
      while ((m = re.exec(n.data))) {
        var r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        tops.push(Math.round(r.getBoundingClientRect().top));
      }
    }
    if (tops.length < 3) return false;
    var last = Math.max.apply(null, tops);
    return tops.filter(function (t) { return t === last; }).length === 1;
  }
  function titleSize(title) { return title ? parseFloat(getComputedStyle(title).getPropertyValue("--qd-title-size")) : Infinity; }

  // Rule 11: tighten the gaps between groups toward 1 x section; true when it fits.
  function tighten(canvas) {
    var ks = [2, 1.75, 1.5, 1.25, 1];
    for (var i = 0; i < ks.length; i++) {
      canvas.style.setProperty("--qd-between-k", ks[i]);
      if (inside(canvas)) return true;
    }
    return false;
  }
  // Rule 10: the button moves top-right, level with the logo.
  function moveButton(canvas) {
    if (canvas.dataset.buttonMove === "off") return false;
    var btn = canvas.querySelector(".qd-stack--between .qd-button:not(.qd-button--beside-logo)");
    var logo = canvas.querySelector(".qd-logo");
    if (!btn || !logo) return false;
    var holder = btn.parentElement;
    var row = document.createElement("div");
    row.className = "qd-stack qd-stack--row";
    row.style.justifyContent = "space-between";
    logo.parentElement.insertBefore(row, logo);
    row.appendChild(logo);
    btn.classList.add("qd-button--beside-logo");
    row.appendChild(btn);
    if (holder && holder !== row && !holder.children.length && !holder.textContent.trim()) holder.remove();
    return true;
  }
  function fit(canvas) {
    if (tighten(canvas)) return true;
    if (moveButton(canvas)) return tighten(canvas);
    return false;
  }

  function sizeUp(canvas) {
    var shape = canvas.dataset.shape, title = canvas.querySelector(".qd-title");
    var texts = [].slice.call(canvas.querySelectorAll(".qd-title, .qd-supporting"));
    delete canvas.dataset.titleStep; delete canvas.dataset.supporting;
    if (shape === "wide" || shape === "ultrawide") {
      if (titleSize(title) / 56 < 1.6) canvas.dataset.supporting = "48";
      if (!fit(canvas) && canvas.dataset.supporting !== "48") { canvas.dataset.supporting = "48"; fit(canvas); }
      return;
    }
    fit(canvas);
    var roomy = canvas.style.getPropertyValue("--qd-between-k").trim() === "2" && inside(canvas);
    if (!TALL[shape] || canvas.dataset.sizeUp !== "on" || !title || !roomy) return;
    var before = lines(title), extra = shape === "story" ? 1 : 0;
    var ok = function () { return inside(canvas) && !texts.some(widow); };
    // a. Title one step up.
    canvas.dataset.titleStep = "up";
    if (!(ok() && lines(title) <= before + extra)) delete canvas.dataset.titleStep;
    // b. Supporting text: 64, then 56.
    var steps = ["64", "56"];
    for (var i = 0; i < steps.length; i++) {
      canvas.dataset.supporting = steps[i];
      if (ok() && titleSize(title) / +steps[i] >= 1.6) return;
    }
    delete canvas.dataset.supporting;
  }

  function run() {
    document.querySelectorAll(".qd-canvas").forEach(sizeUp);
    document.documentElement.dataset.qdLayout = "done";
  }
  window.qdSizeUp = run;
  // A frame may never come in a headless print render (review/print.py lays out at 300 dpi, an A5 is about
  // 1800 x 2550 px), which left data-qd-layout "pending" and print.py with no measurements (5 of 6 runs). So run on
  // the next frame or after 50 ms, whichever comes first, once (visual designer, 2026-12-11).
  var ran = false;
  function once() { if (!ran) { ran = true; run(); } }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    requestAnimationFrame(once);
    setTimeout(once, 50);
  });
})();
