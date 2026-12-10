#!/usr/bin/env node
// Review the website's pages before a PR: render every page in the studio at desktop, tablet and phone width, in dark
// and light, run the automatic checks, and write a report (JSON and Markdown), the renders, one image per section and
// contact sheets to a folder outside the repo. README.md (next to this file) says how to run it and what it checks.
//
// Mechanics only, like review/render.py: rule values come from the repo (the type scale's classes in web/lib/type.tsx,
// the section padding in primitives/spacing/spacing.css, .web-link in web/styles/web.css, the rules' titles in
// web/guidelines.ts). The page's own CSS resolves them at each width and theme.

import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"

import { chromium } from "playwright-core"

import { contrastIn, cropIn, measure } from "./measure.mjs"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, "../..")
const read = (p) => fs.readFileSync(path.join(REPO, p), "utf8")

// Test pages the review leaves out, with why.
// None since 2026-12-10, when the Resilience test page became the site's Resilience page.
const SKIP = {}

const HELP = `Review the website's pages: renders, automatic checks, report and contact sheets.

  pnpm review:web [options]

  --out DIR        where to write (outside the repo). Default: ~/qdrant-web-review/<date-time>
  --pages a,b      page slugs (default: every page in studio/lib/web-pages.ts${Object.keys(SKIP).length ? ` but ${Object.keys(SKIP).join(", ")}` : ""})
  --widths W,...   default 1440,1024,390
  --themes T,...   default dark,light
  --url URL        use this studio server instead of starting or finding one
  --port N         the port to look for a server on, or to start one on (default 3000; if another checkout serves
                   it, a free port from 3400)
  --jobs N         renders at once (default 3)
  --motion         render with motion on (default: reduced motion, so diagrams show their finished state)
  --keep-server    leave a server this run started running
`

