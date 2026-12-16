"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

// The website's links inside the studio's Pages (responsiveness check PR, 2026-12-15): the pages keep qdrant.tech's paths in their
// content, so the real site's links stay right, and here each one opens the studio's own page for it, so the menu, the
// footer and every link in a page move through the studio like the site. A path the studio has no page for (the
// docs, articles, solutions) opens on qdrant.tech in a new tab instead of a 404; links to other sites are left as they
// are. The original path stays on the link as data-site-href.

// qdrant.tech's path (without the trailing slash) → the studio's page.
const PAGES: Record<string, string> = {
  "": "home",
  "qdrant-vector-database": "vector-search-engine",
  cloud: "managed-cloud",
  "hybrid-cloud": "hybrid-cloud",
  "private-cloud": "private-cloud",
  edge: "edge",
  serverless: "serverless",
  resilience: "resilience",
  observability: "observability",
  changelog: "changelog",
  roadmap: "roadmap",
  blog: "blog",
  community: "community",
  events: "events",
  stars: "stars",
  "qdrant-for-startups": "startups",
  partners: "partners",
  services: "services",
  integrations: "integrations",
  security: "security",
  "security/bug-bounty-program": "bug-bounty",
  "security/incidents": "security-incidents",
  "legal/privacy-policy": "privacy-policy",
  "legal/terms_and_conditions": "terms",
  "legal/impressum": "impressum",
  "legal/recruitment-privacy-policy": "recruitment-privacy-policy",
  subscribe: "subscribe",
  "subscribe-confirmation": "subscribe-confirmation",
  demo: "demo",
  customers: "customers",
  "about-us": "about",
  "brand-resources": "brand-resources",
  benchmarks: "benchmarks-hub",
  "rag/rag-evaluation-guide": "rag-evaluation-guide",
  pricing: "pricing",
  "contact-us": "contact",
}

// Pages under a path the studio builds from one template: every post is the blog post page, every advisory the
// security incident page, every landing page its own lp page.
function template(path: string): string | null {
  // The blog's later pages are the blog page (it holds every post).
  if (/^blog\/page\/\d+$/.test(path)) return "blog"
  if (/^blog\/[^/]+$/.test(path)) return "blog-post"
  if (/^security\/incidents\/[^/]+$/.test(path)) return "security-incident"
  const lp = path.match(/^lp\/([^/]+)$/)
  if (lp) return `lp/${lp[1]}`
  return null
}

export function studioHref(href: string): { href: string; external?: boolean } | null {
  let url: URL
  try {
    url = new URL(href, "https://qdrant.tech")
  } catch {
    return null
  }
  if (url.origin !== "https://qdrant.tech") return null
  if (href.startsWith("#")) return null
  // Already the studio's, or a file the studio serves itself (the logo downloads under /repo/).
  if (url.pathname.startsWith("/pages/") || url.pathname.startsWith("/repo/")) return null
  const path = url.pathname.replace(/^\/|\/$/g, "")
  const page = PAGES[path] ?? template(path)
  if (page) return { href: `/pages/${page}${url.search}${url.hash}` }
  return { href: `https://qdrant.tech${url.pathname}${url.search}${url.hash}`, external: true }
}

// Only the website's links: the page's own (lib/page.tsx, data-web-page), and the navbar's menu panels (data-web-menu),
// the phone menu's and dialogs', which open in a portal on <body>. The studio's own bars keep theirs.
const SCOPE = '[data-web-page], [data-web-menu], [data-slot="sheet-content"], [data-slot="dialog-content"]'

function rewrite(a: HTMLAnchorElement) {
  const raw = a.getAttribute("href")
  if (!raw || raw === a.dataset.studioHref || !a.closest(SCOPE)) return
  const to = studioHref(raw)
  if (!to) return
  a.dataset.siteHref = raw
  a.dataset.studioHref = to.href
  a.setAttribute("href", to.href)
  if (to.external) {
    a.setAttribute("target", "_blank")
    a.setAttribute("rel", "noopener noreferrer")
  }
}

// In the studio's Pages: rewrites the website's links, and any added or changed later (menus, tabs, sliders, dialogs),
// and opens a studio page without reloading the studio. `top`: in the phone view's frame, a page opens in the whole
// window, so the studio moves to it (in its phone view) instead of loading inside the frame.
export function SiteLinks({ top = false }: { top?: boolean }) {
  const router = useRouter()
  React.useEffect(() => {
    const all = () => document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(rewrite)
    all()
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "attributes" && r.target instanceof HTMLAnchorElement) rewrite(r.target)
        for (const n of r.addedNodes) {
          if (n instanceof HTMLAnchorElement) rewrite(n)
          if (n instanceof Element) n.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(rewrite)
        }
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["href"] })
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[data-studio-href]") : null
      const to = a?.dataset.studioHref
      if (!a || !to?.startsWith("/pages/") || a.target === "_blank") return
      e.preventDefault()
      if (top && window.top && window.top !== window) window.top.location.assign(to)
      else router.push(to)
    }
    document.addEventListener("click", click)
    return () => {
      observer.disconnect()
      document.removeEventListener("click", click)
    }
  }, [top, router])
  return null
}
