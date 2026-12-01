# Product (for agents)

`@qdrant/product` is Qdrant's product UI library (design lead, 2026-11-30): the Qdrant Cloud Console and the Qdrant Web UI rebuilt from the [design system](../design-system/) as interactive apps, so the team and agents always get consistent, high-quality product screens for the website, the studio and anything else that shows the product. Labels come from the real product; values are illustrative.

Read these first. Their rules apply here too:

1. The [root `AGENTS.md`](../AGENTS.md).
2. [`design-system/AGENTS.md`](../design-system/AGENTS.md), including which "Never" rules apply to UI.

## What's here

- **`app.tsx`**: `ProductApp`, one product as an app started on a route (`start`), filling its parent, in `data-context="product"` (indigo) and as a container (`@container`), so screens reflow by the app's width. `scroll` lets the screen scroll inside it (the studio); a web page leaves it off so the page's scroll is never caught. `ProductPart` holds one part of the UI on its own (a dialog, a chart, a list) for a card.
- **`screens.tsx`**: every screen and part, with where its labels come from and how to start it. The studio's App tab reads it. **Add a screen or part here when you build one.**
- **`console/`**: the Qdrant Cloud Console. `shell.tsx` (the side menu, with the account switcher and the user), `app.tsx` (the shell around the route's screen), then one file per screen: `clusters.tsx` (the list, its filters and views, and the picked-up card), `cluster.tsx` (header, tabs, Overview), `metrics.tsx`, `api-keys.tsx` (with Create API Key and API Key Created), `backups.tsx` (a cluster's Backups tab and Set up Backup Schedule), `configuration.tsx`, `create-cluster.tsx` (Free Cluster, Dedicated Cluster or Serverless Space), `scale-cluster.tsx`, `hybrid.tsx` and `serverless.tsx` (Serverless Spaces and a space's Overview).
- **`web-ui/app.tsx`**: the Qdrant Web UI (a cluster's Cluster UI): collections, and a collection as a graph with a point open in the Data Panel.
- **`content/`**: the example content, one file per product. Labels verbatim from the product, values illustrative and consistent across screens (the same clusters everywhere).
- **`lib/`**: `route.tsx` (the route state; no URL, no backend), `parts.tsx` (status badges, tags, tabs, the selected tint, icons by name), `select.tsx` (popups that stay inside the product; screens import `SelectContent` from here), `hug.tsx` (the screen's height for its container), `cloud-logo.tsx`, `logo.tsx`, `json.tsx` and `assets.tsx`.
- **`assets/`**: the product's images (the cloud providers' logos), SVG only. The studio serves them at `/repo/product/assets/`.

## Rules

- **Labels from the product, never invented.** Take labels, menus, tabs and fields from the live Qdrant Cloud app first (cloud.qdrant.io, signed in; read 2026-11-30), then qdrant.tech's screenshots, the docs' Console screenshots or the product's Figma, and say which in the file's comment and in `screens.tsx`. Values (names, IDs, sizes, dates, curves) are illustrative and live in `content/`. Never add a menu item, tab, field or feature the product doesn't have.
- **Never the product's own look.** The real Console is built on MUI; take its structure and copy, never its components, colors or icons. Use the design system's components, our tokens and Lucide (the nearest icon when the product's isn't Lucide), in `data-context="product"`.
- **Interactive with local state.** The side menu, tabs, rows, selects, sliders, switches and buttons that move between screens work, with example data and no backend. A menu item or tab without a rebuilt screen is there, as in the product, and stays still (`aria-disabled`, no hover). Dialogs open inside the app (`ProductDialog`), never on `<body>`, so they stay in a browser window.
- **Popups stay in the product:** import `SelectContent` from `lib/select.tsx`, never from the design system directly. A container that scales the app wraps it in `PortalHost`.
- **One consistent story:** a screen reads its data from `content/` (`clusterById`), so a cluster's name, version and size match on every screen.
- **Containers live in `web/`:** the browser window, card, inset and callout that put a screen on a page are in `web/visuals/` (`browser-window.tsx`, `product-frame.tsx`); the rule is in `web/guidelines.ts`, "Product screens are the whole app in a browser window". A container draws the app at a desktop width (1100px or more) and lets its frame cut it: a phone sees the desktop app, never its narrow layouts (design lead, 2026-11-30). A screen ends where its content ends: the app reports its screen's height (`lib/hug.tsx`, `useHug`) and a container that provides `HugContext` ends just under the lowest part it shows, so no empty space sits under the content and the side menu shortens with it (design lead, 2026-11-30). A new container that shows the whole app provides it too.
- **Check it in the studio's App tab** (`/app`): every screen in dark and light, at desktop and phone width, then where a page uses it (Web, Pages).