const { values: opt } = parseArgs({
  options: {
    out: { type: "string" },
    pages: { type: "string" },
    widths: { type: "string", default: "1440,1024,390" },
    themes: { type: "string", default: "dark,light" },
    url: { type: "string" },
    port: { type: "string", default: "3000" },
    jobs: { type: "string", default: "3" },
    motion: { type: "boolean", default: false },
    "keep-server": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
})
if (opt.help) {
  process.stdout.write(HELP)
  process.exit(0)
}

// ---------------------------------------------------------------------------------------------------------------------
// What to review

function allPages() {
  const dir = path.join(REPO, "studio/app/pages")
  const slugs = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  // The order and names of studio/lib/web-pages.ts (the studio's Pages), then any route it doesn't list.
  const listed = [...read("studio/lib/web-pages.ts").matchAll(/href: "\/pages\/([^"]+)", label: "([^"]+)"/g)]
  const names = Object.fromEntries(listed.map((m) => [m[1], m[2]]))
  const order = [...listed.map((m) => m[1]).filter((s) => slugs.includes(s)), ...slugs.filter((s) => !names[s])]
  return order.map((slug) => ({ slug, name: names[slug] || slug }))
}
const PAGES = allPages().filter((p) => (opt.pages ? opt.pages.split(",").includes(p.slug) : !SKIP[p.slug]))
// The Demo page's slug, which the raster check's exemption for its six screenshots (DEMOS) depends on:
// studio/app/pages/demo/. If the page is built under another slug, change it here, or its screenshots fail. The
// report and the log say when no page has this slug.
const DEMO_PAGE = "demo"
const NO_DEMO_PAGE = !allPages().some((p) => p.slug === DEMO_PAGE)
if (opt.pages) {
  for (const s of opt.pages.split(",")) if (!PAGES.some((p) => p.slug === s)) fail(`No page "${s}" in studio/app/pages/`)
}
const WIDTHS = opt.widths.split(",").map(Number)
const THEMES = opt.themes.split(",")
// The window's height at each width: a laptop, a tablet held sideways, a phone.
const heightFor = (w) => (w >= 1280 ? 900 : w >= 768 ? 768 : 844)

// The type scale's classes, from web/lib/type.tsx: type.h1–h6 and heading.page/section/statement/card.
function typeProbes() {
  const src = read("web/lib/type.tsx")
  const block = (name) => src.slice(src.indexOf(`export const ${name} = {`), src.indexOf("} as const", src.indexOf(`export const ${name} = {`)))
  const type = {}
  for (const m of block("type").matchAll(/^\s*(h[1-6]):\s*"([^"]+)"/gm)) type[m[1]] = m[2]
  const heading = {}
  for (const m of block("heading").matchAll(/^\s*(\w+):\s*(`[^`]+`|"[^"]+")/gm)) {
    heading[m[1]] = m[2].slice(1, -1).replace(/\$\{type\.(\w+)\}/g, (_, k) => type[k] ?? "")
  }
  if (Object.keys(type).length < 6 || !heading.page) fail("Couldn't read the type scale from web/lib/type.tsx; has it moved?")
  return { type, heading }
}
const PROBES = typeProbes()

// The section padding, from primitives/spacing/spacing.css.
function sectionPadding() {
  const css = read("primitives/spacing/spacing.css")
  const v = (n) => Number(css.match(new RegExp(`--qd-layout-section-padding-${n}:\\s*(\\d+)px`))?.[1])
  const min = v("min"), max = v("max")
  if (!min || !max) fail("Couldn't read --qd-layout-section-padding-min/max from primitives/spacing/spacing.css")
  return { min, max }
}
const PADDING = sectionPadding()

// The rules each check cites, by their titles in web/guidelines.ts. A title that's gone shows as missing in the report.
const GUIDE = read("web/guidelines.ts")
const RULES = {
  errors: { title: "The page runs without errors", source: "browser console and network" },
  scroll: { title: "Use the breakpoints from the primitives", group: "Foundations" },
  contrast: { title: "Follow the color guidelines' contrast steps", group: "Color", extra: "WCAG 2.x AA: 4.5:1, 3:1 for large text" },
  raster: { title: "Supporting visuals are code; people and demos can be media", group: "Content and originality" },
  fonts: { title: "Mona Sans, with ss05 and ss06 on, in the type set's sizes.", group: "Type", intro: true },
  padding: { title: "Lay out on a 1200px container", group: "Foundations" },
  headings: { title: "Headings from 56px, in Medium (a trial)", group: "Type" },
  h1: { title: "A page's H1 is always the page heading", group: "Type" },
  links: { title: "Links are indigo", group: "Color" },
  placeholder: { title: "Pages are built from the library", group: "Foundations", extra: "web/AGENTS.md: never ship a placeholder" },
  theme: { title: "A page is all dark or all light", group: "Foundations" },
}
for (const r of Object.values(RULES)) {
  if (!r.group) continue
  r.missing = !GUIDE.includes(r.intro ? `intro: "${r.title}"` : `title: "${r.title}"`)
}

// ---------------------------------------------------------------------------------------------------------------------
// Where to write

const stamp = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-")
const OUT = path.resolve(opt.out ? opt.out.replace(/^~(?=$|\/)/, os.homedir()) : path.join(os.homedir(), "qdrant-web-review", stamp))
if (OUT === REPO || OUT.startsWith(REPO + path.sep)) fail(`--out is inside the repo (${OUT}). Renders and reports go in a folder outside it.`)
fs.mkdirSync(OUT, { recursive: true })

// ---------------------------------------------------------------------------------------------------------------------
// Chrome and the studio server

function findChrome() {
  const which = (n) => {
    try {
      return execFileSync("which", [n], { encoding: "utf8" }).trim()
    } catch {
      return null
    }
  }
  const candidates = [
    process.env.QD_CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].map(which),
  ]
  const found = candidates.find((c) => c && fs.existsSync(c))
  if (found) return found
  try {
    if (fs.existsSync(chromium.executablePath())) return chromium.executablePath()
  } catch {
    /* no bundled browser */
  }
  fail("No Chrome or Chromium found. Install Google Chrome, or set QD_CHROME to its path.")
}

async function answers(base) {
  try {
    const r = await fetch(base + "/pages/" + PAGES[0].slug, { redirect: "manual", signal: AbortSignal.timeout(180000) })
    return r.status < 500
  } catch {
    return false
  }
}
function listening(port) {
  try {
    return execFileSync("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"], { encoding: "utf8" }).trim().split("\n")[0] || null
  } catch {
    return null
  }
}
// The folder the server on a port runs from, so a server from another checkout is never reviewed by mistake.
function serverDir(pid) {
  try {
    const out = execFileSync("lsof", ["-a", "-p", pid, "-d", "cwd", "-Fn"], { encoding: "utf8" })
    return out.split("\n").find((l) => l.startsWith("n"))?.slice(1) ?? null
  } catch {
    return null
  }
}
const ours = (dir) => dir === REPO || dir === path.join(REPO, "studio")

let started = null
async function server() {
  if (opt.url) return { base: opt.url.replace(/\/$/, ""), how: "given with --url" }
  const want = Number(opt.port)
  const pid = listening(want)
  if (pid) {
    const dir = serverDir(pid)
    if (dir === null || ours(dir)) {
      if (await answers(`http://localhost:${want}`)) return { base: `http://localhost:${want}`, how: dir ? "reused (this checkout)" : "reused (couldn't tell its folder)" }
    } else {
      log(`Port ${want} is served from ${dir}, another checkout: starting this one's.`)
    }
  }
  let port = pid ? 3400 : want
  while (listening(port)) port++
  log(`Starting the studio (pnpm dev) on port ${port}…`)
  const logFile = path.join(OUT, "dev-server.log")
  const fd = fs.openSync(logFile, "w")
  started = spawn("pnpm", ["dev"], { cwd: REPO, env: { ...process.env, PORT: String(port) }, detached: true, stdio: ["ignore", fd, fd] })
  const base = `http://localhost:${port}`
  const until = Date.now() + 180000
  while (Date.now() < until) {
    if (started.exitCode !== null) fail(`The dev server stopped; see ${logFile}`)
    if (await answers(base)) return { base, how: `started on port ${port}` }
    await new Promise((r) => setTimeout(r, 1000))
  }
  fail(`The dev server didn't answer in 3 minutes; see ${logFile}`)
}
function stopServer() {
  if (started && !opt["keep-server"] && started.exitCode === null) {
    try {
      process.kill(-started.pid, "SIGTERM")
    } catch {
      /* already gone */
    }
  }
}
process.on("SIGINT", () => {
  stopServer()
  process.exit(130)
})

// ---------------------------------------------------------------------------------------------------------------------
// One render: a page at a width and theme

const CHUNK = 4000 // full-page screenshots in slices, stitched: Chrome repeats content past ~16k px in one capture

async function shoot(page, helper, height, w) {
  const parts = []
  for (let y = 0; y < height; y += CHUNK) {
    const h = Math.min(CHUNK, height - y)
    parts.push({ y, h, png: (await page.screenshot({ fullPage: true, clip: { x: 0, y, width: w, height: h } })).toString("base64") })
  }
  if (parts.length === 1) return Buffer.from(parts[0].png, "base64")
  const b64 = await helper.evaluate(
    async ({ parts, w, height }) => {
      const c = document.createElement("canvas")
      c.width = w
      c.height = height
      const g = c.getContext("2d")
      for (const p of parts) {
        const img = new Image()
        img.src = "data:image/png;base64," + p.png
        await img.decode()
        g.drawImage(img, 0, p.y)
      }
      return c.toDataURL("image/png").split(",")[1]
    },
    { parts, w, height }
  )
  return Buffer.from(b64, "base64")
}

async function render(browser, base, pg, width, theme) {
  const id = `${pg.slug}-${width}-${theme}`
  const ctx = await browser.newContext({
    viewport: { width, height: heightFor(width) },
    deviceScaleFactor: 1,
    reducedMotion: opt.motion ? "no-preference" : "reduce",
    colorScheme: theme === "light" ? "light" : "dark",
  })
  // The studio's theme provider (next-themes) reads it from localStorage "theme".
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem("theme", t)
    } catch {
      /* private mode */
    }
  }, theme)
  const page = await ctx.newPage()
  const events = []
  const types = {}
  page.on("console", (m) => m.type() === "error" && events.push({ kind: "console", text: m.text(), at: m.location()?.url }))
  page.on("pageerror", (e) => events.push({ kind: "pageerror", text: e.message }))
  page.on("requestfailed", (r) => {
    const why = r.failure()?.errorText || ""
    if (!/ERR_ABORTED/.test(why)) events.push({ kind: "request", text: `${why}: ${r.url()}` })
  })
  page.on("response", (r) => {
    if (r.status() >= 400) events.push({ kind: "http", text: `${r.status()}: ${r.url()}` })
    if (r.request().resourceType() === "image") types[r.url()] = r.headers()["content-type"] || ""
  })

  await page.goto(`${base}/pages/${pg.slug}`, { waitUntil: "load", timeout: 180000 })
  await page.waitForSelector("main[data-web]", { timeout: 60000 })
  // Only the website's page: hide the studio around it (its top bar, the Pages bar, Next's dev button), and let sticky
  // parts stop at the top as they would on the site.
  await page.evaluate(() => {
    const main = document.querySelector("main[data-web]")
    for (let e = main; e && e !== document.body; e = e.parentElement) {
      for (const s of e.parentElement.children) if (s !== e && s.tagName !== "SCRIPT") s.style.setProperty("display", "none", "important")
    }
    main.parentElement.style.setProperty("--web-sticky-top", "0px")
    const st = document.createElement("style")
    st.textContent = "nextjs-portal{display:none!important}"
    document.head.appendChild(st)
  })
  await page.evaluate(() => document.fonts.ready)
  // Scroll through once, so everything that draws on screen (canvas scenes, reveals, lazy images) has drawn.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8)
    for (let y = 0; y < document.scrollingElement.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 120))
    }
    window.scrollTo(0, 0)
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1200)

  const m = await page.evaluate(measure, { probes: PROBES })
  if (m.error) throw new Error(`${id}: ${m.error}`)
  const helper = await ctx.newPage()
  await helper.setContent("<!doctype html><title>helper</title>")
  const full = await shoot(page, helper, m.pageHeight, width)
  // The same page with every text transparent: what's behind the text, for contrast.
  await page.addStyleTag({
    content:
      "main[data-web] *, main[data-web] *::before, main[data-web] *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important }",
  })
  await page.waitForTimeout(150)
  const bg = await shoot(page, helper, m.pageHeight, width)

  const contrast = await helper.evaluate(contrastIn, { png: bg.toString("base64"), texts: m.texts, dpr: 1 })
  m.texts.forEach((t, i) => (t.contrast = contrast[i]))
  const crops = await helper.evaluate(cropIn, { png: full.toString("base64"), boxes: m.sections.map((s) => ({ y: s.top, h: s.height })), dpr: 1 })
  await ctx.close()

  const dir = path.join(OUT, "renders", pg.slug)
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, `${id}.png`)
  fs.writeFileSync(file, full)
  const sdir = path.join(OUT, "sections", pg.slug, `${width}-${theme}`)
  fs.mkdirSync(sdir, { recursive: true })
  m.sections.forEach((s, i) => {
    if (!crops[i]) return
    s.file = path.join(sdir, `${String(i).padStart(2, "0")}-${slug(s.label || s.kind)}.png`)
    fs.writeFileSync(s.file, Buffer.from(crops[i], "base64"))
  })
  return { page: pg.slug, name: pg.name, width, theme, file, m, events, types }
}

