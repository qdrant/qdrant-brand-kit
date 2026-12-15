// Runs inside a rendered website page (review.mjs passes it to page.evaluate). Records what the checks need:
// sections, headings, text and the color behind it, links, images, fonts and anything wider than the window.
// Mechanics only: no rule values live here. The probes ask the page's own CSS for the sizes and colors the rules
// name (the type scale's classes from web/lib/type.tsx, .web-link), so a change in the repo changes the check.
// Everything must stay inside this one function: Playwright sends its source to the page.

export function measure({ probes }) {
  const scrollY = window.scrollY
  const main = document.querySelector("main[data-web]")
  if (!main) return { error: "No main[data-web] on the page: is this a website page?" }
  const vw = window.innerWidth

  const short = (s, n = 60) => {
    const t = (s || "").replace(/\s+/g, " ").trim()
    return t.length > n ? t.slice(0, n - 1) + "…" : t
  }
  const visible = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return false
      if (parseFloat(cs.opacity) === 0) return false
    }
    return true
  }
  const opacity = (el) => {
    let o = 1
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity)
    return o
  }
  const decorative = (el) => !!el.closest("[aria-hidden='true'], svg, canvas, .sr-only, [hidden]")
  // The visible part of a rect once every ancestor that clips has cut it (page coordinates).
  const clipRect = (el, r) => {
    let { left, top, right, bottom } = r
    for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e)
      const cx = cs.overflowX !== "visible", cy = cs.overflowY !== "visible"
      if (!cx && !cy && cs.clipPath === "none") continue
      const b = e.getBoundingClientRect()
      if (cx || cs.clipPath !== "none") { left = Math.max(left, b.left); right = Math.min(right, b.right) }
      if (cy || cs.clipPath !== "none") { top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom) }
    }
    left = Math.max(left, 0); right = Math.min(right, vw)
    if (right - left < 1 || bottom - top < 1) return null
    return { x: left, y: top + scrollY, w: right - left, h: bottom - top }
  }
  const describe = (el) => {
    const tag = el.tagName.toLowerCase()
    const cls = [...el.classList].filter((c) => /^(web-|qd-)/.test(c)).slice(0, 2)
    return tag + (cls.length ? "." + cls.join(".") : "")
  }

  // Sections: the page's own <section>s, top-level ones only (a section inside a section is part of it).
  const allSections = [...main.querySelectorAll("section")].filter((s) => !s.parentElement.closest("section"))
  const sections = allSections.map((s, i) => {
    const cs = getComputedStyle(s)
    const r = s.getBoundingClientRect()
    const h = s.querySelector("h1, h2, h3")
    const kicker = s.querySelector(".font-mono.uppercase")
    // A section's padding the website's rules set apart from its 64px (web/guidelines.ts), by side: the rule's title,
    // or null.
    const innerOf = (sec) => sec && [...sec.children].filter((c) => !c.matches("[aria-hidden='true']") && getComputedStyle(c).position !== "absolute").pop()
    const opensWithCards = (sec) => !!innerOf(sec)?.firstElementChild?.matches(".web-grid")
    const prev = allSections[i - 1], next = allSections[i + 1]
    const isHero = (sec) => !!sec?.querySelector("h1")
    const exemptTop =
      s.dataset.paddingTop === "close" ? "The blog's posts read as one listing"
        : isHero(prev) && opensWithCards(s) ? "Cards right under the hero belong to it"
        : innerOf(s)?.firstElementChild?.matches("[data-web-header-cell]") ? "Section titles as cells"
        : prev?.classList.contains("web-quote-with-results") ? "Results and the lead quote as one section"
        : prev?.classList.contains("web-cta-visual") && s.classList.contains("web-footer") ? "The footer after a call to action with a graphic"
        : s.classList.contains("web-cta-visual") ? "A call to action with a graphic keeps its 104px"
        : null
    const exemptBottom =
      s.dataset.paddingBottom === "close" ? "The blog's posts read as one listing"
        : isHero(s) && opensWithCards(next) ? "Cards right under the hero belong to it"
        : s.classList.contains("web-quote-with-results") ? "Results and the lead quote as one section"
        : s.classList.contains("web-cta-visual") ? "A call to action with a graphic keeps its 104px"
        : null
    let kind = "content"
    if (s.classList.contains("web-navbar")) kind = "navbar"
    else if (s.querySelector("nav[aria-label='Footer']") || (i === allSections.length - 1 && s.querySelector("nav") && !s.querySelector("h1, h2"))) kind = "footer"
    else if (r.height < 100 && !s.querySelector("h1, h2, h3, h4, h5, h6")) kind = "bar"
    if (kind === "content" && s.querySelector("h1")) kind = "hero"
    return {
      index: i,
      kind,
      label:
        kind === "navbar" ? "Navbar" : kind === "footer" ? "Footer" : kind === "bar" ? short("Bar: " + s.textContent, 48)
          : short(h?.textContent || kicker?.textContent || s.textContent || "untitled", 48),
      top: r.top + scrollY,
      height: r.height,
      padTop: parseFloat(cs.paddingTop),
      padBottom: parseFloat(cs.paddingBottom),
      exemptTop,
      exemptBottom,
    }
  })
  const sectionOf = (el) => {
    const s = el.closest("section")
    let top = s
    while (top && top.parentElement.closest("section")) top = top.parentElement.closest("section")
    const i = allSections.indexOf(top)
    return i < 0 ? null : i
  }

  // Probes: elements with the type scale's classes, so the page's CSS gives the sizes at this width and theme.
  const probeBox = document.createElement("div")
  probeBox.setAttribute("aria-hidden", "true")
  probeBox.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none"
  main.appendChild(probeBox)
  const probe = (tag, cls) => {
    const el = document.createElement(tag)
    el.className = cls
    el.textContent = "Probe"
    probeBox.appendChild(el)
    const cs = getComputedStyle(el)
    return { size: parseFloat(cs.fontSize), weight: parseFloat(cs.fontWeight) }
  }
  const scale = {}
  for (const [name, cls] of Object.entries(probes.type)) scale["type." + name] = probe("h2", cls)
  for (const [name, cls] of Object.entries(probes.heading)) scale["heading." + name] = probe("h2", cls)

  // Headings.
  const headings = [...main.querySelectorAll("h1, h2, h3, h4, h5, h6")]
    .filter((h) => !probeBox.contains(h) && visible(h) && !decorative(h) && h.getBoundingClientRect().width > 0)
    .map((h) => {
      const cs = getComputedStyle(h)
      return {
        tag: h.tagName.toLowerCase(),
        size: parseFloat(cs.fontSize),
        weight: parseFloat(cs.fontWeight),
        family: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
        text: short(h.textContent, 60),
        section: sectionOf(h),
        inProduct: !!h.closest("[data-context='product']"),
        // A heading that holds a button is a disclosure's header (an FAQ's question, Radix's accordion): a control.
        control: !!h.querySelector("[data-slot='accordion-trigger'], button"),
        // A size the design lead kept off the scale on purpose, marked in the section (data-heading-scale="kept").
        kept: h.dataset.headingScale === "kept",
      }
    })

  // Text: every visible text node, with its line boxes and its color, for the contrast check against the background
  // render (the same page with all text transparent).
  const texts = []
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
  const seen = new Map()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim()) continue
    const el = n.parentElement
    if (!el || probeBox.contains(el) || decorative(el) || el.closest("script, style, noscript, textarea, input, select, option")) continue
    if (!visible(el)) continue
    const range = document.createRange()
    range.selectNodeContents(n)
    const rects = [...range.getClientRects()].map((r) => clipRect(el, r)).filter(Boolean).filter((r) => r.w >= 2 && r.h >= 4)
    if (!rects.length) continue
    let entry = seen.get(el)
    if (!entry) {
      const cs = getComputedStyle(el)
      const fill = cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color
      entry = {
        el: describe(el),
        text: "",
        color: fill,
        opacity: opacity(el),
        size: parseFloat(cs.fontSize),
        weight: parseFloat(cs.fontWeight),
        family: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
        style: cs.fontStyle,
        clipText: cs.backgroundClip === "text" || cs.webkitBackgroundClip === "text",
        section: sectionOf(el),
        inProduct: !!el.closest("[data-context='product']"),
        rects: [],
      }
      seen.set(el, entry)
      texts.push(entry)
    }
    entry.text = short(entry.text + " " + n.nodeValue, 50)
    entry.rects.push(...rects)
  }

  // Links: every link with its own words, and the colors the rules name, resolved where it sits.
  const links = []
  for (const a of main.querySelectorAll("a")) {
    if (probeBox.contains(a) || !visible(a) || decorative(a)) continue
    const own = [...a.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim())
    const words = short(a.textContent, 50)
    if (!words) continue
    const r = a.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) continue
    const p = a.parentElement
    const inline = [...p.childNodes].some((c) => c !== a && c.nodeType === 3 && c.nodeValue.trim())
    const resolve = (cls) => {
      const s = document.createElement("span")
      s.className = cls
      s.setAttribute("aria-hidden", "true")
      s.style.cssText = "position:absolute;visibility:hidden"
      p.appendChild(s)
      const c = getComputedStyle(s).color
      s.remove()
      return c
    }
    // The element that holds the link's words (a link's text is often in a span inside it).
    let textEl = a
    if (!own) {
      const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT)
      for (let t = w.nextNode(); t; t = w.nextNode()) if (t.nodeValue.trim()) { textEl = t.parentElement; break }
    }
    links.push({
      text: words,
      href: a.getAttribute("href"),
      cls: [...a.classList].filter((c) => /^web-/.test(c)),
      button: a.matches("[data-slot='button'], [role='button']") || !!a.closest("[data-slot='button']"),
      chrome: !!a.closest("nav, header, footer, [role='menu'], [data-slot='navigation-menu'], .web-navbar"),
      block: !!a.querySelector("div, p, h1, h2, h3, h4, h5, h6, li, img, svg:not(.web-arrow)") && a.textContent.trim().length > 0 && r.height > 40,
      inline,
      color: getComputedStyle(textEl).color,
      link: resolve("web-link"),
      parentColor: getComputedStyle(p).color,
      section: sectionOf(a),
      inProduct: !!a.closest("[data-context='product']"),
    })
  }

  // Images: <img>, <source>, SVG <image>, video posters and CSS backgrounds (on elements and their ::before/::after).
  const images = []
  const addImg = (url, el, how) => {
    if (!url || url === "none") return
    images.push({ url, how, el: describe(el), section: sectionOf(el), inProduct: !!el.closest("[data-context='product']") })
  }
  for (const img of main.querySelectorAll("img")) addImg(img.currentSrc || img.src, img, "img")
  for (const s of main.querySelectorAll("picture source")) addImg(s.srcset.split(" ")[0], s, "source")
  for (const im of main.querySelectorAll("image")) addImg(im.href?.baseVal || im.getAttribute("href"), im, "svg image")
  for (const v of main.querySelectorAll("video[poster]")) addImg(v.poster, v, "video poster")
  for (const el of main.querySelectorAll("*")) {
    for (const pseudo of [null, "::before", "::after"]) {
      const bg = getComputedStyle(el, pseudo).backgroundImage
      if (!bg || !bg.includes("url(")) continue
      for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) addImg(m[1], el, "css background" + (pseudo || ""))
    }
  }

  // Fonts: the families text asks for first, and how each face the page declares has loaded.
  const used = {}
  for (const t of texts) {
    const k = `${t.family}|${t.weight}|${t.style}`
    used[k] = (used[k] || 0) + 1
  }
  const faces = [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ""), weight: f.weight, style: f.style, status: f.status }))

  // Anything wider than the window that nothing clips: it makes the page scroll sideways or gets cut off.
  const overflow = []
  const doc = document.scrollingElement
  for (const el of main.querySelectorAll("*")) {
    if (probeBox.contains(el)) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 || (r.right <= vw + 0.5 && r.left >= -0.5)) continue
    if (getComputedStyle(el).position === "fixed") continue
    let clipped = false
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.overflowX !== "visible" || cs.clipPath !== "none") { clipped = true; break }
    }
    if (clipped) continue
    if (overflow.some((o) => o.node.contains(el))) continue
    overflow.push({ node: el, el: describe(el), text: short(el.textContent, 40), left: Math.round(r.left), right: Math.round(r.right), section: sectionOf(el) })
  }

  // Placeholders: a MediaFrame (web/lib/media-frame.tsx) still in the page.
  const placeholders = [...main.querySelectorAll("svg.lucide-image")]
    .map((svg) => svg.closest("div.grid"))
    .filter((d) => d && d.querySelector("[aria-hidden]") && visible(d))
    .map((d) => ({ el: describe(d), text: short(d.textContent, 30), section: sectionOf(d) }))

  probeBox.remove()
  return {
    theme: document.documentElement.getAttribute("data-theme"),
    viewport: { w: vw, h: window.innerHeight },
    scrollWidth: doc.scrollWidth,
    pageHeight: doc.scrollHeight,
    scale,
    sections,
    headings,
    texts,
    links,
    images,
    fonts: { used, faces },
    overflow: overflow.map(({ node: _n, ...o }) => o), // eslint-disable-line no-unused-vars
    placeholders,
  }
}