// ---------------------------------------------------------------------------------------------------------------------
// The checks: each turns a render into findings. A finding: check, severity (fail or warn), where, what, a detail.

const RASTER = /\.(png|jpe?g|webp|avif|gif|bmp)(\?|#|$)/i
// Photos of people stay photos, and so do the Demo page's six screenshots, loaded from qdrant.tech (design lead,
// 2026-12-02): only these folders on qdrant.tech pass the raster check, and the demo screenshots only on the Demo
// page, so any other screenshot or an icon from the site still fails.
const PEOPLE = [
  "/img/stars/",
  "/img/stars-program/hero-portrait-",
  "/img/customers/",
  "/img/leadership/",
  "/img/about-us/team",
  "/img/carousel/qdrant-people-",
]
const DEMOS = [0, 1, 2, 3, 4, 5].map((n) => `/img/demos/demo-${n}.png`)
const near = (a, b) => {
  const p = (s) => (s.match(/[\d.]+/g) || []).map(Number)
  const x = p(a), y = p(b)
  if (x.length < 3 || y.length < 3) return a === b
  return Math.abs(x[0] - y[0]) <= 2 && Math.abs(x[1] - y[1]) <= 2 && Math.abs(x[2] - y[2]) <= 2 && Math.abs((x[3] ?? 1) - (y[3] ?? 1)) <= 0.02
}

function checks(r) {
  const { m } = r
  const out = []
  const sec = (i) => (i == null ? null : { index: i, label: m.sections[i]?.label, kind: m.sections[i]?.kind })
  // `what` may hold "{}" for the item (a text, a heading): findings that differ only by item are listed as one.
  const add = (check, severity, section, what, detail, item) => out.push({ check, severity, section: sec(section), what, detail, item })

  // The theme the render asked for.
  if (m.theme !== r.theme) add("theme", "fail", null, `The page rendered in ${m.theme}, not ${r.theme}: the studio's theme wasn't applied, so this render's checks are unreliable`)

  // Console and page errors, failed requests.
  for (const e of r.events) {
    const text = e.text.replace(/\s+/g, " ").slice(0, 300)
    if (e.kind === "pageerror") add("errors", "fail", null, `Page error: ${text}`)
    else if (e.kind === "http") add("errors", "fail", null, `Request failed with ${text}`)
    else if (e.kind === "request") add("errors", "fail", null, `Request failed: ${text}`)
    else if (!/^Failed to load resource/.test(text)) add("errors", "fail", null, `Console error: ${text}`)
  }

  // Sideways scroll, and anything past the window's edge that nothing clips.
  if (m.scrollWidth > m.viewport.w + 1) add("scroll", "fail", null, `The page scrolls sideways`, `${m.scrollWidth}px wide in a ${m.viewport.w}px window`)
  for (const o of m.overflow) {
    add("scroll", "fail", o.section, `\`${o.el}\`${o.text ? ` "${o.text}"` : ""} runs past the window's edge`, `from ${o.left} to ${o.right}px in ${m.viewport.w}px`)
  }

  // Text contrast, WCAG AA.
  for (const t of m.texts) {
    if (!t.contrast) continue
    const large = t.size >= 24 || (t.size >= 18.66 && t.weight >= 700)
    const need = large ? 3 : 4.5
    const where = t.inProduct ? " in a product screen" : ""
    if (t.clipText) {
      add("contrast", "warn", t.section, `Gradient text {}${where}: contrast can't be measured`, null, `"${t.text}"`)
      continue
    }
    if (t.contrast.low < need) {
      // A product screen is a picture of the product, scaled down: its own colors are the design system's, so a miss
      // there is worth a look, not a page failure.
      add(
        "contrast",
        t.inProduct ? "warn" : "fail",
        t.section,
        `Text {}${where} under ${need}:1`,
        `${t.contrast.low.toFixed(2)}:1 at its worst (median ${t.contrast.median.toFixed(2)}:1), ${t.contrast.fg}${t.contrast.alpha < 0.999 ? ` at ${Math.round(t.contrast.alpha * 100)}%` : ""} on about ${t.contrast.bg}, ${t.size}px/${t.weight}`,
        `\`${t.el}\` "${t.text}"`
      )
    }
  }

  // Raster images. The exceptions: blog thumbnails (web/assets/blog, on the blog and a post), GitHub avatars, and,
  // loaded from qdrant.tech (design lead, 2026-12-02), photos of people (the Stars, community members, the About
  // page's team) and the Demo page's six screenshots, on the Demo page only. Nothing else loads from qdrant.tech.
  const blogPage = r.page === "blog" || r.page === "blog-post"
  for (const im of m.images) {
    const url = im.url
    let u
    try {
      u = new URL(url, "http://x")
    } catch {
      continue
    }
    const inner = u.pathname === "/_next/image" ? u.searchParams.get("url") || "" : u.pathname
    const type = r.types[url] || ""
    const raster = url.startsWith("data:") ? /^data:image\/(png|jpe?g|webp|avif|gif)/i.test(url) : RASTER.test(inner) || /image\/(png|jpe?g|webp|avif|gif)/.test(type)
    if (!raster) continue
    if (u.hostname === "avatars.githubusercontent.com") continue
    if (u.hostname === "qdrant.tech" && PEOPLE.some((p) => inner.startsWith(p))) continue
    if (u.hostname === "qdrant.tech" && r.page === DEMO_PAGE && DEMOS.includes(inner)) continue
    if (inner.includes("/web/assets/blog/") && blogPage) continue
    const name = url.startsWith("data:") ? url.slice(0, 40) + "…" : inner.split("/").slice(-3).join("/")
    add("raster", "fail", im.section, `Raster image ${name} (${im.how} on \`${im.el}\`)${im.inProduct ? " in a product screen" : ""}`, null)
  }

  // Fonts: every face the page declares loads, and the family text asks for first is one the page loads.
  const generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|-apple-system|emoji|math)$/i
  const byFamily = {}
  for (const f of m.fonts.faces) (byFamily[f.family.toLowerCase()] ||= []).push(f)
  for (const f of m.fonts.faces) if (f.status === "error") add("fonts", "fail", null, `Font face ${f.family} ${f.weight} ${f.style} failed to load`)
  const families = new Map()
  for (const [k, n] of Object.entries(m.fonts.used)) {
    const fam = k.split("|")[0]
    families.set(fam, (families.get(fam) || 0) + n)
  }
  for (const [fam, n] of families) {
    if (generic.test(fam)) {
      add("fonts", "fail", null, `${n} text element(s) set in the generic ${fam}, not a Mona Sans face`)
      continue
    }
    const faces = byFamily[fam.toLowerCase()]
    if (!faces) add("fonts", "fail", null, `${n} text element(s) ask for "${fam}", which the page never loads: they show in a fallback font`)
    else if (!faces.some((f) => f.status === "loaded")) add("fonts", "fail", null, `"${fam}" is declared but not loaded (${n} text element(s))`)
    else if (!/mona/i.test(fam)) add("fonts", "warn", null, `${n} text element(s) in "${fam}", not a Mona Sans face`)
  }

  // Section padding: 80px minimum (spacing.css), 120px maximum. Chrome (the navbar, bars, the footer's bottom) is left
  // out; cells set on the section's line, and a side marked data-padding-top or -bottom="rails" (the blog's posts), are
  // the rules' exceptions.
  for (const s of m.sections) {
    if (s.kind === "navbar" || s.kind === "bar") continue
    for (const side of ["top", "bottom"]) {
      if (s.kind === "footer" && side === "bottom") continue
      const v = side === "top" ? s.padTop : s.padBottom
      if (v >= PADDING.min && v <= PADDING.max) continue
      if (v === 0 && (side === "top" ? s.flushTop : s.flushBottom)) continue // "Cells sit on a section's lines"
      if (side === "top" ? s.railsTop : s.railsBottom) continue // data-padding-top/bottom="rails": "The blog's posts sit as close to their lines as to the rails"
      if (v > PADDING.max) add("padding", "warn", s.index, `${side} padding over ${PADDING.max}px`, `${v}px`)
      else add("padding", "fail", s.index, `${side} padding under ${PADDING.min}px`, `${v}px`)
    }
  }

  // Headings: one H1 at the page heading's size, every heading at a size from the type scale, never Bold.
  const sizes = new Map()
  for (const [k, v] of Object.entries(m.scale)) if (!sizes.has(v.size)) sizes.set(v.size, k)
  const list = [...sizes].sort((a, b) => b[0] - a[0]).map(([s]) => s + "px").join(", ")
  const own = m.headings.filter((h) => !h.inProduct && !h.control)
  const smallest = Math.min(...sizes.keys())
  const h1s = own.filter((h) => h.tag === "h1")
  if (h1s.length !== 1) add("h1", "fail", h1s[1]?.section ?? null, `${h1s.length} H1s on the page; a page has one`, h1s.map((h) => `"${h.text}"`).join(", "))
  const page = m.scale["heading.page"]
  for (const h of h1s) if (h.size !== page.size) add("h1", "fail", h.section, `H1 "${h.text}" isn't at the page heading's size`, `${h.size}px, heading.page is ${page.size}px at ${m.viewport.w}px`)
  for (const h of own) {
    const H = h.tag.toUpperCase()
    const item = `"${h.text}"`
    // A heading marked data-heading-scale="kept" keeps its size and weight by the design lead's decision (the
    // customer stories' 18px titles, 2026-12-09), so neither is checked.
    if (h.kept) continue
    if (h.tag !== "h1" && !sizes.has(h.size)) {
      // Under the scale's smallest step it's a heading tag on body text (a list item's title): worth a look. Between
      // steps it's off the scale.
      if (h.size < smallest) add("headings", "warn", h.section, `${H} {} at a body size, under the heading scale`, `${h.size}px; the smallest heading is ${smallest}px`, item)
      else add("headings", "fail", h.section, `${H} {} at a size off the heading scale`, `${h.size}px; the scale at ${m.viewport.w}px is ${list}`, item)
    }
    if (h.weight >= 700) add("headings", "fail", h.section, `${H} {} is Bold`, `weight ${h.weight}`, item)
    else if (h.weight !== page.weight && h.size >= smallest) add("headings", "warn", h.section, `${H} {} isn't in the headings' weight`, `weight ${h.weight}, headings are ${page.weight}`, item)
  }

  // Link colors: a text link is indigo (.web-link, --web-link). Buttons, menus, the footer, card links and product
  // screens keep their own.
  for (const l of m.links) {
    const kind = m.sections[l.section]?.kind
    if (l.button || l.chrome || l.block || l.inProduct || l.cls.includes("web-link-quiet")) continue
    if (kind === "navbar" || kind === "footer" || kind === "bar") continue
    const ok = near(l.color, l.link)
    if (ok) continue
    const item = `"${l.text}"`
    if (l.cls.includes("web-link")) add("links", "fail", l.section, `Link {} has .web-link but isn't the link color`, `${l.color}, --web-link is ${l.link}`, item)
    else if (l.inline) add("links", "fail", l.section, `Link {} in running text isn't indigo`, `${l.color}, --web-link is ${l.link}`, item)
    else add("links", "warn", l.section, `Link {} isn't indigo and has neither .web-link nor .web-link-quiet`, `${l.color}${near(l.color, l.parentColor) ? ", the same as the text around it" : ""}`, item)
  }

  // Placeholders.
  for (const p of m.placeholders) add("placeholder", "fail", p.section, `A placeholder (MediaFrame "${p.text}") is still in the page`, null)

  return out.map((f) => ({ ...f, page: r.page, render: `${r.width} ${r.theme}` }))
}

// ---------------------------------------------------------------------------------------------------------------------
// Report

const ORDER = ["theme", "errors", "scroll", "placeholder", "contrast", "raster", "fonts", "h1", "headings", "padding", "links"]
const NAMES = {
  theme: "Theme",
  errors: "Errors",
  scroll: "Sideways scroll",
  placeholder: "Placeholder",
  contrast: "Contrast",
  raster: "Raster image",
  fonts: "Fonts",
  h1: "Page heading",
  headings: "Heading size",
  padding: "Section padding",
  links: "Link color",
}

// The same finding across renders becomes one, with the renders it shows in and each one's detail. Then findings that
// differ only by their item (three step numbers, four FAQ titles) and show the same way become one, listing the items.
function merge(findings) {
  const map = new Map()
  for (const f of findings) {
    const key = [f.page, f.check, f.severity, f.section?.label ?? "", f.what, f.item ?? ""].join("|")
    let g = map.get(key)
    if (!g) {
      g = { page: f.page, check: f.check, severity: f.severity, section: f.section, what: f.what, item: f.item, renders: [], details: {} }
      map.set(key, g)
    }
    if (!g.renders.includes(f.render)) g.renders.push(f.render)
    if (f.detail && !g.details[f.render]) g.details[f.render] = f.detail
  }
  const groups = new Map()
  for (const g of map.values()) {
    const key = [g.page, g.check, g.severity, g.section?.label ?? "", g.what, g.renders.join(","), JSON.stringify(g.details)].join("|")
    const h = groups.get(key)
    if (h) h.items.push(g.item)
    else groups.set(key, { ...g, items: g.item ? [g.item] : [] })
  }
  return [...groups.values()]
    .map(({ item: _item, items, ...g }) => ({ ...g, items, what: g.what.replace("{}", items.join(", ")) })) // eslint-disable-line no-unused-vars
    .sort(
      (a, b) =>
        (a.severity === "fail" ? 0 : 1) - (b.severity === "fail" ? 0 : 1) ||
        ORDER.indexOf(a.check) - ORDER.indexOf(b.check) ||
        (a.section?.index ?? -1) - (b.section?.index ?? -1) ||
        b.renders.length - a.renders.length
    )
}