// Runs in a blank helper page: samples the background render (text made transparent) under each text's line boxes
// and returns the contrast of the text color over it. WCAG 2.x relative luminance; the text color's alpha (and the
// opacity of its ancestors) is blended over each sampled pixel first.
export async function contrastIn({ png, texts, dpr }) {
  const img = new Image()
  img.src = "data:image/png;base64," + png
  await img.decode()
  const c = document.createElement("canvas")
  c.width = img.width
  c.height = img.height
  const g = c.getContext("2d", { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const lin = (v) => {
    v /= 255
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  const lum = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b)
  const parse = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/)
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
    }
    // color(srgb r g b / a), from color-mix and friends
    const k = s.match(/color\(srgb ([^)]+)\)/)
    if (k) {
      const p = k[1].split(/[\s/]+/).filter(Boolean).map(Number)
      return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]
    }
    // oklab/oklch and others: let the canvas convert it.
    const t = document.createElement("canvas").getContext("2d")
    t.fillStyle = s
    t.fillRect(0, 0, 1, 1)
    const d = t.getImageData(0, 0, 1, 1).data
    return [d[0], d[1], d[2], d[3] / 255]
  }
  return texts.map((t) => {
    const [fr, fg, fb, fa] = parse(t.color)
    const a = fa * t.opacity
    const ratios = []
    let bgSum = [0, 0, 0]
    for (const r of t.rects) {
      const x0 = Math.max(0, Math.floor(r.x * dpr)), y0 = Math.max(0, Math.floor(r.y * dpr))
      const x1 = Math.min(c.width, Math.ceil((r.x + r.w) * dpr)), y1 = Math.min(c.height, Math.ceil((r.y + r.h) * dpr))
      if (x1 <= x0 || y1 <= y0) continue
      const data = g.getImageData(x0, y0, x1 - x0, y1 - y0).data
      const W = x1 - x0, H = y1 - y0
      const sx = Math.max(1, Math.floor(W / 24)), sy = Math.max(1, Math.floor(H / 6))
      for (let y = Math.floor(sy / 2); y < H; y += sy)
        for (let x = Math.floor(sx / 2); x < W; x += sx) {
          const i = (y * W + x) * 4
          const br = data[i], bg = data[i + 1], bb = data[i + 2]
          const tr = fr * a + br * (1 - a), tg = fg * a + bg * (1 - a), tb = fb * a + bb * (1 - a)
          const L1 = lum(tr, tg, tb), L2 = lum(br, bg, bb)
          ratios.push((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05))
          bgSum = [bgSum[0] + br, bgSum[1] + bg, bgSum[2] + bb]
        }
    }
    if (!ratios.length) return null
    ratios.sort((x, y) => x - y)
    const n = ratios.length
    // The 10th percentile: the text's worst stretch, without one stray pixel (a hairline, a star) deciding it.
    const at = (q) => ratios[Math.min(n - 1, Math.floor(q * n))]
    const hex = (v) => Math.round(v / n).toString(16).padStart(2, "0")
    const fgHex = "#" + [fr, fg, fb].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")
    return { low: at(0.1), median: at(0.5), min: ratios[0], fg: fgHex, bg: "#" + bgSum.map(hex).join(""), alpha: a }
  })
}

// Runs in a blank helper page: crops a render into the given boxes and returns each as PNG base64.
export async function cropIn({ png, boxes, dpr }) {
  const img = new Image()
  img.src = "data:image/png;base64," + png
  await img.decode()
  return boxes.map((b) => {
    const c = document.createElement("canvas")
    const y = Math.max(0, Math.round(b.y * dpr))
    const h = Math.min(img.height - y, Math.round(b.h * dpr))
    if (h < 1) return null
    c.width = img.width
    c.height = h
    c.getContext("2d").drawImage(img, 0, y, img.width, h, 0, 0, img.width, h)
    return c.toDataURL("image/png").split(",")[1]
  })
}