function rule(check) {
  const r = RULES[check]
  if (!r.group) return r.title + (r.source ? ` (${r.source})` : "")
  const s = r.intro ? `web/guidelines.ts, ${r.group} (the group's intro: "${r.title}")` : `web/guidelines.ts, ${r.group}: "${r.title}"`
  return s + (r.extra ? `; ${r.extra}` : "") + (r.missing ? " ⚠ not found in guidelines.ts any more" : "")
}

function markdown(ctx, findings, renders) {
  const L = []
  L.push(`# Website review, ${ctx.date}`, "")
  L.push(`Commit \`${ctx.commit}\` on \`${ctx.branch}\`${ctx.dirty ? " (with uncommitted changes)" : ""}. Studio at ${ctx.base} (${ctx.how}). ${renders.length} renders: ${PAGES.length} pages at ${WIDTHS.join(", ")}px, ${THEMES.join(" and ")}${opt.motion ? "" : ", reduced motion"}.${Object.keys(SKIP).length ? ` Left out: ${Object.entries(SKIP).map(([k, v]) => `${k} (${v})`).join("; ")}.` : ""}`, "")
  L.push("Automatic checks only. What they can't judge is listed at the end: look at the renders for it.", "")
  if (NO_DEMO_PAGE) L.push(`Note: no page has the slug \`${DEMO_PAGE}\` (studio/app/pages/${DEMO_PAGE}/), so the Demo page's six screenshots are allowed nowhere. If the Demo page has another slug, set DEMO_PAGE in review/web/review.mjs.`, "")
  L.push("| Page | Fail | Warn | " + ORDER.map((c) => NAMES[c]).join(" | ") + " |")
  L.push("| --- | --: | --: | " + ORDER.map(() => "--:").join(" | ") + " |")
  for (const p of PAGES) {
    const f = findings.filter((x) => x.page === p.slug)
    const n = (c) => f.filter((x) => x.check === c).length || ""
    L.push(`| [${p.name}](#${anchor(p.name)}) | ${f.filter((x) => x.severity === "fail").length} | ${f.filter((x) => x.severity === "warn").length} | ${ORDER.map(n).join(" | ")} |`)
  }
  L.push("")
  for (const p of PAGES) {
    const f = findings.filter((x) => x.page === p.slug)
    L.push(`## ${p.name}`, "")
    L.push(`\`/pages/${p.slug}\` · renders in \`renders/${p.slug}/\`, sections in \`sections/${p.slug}/<width>-<theme>/\`, sheet \`sheets/${p.slug}.png\``, "")
    if (!f.length) {
      L.push("No findings from the automatic checks.", "")
      continue
    }
    for (const x of f) {
      const where = x.section ? `section ${x.section.index}, ${x.section.label}` : "page"
      const all = x.renders.length === renders.filter((r) => r.page === p.slug).length ? "every render" : x.renders.join(", ")
      L.push(`- **${x.severity.toUpperCase()}** · ${NAMES[x.check]} · ${where}: ${x.what}. _${all}._`)
      // Renders with the same detail on one line.
      const byDetail = new Map()
      for (const [k, v] of Object.entries(x.details)) byDetail.set(v, [...(byDetail.get(v) || []), k])
      if (byDetail.size === 1) L.push(`  - ${[...byDetail.keys()][0]}`)
      else for (const [v, ks] of byDetail) L.push(`  - ${ks.join(", ")}: ${v}`)
      L.push(`  - Rule: ${rule(x.check)}`)
    }
    L.push("")
  }
  L.push("## What the checks can't judge", "")
  L.push("Look at the section images (`sections/`) against `web/guidelines.ts` for these; `.claude/agents/web-reviewer.md` does it:", "")
  for (const s of [
    "Composition: hierarchy, alignment to the 1200px container, 40–64px between a heading block and its content, cards 16px apart, grids collapsing to one column on phones.",
    "Lines and material: rails, seams, hexagon nodes and four-point junctions where they should be; cards as plates; media in trays; a visual's frame hugging it.",
    "Color by eye: amaranth only on the primary button, highlights and small marks; indigo on nodes, links and active states; no flat fill behind text; dark and light pages telling the same story.",
    "Icons: Lucide, on tinted tiles, never amaranth; menu icons bare; 1, 1.5 or 2px lines.",
    "Diagrams and visuals: drawn, not placeholders or photos; labels mono 12px (10px small); one key result marked.",
    "Content: copy word for word from the content files; no invented names, dates or links.",
    "Text over canvas or WebGL (diagram labels drawn in a canvas) isn't measured for contrast; text in aria-hidden illustrations is left out.",
    "Hover and focus states (link hover, the arrow link, focus rings) and motion: the renders are still and use reduced motion.",
  ])
    L.push(`- ${s}`)
  L.push("")
  return L.join("\n")
}

async function sheets(browser, renders) {
  const dir = path.join(OUT, "sheets")
  fs.mkdirSync(dir, { recursive: true })
  const rel = (f) => path.relative(dir, f).split(path.sep).join("/")
  const css = `body{margin:0;padding:24px;background:#1a1d21;color:#e8e9eb;font:13px system-ui,sans-serif}h1{font-size:18px;margin:0 0 16px}
    .row{display:flex;gap:16px;align-items:flex-start;margin-bottom:24px}.name{width:140px;flex:none;font-weight:600}
    figure{margin:0}figcaption{margin-bottom:6px;color:#9aa0a6}img{display:block;outline:1px solid #3a3f45}`
  const page = await browser.newPage()
  // One sheet per page: every render full length, desktop and tablet at a quarter, phones at half.
  for (const p of PAGES) {
    const rs = renders.filter((r) => r.page === p.slug)
    const cells = rs.map((r) => {
      const s = r.width >= 768 ? 0.25 : 0.5
      return `<figure><figcaption>${r.width} ${r.theme} · ${s * 100}%</figcaption><img src="${rel(r.file)}" width="${Math.round(r.width * s)}"></figure>`
    })
    const html = `<!doctype html><meta charset=utf-8><style>${css}</style><h1>${p.name}</h1><div class=row>${cells.join("")}</div>`
    const f = path.join(dir, `${p.slug}.html`)
    fs.writeFileSync(f, html)
    await page.goto(pathToFileURL(f).href)
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
    await page.screenshot({ path: path.join(dir, `${p.slug}.png`), fullPage: true })
    fs.rmSync(f)
  }
  // The contact sheet: every page's first screen in every render.
  const rows = PAGES.map((p) => {
    const rs = renders.filter((r) => r.page === p.slug)
    return `<div class=row><div class=name>${p.name}</div>${rs
      .map((r) => `<figure><figcaption>${r.width} ${r.theme}</figcaption><div style="width:240px;height:${Math.round((240 * heightFor(r.width)) / r.width)}px;overflow:hidden"><img src="${rel(r.file)}" width=240></div></figure>`)
      .join("")}</div>`
  })
  const f = path.join(dir, "contact-sheet.html")
  fs.writeFileSync(f, `<!doctype html><meta charset=utf-8><style>${css}</style><h1>Website review · first screens</h1>${rows.join("")}`)
  await page.goto(pathToFileURL(f).href)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  await page.screenshot({ path: path.join(OUT, "contact-sheet.png"), fullPage: true })
  fs.rmSync(f)
  await page.close()
}

// ---------------------------------------------------------------------------------------------------------------------

function log(s) {
  process.stderr.write(s + "\n")
}
function fail(s) {
  log("review:web: " + s)
  stopServer()
  process.exit(2)
}
function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "section"
}
function anchor(s) {
  return s.toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-")
}
function git(...a) {
  try {
    return execFileSync("git", a, { cwd: REPO, encoding: "utf8" }).trim()
  } catch {
    return ""
  }
}

async function main() {
  const { base, how } = await server()
  if (NO_DEMO_PAGE) log(`Note: no page has the slug "${DEMO_PAGE}", so the Demo page's screenshots are allowed nowhere (DEMO_PAGE in review.mjs).`)
  log(`Studio: ${base} (${how}). Writing to ${OUT}`)
  const browser = await chromium.launch({ executablePath: findChrome() })
  const jobs = []
  for (const p of PAGES) for (const w of WIDTHS) for (const t of THEMES) jobs.push([p, w, t])
  const renders = []
  const broken = []
  // The first render of each page compiles it in the dev server; the rest run a few at a time.
  let next = 0
  const worker = async () => {
    while (next < jobs.length) {
      const [p, w, t] = jobs[next++]
      const t0 = Date.now()
      try {
        renders.push(await render(browser, base, p, w, t))
        log(`  ${p.slug} ${w} ${t} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
      } catch (e) {
        broken.push({ page: p.slug, render: `${w} ${t}`, error: String(e.message || e).split("\n")[0] })
        log(`  ${p.slug} ${w} ${t} FAILED: ${String(e.message || e).split("\n")[0]}`)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Number(opt.jobs)) }, worker))
  const key = (r) => jobs.findIndex(([p, w, t]) => p.slug === r.page && w === r.width && t === r.theme)
  renders.sort((a, b) => key(a) - key(b))

  const raw = renders.flatMap(checks)
  for (const b of broken) raw.push({ check: "errors", severity: "fail", section: null, what: `The render failed: ${b.error}`, page: b.page, render: b.render })
  const findings = merge(raw)
  await sheets(browser, renders)
  await browser.close()
  stopServer()

  const ctx = {
    date: new Date().toISOString().slice(0, 16).replace("T", " "),
    commit: git("rev-parse", "--short", "HEAD"),
    branch: git("rev-parse", "--abbrev-ref", "HEAD"),
    dirty: git("status", "--porcelain").length > 0,
    base,
    how,
  }
  const json = {
    ...ctx,
    out: OUT,
    pages: PAGES,
    widths: WIDTHS,
    themes: THEMES,
    skipped: SKIP,
    rules: Object.fromEntries(Object.keys(RULES).map((k) => [k, rule(k)])),
    counts: { fail: findings.filter((f) => f.severity === "fail").length, warn: findings.filter((f) => f.severity === "warn").length },
    findings,
    renders: renders.map((r) => ({
      page: r.page,
      width: r.width,
      theme: r.theme,
      file: r.file,
      height: r.m.pageHeight,
      fonts: [...new Set(Object.keys(r.m.fonts.used).map((k) => k.replace(/\|/g, " ")))],
      sections: r.m.sections.map(({ index, kind, label, top, height, padTop, padBottom, file }) => ({ index, kind, label, top, height, padTop, padBottom, file })),
    })),
  }
  fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(json, null, 2))
  fs.writeFileSync(path.join(OUT, "report.md"), markdown(ctx, findings, renders))
  log(`\n${json.counts.fail} fail, ${json.counts.warn} warn across ${PAGES.length} pages.`)
  log(`Report: ${path.join(OUT, "report.md")}\nContact sheet: ${path.join(OUT, "contact-sheet.png")}`)
  process.exitCode = json.counts.fail ? 1 : 0
}

main().catch((e) => {
  log(e.stack || String(e))
  stopServer()
  process.exit(2)
})
